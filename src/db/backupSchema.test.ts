import { describe, expect, it } from 'vitest'
import { BACKUP_TABLES, backupDataSchema, backupFileSchema } from './backupSchema'
import type { BackupFile } from './backup'
import {
  sampleCompany,
  sampleDepot,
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
    schemaVersion: 1,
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
    // `readBackupFile` fa `JSON.parse(text) as BackupFile`: qualunque JSON arriva fin qui senza
    // un solo controllo, quindi lo schema è l'unica cosa che separa i dati buoni dal resto.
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
})
