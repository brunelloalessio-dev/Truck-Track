import { describe, expect, it } from 'vitest'
import {
  companyIdByTripId,
  migratedVehicleRow,
  planFromVehicleRows,
  withArchivedAt,
  withCompanyIdFromTrip,
} from './maintenanceMigration'

/**
 * La migrazione del blocco 4 si collauda **qui**, senza database e senza browser, perché è qui che
 * sono le decisioni: l'`upgrade()` di Dexie e il passo `2→3` del backup non fanno che applicarle in
 * un ordine. Un `upgrade()` gira una volta sola sull'archivio di chi apre l'applicazione e non si
 * annulla — non è una cosa che si possa collaudare la prima volta quando capita.
 *
 * Il generatore di identificativi è **contato** invece che casuale, e l'istante è scritto: così le
 * asserzioni parlano di valori e non di forme.
 */
function counter() {
  let n = 0
  return (prefix: string) => `${prefix}_${++n}`
}

const NOW = '2026-08-19T10:00:00.000Z'

function vehicle(over: Record<string, unknown> = {}): Record<string, unknown> {
  return { id: 'veh_1', companyId: 'co_1', name: 'Furgone', plate: 'AA 000 BB', ...over }
}

describe('la rubrica che nasce dai nomi degli autisti', () => {
  it('crea una persona per ogni nome, e la attacca al mezzo', () => {
    const { drivers, driverIdByVehicleId } = planFromVehicleRows(
      [vehicle({ driverName: 'Marco Rossi' })],
      counter(),
      NOW,
    )
    expect(drivers).toHaveLength(1)
    expect(drivers[0]).toMatchObject({ name: 'Marco Rossi', companyId: 'co_1', archivedAt: null })
    expect(driverIdByVehicleId.get('veh_1')).toBe(drivers[0].id)
  })

  it('i nomi uguali diventano la stessa persona, anche scritti con maiuscole diverse', () => {
    // È la regola di D25, e va scritta invece che indovinata. Sul seed di oggi non ha casi — gli
    // otto mezzi hanno otto autisti diversi — il che la rende facile da scrivere adesso e facile
    // da sbagliare quando i casi arriveranno.
    const { drivers, driverIdByVehicleId } = planFromVehicleRows(
      [
        vehicle({ id: 'veh_1', driverName: 'Marco Rossi' }),
        vehicle({ id: 'veh_2', driverName: '  marco rossi ' }),
        vehicle({ id: 'veh_3', driverName: 'MARCO ROSSI' }),
      ],
      counter(),
      NOW,
    )
    expect(drivers).toHaveLength(1)
    // Si tiene la prima grafia: è come la persona si chiama, non come è stata digitata l'ultima volta.
    expect(drivers[0].name).toBe('Marco Rossi')
    expect(driverIdByVehicleId.get('veh_2')).toBe(drivers[0].id)
    expect(driverIdByVehicleId.get('veh_3')).toBe(drivers[0].id)
  })

  it('due omonimi di due aziende diverse restano due persone', () => {
    // Un `Driver` appartiene a una `Company`: unirli metterebbe una persona nella rubrica di
    // un'azienda a cui non appartiene, e le sue scadenze nelle incombenze di quell'azienda.
    const { drivers } = planFromVehicleRows(
      [
        vehicle({ id: 'veh_1', companyId: 'co_1', driverName: 'Marco Rossi' }),
        vehicle({ id: 'veh_2', companyId: 'co_2', driverName: 'Marco Rossi' }),
      ],
      counter(),
      NOW,
    )
    expect(drivers).toHaveLength(2)
    expect(drivers.map((d) => d.companyId).sort()).toEqual(['co_1', 'co_2'])
  })

  it('i nomi vuoti non generano nulla', () => {
    const { drivers, driverIdByVehicleId } = planFromVehicleRows(
      [
        vehicle({ id: 'veh_1' }),
        vehicle({ id: 'veh_2', driverName: '' }),
        vehicle({ id: 'veh_3', driverName: '   ' }),
      ],
      counter(),
      NOW,
    )
    expect(drivers).toEqual([])
    expect(driverIdByVehicleId.size).toBe(0)
  })

  it('non si fa fermare da una riga che non è un mezzo', () => {
    // L'ingresso non è fidato: metà dei chiamanti passa JSON grezzo di un file non ancora validato.
    const { drivers } = planFromVehicleRows(
      [null, 'spazzatura', 42, [], vehicle({ driverName: 'Sara Ferro' }), { id: 'senza-azienda' }],
      counter(),
      NOW,
    )
    expect(drivers).toHaveLength(1)
    expect(drivers[0].name).toBe('Sara Ferro')
  })
})

