import { describe, expect, it } from 'vitest'
import {
  BACKUP_SCHEMA_VERSION,
  tooNewMessage,
  upgradableVersions,
  upgradeBackupFile,
} from './backupUpgrades'
import { backupFileSchema } from './backupSchema'
import { priceAt } from '@/services/fuelPrices'
import backupV1 from './backup-v1.fixture.json'
import type { FuelPrice } from '@/entities/pricing'

/**
 * La catena si collauda **senza database**, ed è il motivo per cui è fatta di funzioni pure: il
 * caso che deve funzionare è quello di chi ha in mano l'unica copia dei propri dati, e non è un
 * caso che si possa provare la prima volta quando capita.
 *
 * `backup-v1.fixture.json` è il campione congelato: un file nella forma che l'esportazione
 * produceva **prima** del blocco 3, con `schemaVersion: 1` e senza nessuno dei quattro campi che
 * il blocco 3 ha aperto. È il file che oggi è in circolazione, e quello che il blocco 4 dovrà
 * ancora saper leggere.
 */

/** Il campione, in una copia fresca: i casi che seguono ne alterano una copia a testa. */
function v1(): Record<string, unknown> {
  return structuredClone(backupV1) as Record<string, unknown>
}

describe('upgradeBackupFile', () => {
  it('porta il campione v1 alla versione corrente', () => {
    const upgraded = upgradeBackupFile(v1()) as { schemaVersion: number }
    expect(upgraded.schemaVersion).toBe(BACKUP_SCHEMA_VERSION)
  })

  it("e il risultato passa la validazione, che è tutto il punto dell'esercizio", () => {
    // Senza l'innalzamento questo file arriverebbe a `safeParse` così com'è. Oggi passerebbe
    // comunque — i campi del blocco 3 sono opzionali — ma dal blocco 4, con due tabelle nuove
    // fra le chiavi obbligatorie, questa riga è l'unica cosa che separa un recupero riuscito da
    // «il file non è un backup valido».
    const result = backupFileSchema.safeParse(upgradeBackupFile(v1()))
    expect(result.success).toBe(true)
  })

  it('lascia intatte le tabelle su cui nessun passo ha qualcosa da dire', () => {
    // Il passo v1 → v2 è dichiaratamente identità; v2 → v3 tocca mezzi, sedi, luoghi, tappe e
    // percorsi; v3 → v4 mezzi e impostazioni; v4 → v5 le aziende. **I viaggi non li tocca
    // nessuno dei quattro**, e la catena non deve toccarli per il fatto di essere passata di lì.
    //
    // Le aziende erano in questo elenco fino al blocco 8, e ne sono uscite con il contrassegno di
    // specie: il caso ha un test proprio qui sotto, invece di sparire da questo.
    const upgraded = upgradeBackupFile(v1()) as { data: Record<string, unknown> }
    const original = v1().data as Record<string, unknown>
    expect(upgraded.data.trips).toEqual(original.trips)
  })

  it('dà una specie a ogni titolare, e non ne cambia nessun altro campo', () => {
    // Senza questo passo il campione v1 fallirebbe `safeParse`: `kind` è obbligatorio in
    // `companySchema`, e ogni file esportato prima del blocco 9 non ce l'ha. Che sia `business` e
    // non `personal` non è una scelta prudenziale: prima di quel blocco un garage personale non si
    // poteva creare, quindi non esiste una riga in archivio che questo passo possa scambiare.
    const upgraded = upgradeBackupFile(v1()) as {
      data: { companies: Record<string, unknown>[] }
    }
    const original = (v1().data as { companies: Record<string, unknown>[] }).companies

    expect(upgraded.data.companies).toHaveLength(original.length)
    upgraded.data.companies.forEach((company, index) => {
      expect(company.kind).toBe('business')
      // Il resto della riga passa intatto: la migrazione aggiunge, non riscrive.
      const { kind: _kind, ...rest } = company
      expect(rest).toEqual(original[index])
    })
  })

  it("non inventa una priorità dove l'utente non l'ha messa", () => {
    // L'assenza del campo **è** la priorità normale: materializzarla qui scriverebbe
    // nell'archivio di qualcuno un dato che quella persona non ha mai inserito, e creerebbe la
    // seconda rappresentazione che il modello esiste per non avere.
    const upgraded = upgradeBackupFile(v1()) as { data: { stops: Record<string, unknown>[] } }
    for (const stop of upgraded.data.stops) {
      expect(stop).not.toHaveProperty('priority')
      expect(stop).not.toHaveProperty('timeWindow')
      expect(stop).not.toHaveProperty('demandPallets')
    }
  })

  it('non modifica il file ricevuto', () => {
    // È una funzione pura, e chi la chiama lo dà per scontato: `readValidatedBackup` tiene ancora
    // in mano l'oggetto appena letto da `JSON.parse`.
    const original = v1()
    const untouched = structuredClone(original)
    upgradeBackupFile(original)
    expect(original).toEqual(untouched)
  })

  it('lascia stare un file già alla versione corrente', () => {
    const current = { ...v1(), schemaVersion: BACKUP_SCHEMA_VERSION }
    expect(upgradeBackupFile(current)).toEqual(current)
  })

  it('respinge un file che viene dal futuro, dicendo che cosa fare', () => {
    const future = { ...v1(), schemaVersion: BACKUP_SCHEMA_VERSION + 1 }
    expect(() => upgradeBackupFile(future)).toThrow(tooNewMessage(BACKUP_SCHEMA_VERSION + 1))
  })

  it('lascia passare intatto ciò che non riconosce, perché il perché lo dice la validazione', () => {
    // Un rifiuto anticipato qui sostituirebbe il messaggio che indica il primo campo sbagliato
    // con uno vago. Chi ha in mano un file rotto ha bisogno di sapere *dove* è rotto.
    const opachi: unknown[] = [null, 42, 'testo', [], [v1()], {}, { app: 'truck-track' }]
    for (const payload of opachi) {
      expect(upgradeBackupFile(payload)).toEqual(payload)
    }
  })

  it('lascia passare una versione che non è un numero intero positivo', () => {
    for (const schemaVersion of ['1', 0, -3, 1.5, null, undefined]) {
      const rotto = { ...v1(), schemaVersion }
      expect(upgradeBackupFile(rotto)).toEqual(rotto)
    }
  })
})

