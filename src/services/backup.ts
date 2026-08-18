import { db, SCHEMA_VERSION } from '@/db/db'

export interface BackupFile {
  app: 'truck-track'
  schemaVersion: number
  exportedAt: string
  data: Record<string, unknown[]>
}

const TABLES = ['companies', 'depots', 'vehicles', 'places', 'trips', 'stops', 'routes', 'settings'] as const

/** Esportazione completa: è l'unica rete di sicurezza finché i dati vivono solo nel browser. */
export async function exportAll(): Promise<BackupFile> {
  const data: Record<string, unknown[]> = {}
  for (const table of TABLES) {
    data[table] = await db.table(table).toArray()
  }
  return {
    app: 'truck-track',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  }
}

export function downloadBackup(backup: BackupFile): void {
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `truck-track-${backup.exportedAt.slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

export interface ImportSummary {
  [table: string]: number
}

/** Importazione: sostituisce integralmente il contenuto delle tabelle presenti nel file. */
export async function importAll(backup: BackupFile): Promise<ImportSummary> {
  if (backup.app !== 'truck-track') {
    throw new Error('Il file non è un backup di Truck Track')
  }
  if (backup.schemaVersion > SCHEMA_VERSION) {
    throw new Error(
      `Il backup usa lo schema ${backup.schemaVersion}, questa versione arriva alla ${SCHEMA_VERSION}. Aggiorna l'applicazione.`,
    )
  }

  const summary: ImportSummary = {}
  await db.transaction('rw', TABLES.map((table) => db.table(table)), async () => {
    for (const table of TABLES) {
      const rows = backup.data[table]
      if (!Array.isArray(rows)) continue
      await db.table(table).clear()
      await db.table(table).bulkAdd(rows)
      summary[table] = rows.length
    }
  })
  return summary
}

export async function readBackupFile(file: File): Promise<BackupFile> {
  const text = await file.text()
  return JSON.parse(text) as BackupFile
}
