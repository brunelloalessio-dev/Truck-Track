import { maintenanceType } from '@/entities/maintenanceTypes'
import type { Driver, MaintenanceSchedule } from '@/entities/maintenance'
import type { ID, IsoDate } from '@/entities/types'

/**
 * La riscrittura delle righe che il blocco 4 porta con sé, come **funzioni pure**.
 *
 * **Perché un modulo solo, e perché questo è il momento in cui serve davvero.** Le stesse righe
 * vanno migrate due volte, da due parti che non si conoscono: l'`upgrade()` di Dexie riscrive
 * l'archivio di questo browser, e il passo `2→3` di `backupUpgrades.ts` riscrive un file che
 * qualcuno importa. Se le due conversioni fossero due copie, la riga che esce dal database e
 * quella che esce dal file divergerebbero **al primo campo**, e nessuno se ne accorgerebbe finché
 * un backup non torna indietro diverso da com'era partito. Il blocco 3 aveva previsto questo
 * modulo e non ne aveva bisogno, perché non c'erano predefiniti da condividere. Ora ce ne sono.
 *
 * **Niente Dexie e niente React qui dentro**, e nemmeno `Date.now()` o `Math.random()`: l'istante
 * e il generatore di identificativi si ricevono da chi chiama, così tutto questo si collauda su
 * valori scritti a mano invece che su ciò che il calendario dice mentre gira il test.
 *
 * **L'ingresso non è fidato.** Metà dei chiamanti passa righe tipizzate lette da Dexie, l'altra
 * metà passa JSON grezzo di un file che nessuno ha ancora validato — è tutto il punto della
 * catena di innalzamento, che gira **prima** di `safeParse`. Quindi qui non si assume niente: ciò
 * che non ha la forma attesa **passa intatto**, e a dire perché un file non va bene resta la
 * validazione, che sa indicare il campo. Un rifiuto anticipato qui sostituirebbe quel messaggio
 * preciso con uno vago, davanti a chi ha in mano l'unica copia dei propri dati.
 */

/** Il generatore di identificativi, iniettato: vedi la nota sulla purezza qui sopra. */
export type MakeId = (prefix: string) => string

type Row = Record<string, unknown>

export function isRow(value: unknown): value is Row {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
}

/**
 * Come si riconosce «la stessa persona».
 *
 * La regola è dichiarata in [D25](../../docs/work-plan/00-decisioni-tecniche.md) e non va
 * indovinata: **i nomi uguali diventano la stessa persona, i nomi vuoti non generano nulla.**
 * «Uguali» qui vuol dire a meno di spazi ai bordi e di maiuscole, perché «marco rossi» e «Marco
 * Rossi» scritti su due mezzi in due momenti diversi sono una persona sola e nessuno intendeva
 * altro.
 *
 * **Il confronto è dentro l'azienda**, e la chiave se la porta dietro: un `Driver` appartiene a una
 * `Company` come tutto il resto, quindi due omonimi di due aziende diverse restano due persone.
 * Unirli creerebbe una persona che compare nella rubrica di un'azienda a cui non appartiene.
 *
 * Il carattere nullo separa i due pezzi perché non può comparire in nessuno dei due, mentre un
 * trattino o uno spazio sì — e una chiave che si può falsificare con un nome scritto ad arte è
 * una chiave sbagliata anche quando nessuno lo fa apposta.
 */
function driverKey(companyId: string, name: string): string {
  return `${companyId}\u0000${name.toLocaleLowerCase('it')}`
}

export interface MaintenanceMigrationPlan {
  drivers: Driver[]
  schedules: MaintenanceSchedule[]
  /** A quale persona della rubrica punta ciascun mezzo. Assente = quel mezzo non aveva un autista. */
  driverIdByVehicleId: ReadonlyMap<ID, ID>
}

/**
 * Che cosa nasce dalle righe dei mezzi: la rubrica e le scadenze che i due campi diventano.
 *
 * Non tocca le righe ricevute — le riscrive `migratedVehicleRow`, che è l'altra metà del lavoro.
 */
export function planFromVehicleRows(
  rows: readonly unknown[],
  makeId: MakeId,
  now: IsoDate,
): MaintenanceMigrationPlan {
  const drivers: Driver[] = []
  const byKey = new Map<string, ID>()
  const driverIdByVehicleId = new Map<ID, ID>()
  const schedules: MaintenanceSchedule[] = []

  for (const row of rows) {
    if (!isRow(row)) continue
    const vehicleId = text(row.id)
    const companyId = text(row.companyId)
    if (!vehicleId || !companyId) continue

    const name = text(row.driverName)
    if (name) {
      const key = driverKey(companyId, name)
      let driverId = byKey.get(key)
      if (driverId === undefined) {
        driverId = makeId('drv')
        byKey.set(key, driverId)
        drivers.push({
          id: driverId,
          companyId,
          // Si tiene la **prima** grafia incontrata invece di normalizzarla: «Marco Rossi» è come
          // la persona si chiama, «marco rossi» era solo il modo per accorgersi che è la stessa.
          name,
          archivedAt: null,
          createdAt: now,
          updatedAt: now,
        })
      }
      driverIdByVehicleId.set(vehicleId, driverId)
    }

    schedules.push(...schedulesFromVehicleRow(row, vehicleId, companyId, makeId, now))
  }

  return { drivers, schedules, driverIdByVehicleId }
}