/**
 * Il passo `2 → 3` è il primo della storia del progetto che **fa** qualcosa, ed è quello per cui la
 * catena era stata costruita nel blocco 3. Gira sul campione congelato, che è la forma davvero in
 * circolazione: due mezzi, uno con autista e due date di scadenza, uno senza né l'uno né le altre.
 */
describe('v2 → v3: la manutenzione, la rubrica e le due date che lasciano il mezzo', () => {
  function upgradedData(): Record<string, Record<string, unknown>[]> {
    const upgraded = upgradeBackupFile(v1()) as {
      data: Record<string, Record<string, unknown>[]>
    }
    return upgraded.data
  }

  it('porta il campione fino alla versione corrente e lo fa passare dalla validazione', () => {
    // È l'unica riga che separa un recupero riuscito da «il file non è un backup valido», detto a
    // chi ha in mano l'unica copia dei propri dati: le tre tabelle nuove sono chiavi obbligatorie.
    const result = backupFileSchema.safeParse(upgradeBackupFile(v1()))
    expect(result.success).toBe(true)
  })

  it('le tre tabelle nuove ci sono, e non sono tutte vuote', () => {
    const data = upgradedData()
    expect(data.drivers).toHaveLength(1)
    expect(data.maintenanceRecords).toEqual([])
    // Le due date del primo mezzo: nella v2 erano dentro il file, e un elenco vuoto le avrebbe
    // perse **in silenzio** — il file conterrebbe ancora `revisionDue`, e nessuno lo leggerebbe.
    expect(data.maintenanceSchedules).toHaveLength(2)
    expect(data.maintenanceSchedules.map((s) => s.typeId).sort()).toEqual(['insurance', 'revision'])
  })

  it("l'autista diventa una persona della rubrica, e il mezzo la punta", () => {
    const data = upgradedData()
    const driver = data.drivers[0]
    expect(driver).toMatchObject({ name: 'Marco Rossi', archivedAt: null })
    const withDriver = data.vehicles.find((v) => v.driverId !== undefined)
    expect(withDriver?.driverId).toBe(driver.id)
  })

  it('il mezzo senza autista non ne guadagna uno', () => {
    const data = upgradedData()
    expect(data.vehicles.filter((v) => 'driverId' in v)).toHaveLength(1)
  })

  it('le tre chiavi vecchie spariscono dai mezzi', () => {
    for (const vehicle of upgradedData().vehicles) {
      expect(vehicle).not.toHaveProperty('driverName')
      expect(vehicle).not.toHaveProperty('revisionDue')
      expect(vehicle).not.toHaveProperty('insuranceDue')
    }
  })

  it('mezzi, sedi e luoghi nascono non archiviati', () => {
    const data = upgradedData()
    for (const table of ['vehicles', 'depots', 'places']) {
      for (const row of data[table]) expect(row.archivedAt).toBeNull()
    }
  })

  it("tappe e percorsi ereditano l'azienda dal proprio viaggio", () => {
    const data = upgradedData()
    for (const stop of data.stops) expect(stop.companyId).toBe('co_v1a')
    for (const route of data.routes) expect(route.companyId).toBe('co_v1a')
  })

  it('non inventa le tratte di un percorso che non le aveva', () => {
    // `legs` è opzionale: un percorso salvato prima che il campo esistesse non ne ha, e
    // materializzarle a elenco vuoto direbbe «calcolato senza tratte» invece di «non si sa».
    for (const route of upgradedData().routes) expect(route).not.toHaveProperty('legs')
  })
})