describe('le due date che lasciano il mezzo', () => {
  it('diventano due scadenze con la loro cadenza', () => {
    const { schedules } = planFromVehicleRows(
      [vehicle({ revisionDue: '2027-02-28', insuranceDue: '2027-05-31' })],
      counter(),
      NOW,
    )
    expect(schedules).toHaveLength(2)
    expect(schedules[0]).toMatchObject({
      subjectKind: 'vehicle',
      subjectId: 'veh_1',
      companyId: 'co_1',
      typeId: 'revision',
      dueDate: '2027-02-28',
      recurrence: { months: 12 },
    })
    expect(schedules[1]).toMatchObject({ typeId: 'insurance', dueDate: '2027-05-31' })
  })

  it('una data assente non genera la riga', () => {
    // Inventarla vorrebbe dire scrivere nell'archivio di qualcuno una scadenza che non ha mai avuto.
    const { schedules } = planFromVehicleRows(
      [vehicle({ insuranceDue: '2027-05-31' })],
      counter(),
      NOW,
    )
    expect(schedules).toHaveLength(1)
    expect(schedules[0].typeId).toBe('insurance')
  })

  it('e nemmeno una data che non è una stringa', () => {
    const { schedules } = planFromVehicleRows(
      [vehicle({ revisionDue: 0, insuranceDue: null })],
      counter(),
      NOW,
    )
    expect(schedules).toEqual([])
  })
})

describe('la riga del mezzo dopo la migrazione', () => {
  it('perde le tre chiavi vecchie invece di tenerle a undefined', () => {
    // È il punto su cui `Table.update` e `Table.modify` si comportano diversamente. Costruire la
    // riga da capo toglie di mezzo la domanda: le chiavi non ci sono mai state.
    const migrated = migratedVehicleRow(
      vehicle({ driverName: 'Marco Rossi', revisionDue: '2027-02-28', insuranceDue: '2027-05-31' }),
      'drv_1',
    )
    const keys = Object.keys(migrated as object)
    expect(keys).not.toContain('driverName')
    expect(keys).not.toContain('revisionDue')
    expect(keys).not.toContain('insuranceDue')
    expect(migrated).toMatchObject({ driverId: 'drv_1', archivedAt: null })
  })

  it('non scrive `driverId` su un mezzo che non aveva un autista', () => {
    // Assente e presente-ma-vuoto sarebbero due modi di dire la stessa cosa, ed è il difetto che
    // il modello evita ovunque: `driverId` assente **è** «nessun autista».
    const migrated = migratedVehicleRow(vehicle(), undefined) as Record<string, unknown>
    expect('driverId' in migrated).toBe(false)
  })

  it('non tocca la riga ricevuta', () => {
    const original = vehicle({ driverName: 'Marco Rossi' })
    const copy = structuredClone(original)
    migratedVehicleRow(original, 'drv_1')
    expect(original).toEqual(copy)
  })
})

describe('archivedAt', () => {
  it('nasce a null su una riga che non ce l’ha', () => {
    expect(withArchivedAt({ id: 'dep_1' })).toEqual({ id: 'dep_1', archivedAt: null })
  })

  it('non disarchivia ciò che era archiviato', () => {
    // La stessa funzione gira sull'archivio, dove nessuna riga ha il campo, e su un file che
    // qualcuno può reimportare due volte: la seconda volta il campo c'è già.
    const row = { id: 'dep_1', archivedAt: '2026-01-01' }
    expect(withArchivedAt(row)).toEqual(row)
  })
})

describe('companyId su tappe e percorsi', () => {
  const byTripId = companyIdByTripId([
    { id: 'trip_1', companyId: 'co_1' },
    { id: 'trip_2', companyId: 'co_2' },
    'spazzatura',
  ])

  it('risale al viaggio', () => {
    expect(withCompanyIdFromTrip({ id: 'stop_1', tripId: 'trip_2' }, byTripId)).toEqual({
      id: 'stop_1',
      tripId: 'trip_2',
      companyId: 'co_2',
    })
  })

  it('lascia senza una riga orfana, invece di attaccarla a un’azienda a caso', () => {
    // Un'azienda inventata metterebbe la tappa di qualcuno dentro i conti di qualcun altro, in
    // silenzio. Senza il campo la respinge la validazione, dicendo esattamente dove.
    const orphan = { id: 'stop_9', tripId: 'trip_sparito' }
    expect(withCompanyIdFromTrip(orphan, byTripId)).toEqual(orphan)
  })

  it('non sovrascrive un companyId che la riga ha già', () => {
    const row = { id: 'stop_1', tripId: 'trip_1', companyId: 'co_scritto' }
    expect(withCompanyIdFromTrip(row, byTripId)).toEqual(row)
  })
})