/**
 * Le due date di scadenza che lasciano il mezzo, e diventano due scadenze vere
 * ([D23](../../docs/work-plan/00-decisioni-tecniche.md)).
 *
 * La cadenza è di dodici mesi su entrambe perché è quella reale, ed è **la stessa** che il catalogo
 * propone: non si copia qui, si legge di là — se un giorno la revisione diventasse biennale, questa
 * migrazione non deve essere il posto in cui il vecchio numero sopravvive.
 *
 * Una data assente non genera la riga, e nemmeno una data che non è una stringa: quel mezzo non
 * aveva quella scadenza, e inventargliela vorrebbe dire scrivere nell'archivio di qualcuno un dato
 * che quella persona non ha mai inserito.
 */
function schedulesFromVehicleRow(
  row: Row,
  vehicleId: ID,
  companyId: ID,
  makeId: MakeId,
  now: IsoDate,
): MaintenanceSchedule[] {
  const fromField = (field: 'revisionDue' | 'insuranceDue', typeId: 'revision' | 'insurance') => {
    const dueDate = text(row[field])
    if (dueDate === undefined) return undefined
    const months = maintenanceType(typeId).suggestedMonths
    const schedule: MaintenanceSchedule = {
      id: makeId('msch'),
      companyId,
      subjectKind: 'vehicle',
      subjectId: vehicleId,
      typeId,
      dueDate,
      ...(months !== undefined ? { recurrence: { months } } : {}),
      createdAt: now,
      updatedAt: now,
    }
    return schedule
  }

  return [fromField('revisionDue', 'revision'), fromField('insuranceDue', 'insurance')].filter(
    (schedule): schedule is MaintenanceSchedule => schedule !== undefined,
  )
}

/**
 * La riga del mezzo dopo la migrazione: **un oggetto nuovo, non la vecchia ritoccata.**
 *
 * Costruirla da capo invece di cancellare tre chiavi non è pignoleria, toglie di mezzo una domanda
 * a cui non si vuole dipendere dalla risposta: dentro `Table.modify` di Dexie una chiave si toglie
 * con `delete`, mentre con `Table.update` la si cancella passando `undefined` esplicito — due
 * forme diverse per la stessa intenzione, e chi le confonde lascia in archivio il valore che
 * credeva di aver tolto. Un oggetto che quelle chiavi non le ha mai avute non ha il problema, e si
 * comporta identico da tutti e due i lati.
 */
export function migratedVehicleRow(row: unknown, driverId: ID | undefined): unknown {
  if (!isRow(row)) return row
  const { driverName: _name, revisionDue: _revision, insuranceDue: _insurance, ...rest } = row
  return {
    ...rest,
    ...(driverId !== undefined ? { driverId } : {}),
    archivedAt: rest.archivedAt ?? null,
  }
}

/**
 * `archivedAt: null` su una riga che non ce l'ha — [D26](../../docs/work-plan/00-decisioni-tecniche.md).
 *
 * Il `??` non è difensivo a vuoto: la stessa funzione gira sull'archivio, dove nessuna riga ha il
 * campo, e su un file che qualcuno potrebbe reimportare due volte. La seconda volta il campo c'è
 * già, e sovrascriverlo con `null` **disarchivierebbe** ciò che era archiviato.
 */
export function withArchivedAt(row: unknown): unknown {
  if (!isRow(row)) return row
  return { ...row, archivedAt: row.archivedAt ?? null }
}

/** A quale azienda appartiene ciascun viaggio: è la mappa da cui tappe e percorsi ereditano. */
export function companyIdByTripId(trips: readonly unknown[]): ReadonlyMap<ID, ID> {
  const map = new Map<ID, ID>()
  for (const trip of trips) {
    if (!isRow(trip)) continue
    const id = text(trip.id)
    const companyId = text(trip.companyId)
    if (id && companyId) map.set(id, companyId)
  }
  return map
}

/**
 * L'azienda scritta sulla tappa o sul percorso, risalendo dal viaggio.
 *
 * **Una riga orfana resta senza**, e non è una svista: attaccarla a un'azienda scelta a caso
 * metterebbe la tappa di qualcuno dentro i conti di qualcun altro, in silenzio. Senza il campo la
 * validazione la respinge dicendo esattamente dove — `data → stops → 3 → companyId` — che è
 * l'unica risposta utile a chi deve capire che cosa ha in mano.
 */
export function withCompanyIdFromTrip(row: unknown, byTripId: ReadonlyMap<ID, ID>): unknown {
  if (!isRow(row)) return row
  if (text(row.companyId)) return row
  const tripId = text(row.tripId)
  const companyId = tripId === undefined ? undefined : byTripId.get(tripId)
  return companyId === undefined ? row : { ...row, companyId }
}