/**
 * Il passo `3 → 4` è quello del blocco 5: i prezzi e le tariffe smettono di essere una riga sola
 * per tutte le aziende. Gira sullo **stesso campione v1**, che arriva qui dopo i due passi
 * precedenti — ed è il motivo per cui la catena si collauda dalla partenza e non da metà.
 */
describe('v3 → v4: i prezzi diventano righe per azienda, con la loro data', () => {
  function upgradedData(): Record<string, Record<string, unknown>[]> {
    const upgraded = upgradeBackupFile(v1()) as {
      data: Record<string, Record<string, unknown>[]>
    }
    return upgraded.data
  }

  it('nascono i prezzi di ogni azienda, non un elenco vuoto', () => {
    // È la differenza fra un ripristino fedele e uno che perde dati in silenzio: i prezzi sono
    // **dentro** la riga `settings` del file v3, e con `fuelPrices` a elenco vuoto ogni viaggio
    // ripristinato costerebbe zero di carburante. Il file li conterrebbe ancora, e nessuno li
    // leggerebbe più.
    const data = upgradedData()
    const aziende = data.companies.length
    expect(aziende).toBeGreaterThan(0)
    expect(data.fuelPrices).toHaveLength(aziende * 5)
    expect(data.companySettings).toHaveLength(aziende)
  })

  it('ogni azienda si porta i prezzi che erano di tutte', () => {
    const data = upgradedData()
    const settingsV1 = (v1().data as Record<string, Record<string, unknown>[]>).settings[0]
    const listino = settingsV1.fuelPrices as Record<string, number>

    for (const company of data.companies) {
      const suoi = data.fuelPrices.filter((row) => row.companyId === company.id)
      expect(suoi.find((row) => row.fuelType === 'diesel')?.price).toBe(listino.diesel)
    }
  })

  it('le tariffe operative seguono la stessa strada', () => {
    const data = upgradedData()
    const settingsV1 = (v1().data as Record<string, Record<string, unknown>[]>).settings[0]

    for (const row of data.companySettings) {
      expect(row.tollPerKm).toBe(settingsV1.tollPerKm)
      expect(row.defaultDriverCostPerHour).toBe(settingsV1.defaultDriverCostPerHour)
      expect(row.avoidTolls).toBe(settingsV1.avoidTolls)
    }
  })

  it('la riga globale perde le quattro chiavi che ha ceduto', () => {
    for (const row of upgradedData().settings) {
      expect(row).not.toHaveProperty('fuelPrices')
      expect(row).not.toHaveProperty('avoidTolls')
      expect(row).not.toHaveProperty('tollPerKm')
      expect(row).not.toHaveProperty('defaultDriverCostPerHour')
      // Ciò che resta non si tocca: il tema e l'azienda attiva sono di chi guarda lo schermo.
      expect(row.id).toBe('global')
      expect(row.theme).toBeDefined()
    }
  })

  it('ogni mezzo dichiara la propria motorizzazione', () => {
    for (const vehicle of upgradedData().vehicles) {
      expect(vehicle.powertrain).toBe('combustion')
    }
  })

  it('un viaggio del file ripristinato costa quello che costava', () => {
    // La proprietà che rende innocuo un ripristino. Dopo la migrazione ogni carburante ha **una
    // voce sola**, quindi qualunque data cada prima o dopo la sua validità porta allo stesso
    // numero: quella prima passa dal ripiego di `priceAt`, quella dopo dalla regola normale. Che
    // il ripiego sia giusto lo verifica `pricingMigration.test.ts` su date di ogni epoca.
    const data = upgradedData()
    const settingsV1 = (v1().data as Record<string, Record<string, unknown>[]>).settings[0]
    const listino = settingsV1.fuelPrices as Record<string, number>
    const prezzi = data.fuelPrices as unknown as FuelPrice[]

    for (const trip of data.trips) {
      const suoi = prezzi.filter((row) => row.companyId === trip.companyId)
      expect(priceAt(suoi, 'diesel', trip.date as string)).toBe(listino.diesel)
    }
  })
})

describe('la catena non ha buchi', () => {
  it('ogni versione da 1 alla corrente ha il proprio passo', () => {
    // Un buco non è un caso da gestire con clemenza: un file di una versione conosciuta che
    // passasse oltre senza il proprio passo arriverebbe alla validazione nella forma sbagliata.
    // Questo test è la ragione per cui il blocco 4 non può aggiungere una tabella e dimenticarsi
    // della catena — la riga rossa arriva prima del rilascio.
    const attese = Array.from({ length: BACKUP_SCHEMA_VERSION - 1 }, (_, i) => i + 1)
    expect(upgradableVersions()).toEqual(attese)
  })

  it('non dichiara passi oltre la versione corrente', () => {
    for (const version of upgradableVersions()) {
      expect(version).toBeLessThan(BACKUP_SCHEMA_VERSION)
    }
  })
})
