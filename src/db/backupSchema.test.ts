import { describe, expect, it } from 'vitest'
import {
  BACKUP_TABLES,
  backupDataSchema,
  backupFileSchema,
  settingsRowForBackup,
} from './backupSchema'
import { BACKUP_SCHEMA_VERSION } from './backupUpgrades'
import type { BackupFile } from './backup'
import { testCarrier, testRateCard } from '@/entities/carrier.fixtures'
import {
  sampleCompany,
  sampleCompanySettings,
  sampleDepot,
  sampleDriver,
  sampleFuelPrice,
  sampleMaintenanceRecord,
  sampleMaintenanceSchedule,
  samplePlace,
  sampleRoute,
  sampleSettings,
  sampleStop,
  sampleTrip,
  sampleVehicle,
} from '@/entities/schemas.fixtures'

/** Backup completo nella forma prodotta da `exportAll`: tutte le tabelle, una riga per tabella. */
function sampleBackup(): BackupFile {
  return {
    app: 'truck-track',
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: '2026-08-18T06:00:00.000Z',
    data: {
      companies: [sampleCompany()],
      depots: [sampleDepot()],
      vehicles: [sampleVehicle()],
      places: [samplePlace()],
      trips: [sampleTrip()],
      stops: [sampleStop()],
      routes: [sampleRoute()],
      settings: [sampleSettings()],
      fuelPrices: [sampleFuelPrice()],
      companySettings: [sampleCompanySettings()],
      drivers: [sampleDriver()],
      maintenanceRecords: [sampleMaintenanceRecord()],
      maintenanceSchedules: [sampleMaintenanceSchedule()],
      carriers: [testCarrier()],
      carrierRateCards: [testRateCard()],
    },
  }
}

describe('backupFileSchema', () => {
  it('accetta un backup completo', () => {
    expect(backupFileSchema.safeParse(sampleBackup()).success).toBe(true)
  })

  it("accetta tabelle vuote: un'azienda appena creata non ha ancora viaggi", () => {
    const empty: Record<string, unknown[]> = {}
    for (const table of BACKUP_TABLES) empty[table] = []
    expect(backupFileSchema.safeParse({ ...sampleBackup(), data: empty }).success).toBe(true)
  })

  it("copre esattamente le tabelle che l'esportazione scrive", () => {
    expect(Object.keys(backupDataSchema.shape).sort()).toEqual([...BACKUP_TABLES].sort())
  })

  it("respinge il file di un'altra applicazione", () => {
    expect(backupFileSchema.safeParse({ ...sampleBackup(), app: 'fleet-manager' }).success).toBe(
      false,
    )
  })

  it('respinge una versione di schema che non è un numero intero positivo', () => {
    expect(backupFileSchema.safeParse({ ...sampleBackup(), schemaVersion: '1' }).success).toBe(
      false,
    )
    expect(backupFileSchema.safeParse({ ...sampleBackup(), schemaVersion: 0 }).success).toBe(false)
    expect(backupFileSchema.safeParse({ ...sampleBackup(), schemaVersion: 1.5 }).success).toBe(
      false,
    )
  })

  it('respinge una data di esportazione non ISO', () => {
    expect(
      backupFileSchema.safeParse({ ...sampleBackup(), exportedAt: '18/08/2026' }).success,
    ).toBe(false)
  })

  it('respinge un backup a cui manca del tutto il contenuto', () => {
    const { data, ...withoutData } = sampleBackup()
    expect(backupFileSchema.safeParse(withoutData).success).toBe(false)
    expect(backupFileSchema.safeParse({ ...sampleBackup(), data: null }).success).toBe(false)
    expect(backupFileSchema.safeParse('non un oggetto').success).toBe(false)
  })

  it('respinge un backup troncato a cui mancano delle tabelle', () => {
    // L'esportazione scrive sempre tutte le tabelle: se ne manca una il file è stato tagliato,
    // e importarlo svuoterebbe le tabelle superstiti senza rimpiazzarle.
    const { stops, settings, ...truncated } = sampleBackup().data
    const result = backupFileSchema.safeParse({ ...sampleBackup(), data: truncated })
    expect(result.success).toBe(false)
    if (!result.success) {
      const missing = result.error.issues.map((issue) => issue.path.join('.'))
      expect(missing).toContain('data.stops')
      expect(missing).toContain('data.settings')
    }
  })

  it('respinge un JSON valido che però non è un backup', () => {
    // `readValidatedBackup` fa `JSON.parse` e poi si affida a questo schema: qualunque JSON arriva
    // fin qui senza un altro controllo, quindi lo schema è l'unica cosa che separa i dati buoni
    // dal resto — e l'importazione svuota le tabelle prima di riempirle.
    const payloads: unknown[] = [{}, [], null, 42, 'testo', [sampleBackup()], { data: {} }]
    for (const payload of payloads) {
      expect(backupFileSchema.safeParse(payload).success).toBe(false)
    }
  })

  it('respinge una tabella che non è un elenco', () => {
    const data = { ...sampleBackup().data, vehicles: { id: 'veh_demo1' } }
    expect(backupFileSchema.safeParse({ ...sampleBackup(), data }).success).toBe(false)
  })

  it('respinge una singola riga malformata segnalando dove si trova', () => {
    const data = {
      ...sampleBackup().data,
      vehicles: [sampleVehicle(), { ...sampleVehicle(), typeId: 'motorbike' }],
    }
    const result = backupFileSchema.safeParse({ ...sampleBackup(), data })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['data', 'vehicles', 1, 'typeId'])
    }
  })

  it('respinge un backup con date di dominio non valide', () => {
    const data = {
      ...sampleBackup().data,
      trips: [{ ...sampleTrip(), date: '2026-02-30' }],
    }
    expect(backupFileSchema.safeParse({ ...sampleBackup(), data }).success).toBe(false)
  })

  it('respinge un backup con una quantità di carico negativa', () => {
    const data = {
      ...sampleBackup().data,
      stops: [{ ...sampleStop(), demandKg: -50 }],
    }
    expect(backupFileSchema.safeParse({ ...sampleBackup(), data }).success).toBe(false)
  })

  it('accetta una tappa senza nessuno dei tre campi del blocco 3', () => {
    // Sono opzionali, e la loro assenza è la forma normale: la stragrande maggioranza delle
    // tappe già in archivio non li ha e non li avrà mai.
    const result = backupFileSchema.safeParse(sampleBackup())
    expect(result.success).toBe(true)
  })

  it('accetta una tappa che li dichiara tutti e tre', () => {
    const data = {
      ...sampleBackup().data,
      stops: [
        {
          ...sampleStop(),
          demandPallets: 6,
          timeWindow: { fromMinutes: 480, toMinutes: 720 },
          priority: 'high',
        },
      ],
    }
    expect(backupFileSchema.safeParse({ ...sampleBackup(), data }).success).toBe(true)
  })

  it('respinge una finestra oraria rovesciata', () => {
    // Non è «vuota»: è un intervallo che non contiene niente, e chi la leggesse dichiarerebbe la
    // tappa impossibile senza saper dire perché.
    const data = {
      ...sampleBackup().data,
      stops: [{ ...sampleStop(), timeWindow: { fromMinutes: 720, toMinutes: 480 } }],
    }
    const result = backupFileSchema.safeParse({ ...sampleBackup(), data })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['data', 'stops', 0, 'timeWindow', 'toMinutes'])
    }
  })

  it('respinge una finestra oraria fuori dal giorno', () => {
    for (const timeWindow of [
      { fromMinutes: -30, toMinutes: 720 },
      { fromMinutes: 480, toMinutes: 1441 },
      { fromMinutes: 480.5, toMinutes: 720 },
    ]) {
      const data = { ...sampleBackup().data, stops: [{ ...sampleStop(), timeWindow }] }
      expect(backupFileSchema.safeParse({ ...sampleBackup(), data }).success).toBe(false)
    }
  })

  it('respinge una priorità che non è una delle tre', () => {
    const data = {
      ...sampleBackup().data,
      stops: [{ ...sampleStop(), priority: 'urgentissima' }],
    }
    expect(backupFileSchema.safeParse({ ...sampleBackup(), data }).success).toBe(false)
  })

  it('respinge un conteggio di bancali frazionario o negativo', () => {
    // Mezzo bancale non è un carico che si possa caricare: un valore frazionario qui vorrebbe
    // dire soltanto che qualcuno ha diviso un volume per una costante.
    for (const demandPallets of [2.5, -1]) {
      const data = { ...sampleBackup().data, stops: [{ ...sampleStop(), demandPallets }] }
      expect(backupFileSchema.safeParse({ ...sampleBackup(), data }).success).toBe(false)
    }
    const flotta = {
      ...sampleBackup().data,
      vehicles: [{ ...sampleVehicle(), capacityPallets: 0.5 }],
    }
    expect(backupFileSchema.safeParse({ ...sampleBackup(), data: flotta }).success).toBe(false)
  })

  it('accetta un mezzo che dichiara la capacità in bancali, e uno che non la dichiara', () => {
    // È la regola dei due lati di D24: il campo è opzionale su entrambi, e una flotta in cui
    // nessuno l'ha compilato deve restare un file perfettamente valido.
    const data = {
      ...sampleBackup().data,
      vehicles: [sampleVehicle(), { ...sampleVehicle(), id: 'veh_demo2', capacityPallets: 33 }],
    }
    expect(backupFileSchema.safeParse({ ...sampleBackup(), data }).success).toBe(true)
  })
})

describe('settingsRowForBackup', () => {
  it('non porta nel file un campo che ha lasciato il modello', () => {
    // È la promessa del blocco 2 bis: la chiave del servizio di routing non sta nel backup. Chi
    // usava l'applicazione da prima ce l'ha ancora scritta nella riga, e la ripulitura una-tantum
    // gira **dopo** l'avvio: se l'esportazione si fidasse solo di quella, esisterebbe una finestra
    // in cui il file esce con la chiave dentro.
    const vecchia = { ...sampleSettings(), orsApiKey: 'chiave-personale-5f3a' }
    const esportata = settingsRowForBackup(vecchia)
    expect(esportata).not.toHaveProperty('orsApiKey')
    expect(esportata).toEqual(sampleSettings())
  })

  it('lascia intatto tutto ciò che il modello dichiara', () => {
    expect(settingsRowForBackup(sampleSettings())).toEqual(sampleSettings())
  })

  it('non si rompe su una riga che non è un oggetto', () => {
    // Le righe arrivano dal database e non sono validate in uscita: se un giorno lì dentro ci
    // fosse spazzatura, l'esportazione deve comunque produrre un file — sarà la validazione in
    // importazione a rifiutarlo, che è il posto dove il rifiuto serve.
    expect(settingsRowForBackup(null)).toBeNull()
    expect(settingsRowForBackup('testo')).toBe('testo')
  })

  it('un backup con la riga ripulita resta valido per lo schema', () => {
    const data = { ...sampleBackup().data, settings: [settingsRowForBackup(sampleSettings())] }
    expect(backupFileSchema.safeParse({ ...sampleBackup(), data }).success).toBe(true)
  })
})
