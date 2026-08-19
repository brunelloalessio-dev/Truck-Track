import { db, SCHEMA_VERSION } from './db'
import { backupFileSchema, BACKUP_TABLES, settingsRowForBackup } from './backupSchema'

export interface BackupFile {
  app: 'truck-track'
  schemaVersion: number
  exportedAt: string
  data: Record<string, unknown[]>
}

/** Esportazione completa: è l'unica rete di sicurezza finché i dati vivono solo nel browser. */
export async function exportAll(): Promise<BackupFile> {
  const data: Record<string, unknown[]> = {}
  for (const table of BACKUP_TABLES) {
    const rows: unknown[] = await db.table(table).toArray()
    data[table] = table === 'settings' ? rows.map(settingsRowForBackup) : rows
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
  await db.transaction(
    'rw',
    BACKUP_TABLES.map((table) => db.table(table)),
    async () => {
      for (const table of BACKUP_TABLES) {
        const rows = backup.data[table]
        if (!Array.isArray(rows)) continue
        await db.table(table).clear()
        await db.table(table).bulkAdd(rows)
        summary[table] = rows.length
      }
    },
  )
  return summary
}

/**
 * Legge un file e lo restituisce **solo se è davvero un backup**.
 *
 * La validazione precede qualsiasi scrittura, e non è una formalità: l'importazione svuota le
 * tabelle prima di riempirle, quindi un file troncato o corrotto che passasse inosservato
 * cancellerebbe i dati buoni senza lasciare nulla al loro posto. Qui non c'è un server da cui
 * recuperare.
 *
 * Sta in un posto solo perché i punti da cui si importa sono due — le impostazioni e il primo
 * avvio — e due controlli scritti a mano divergono al primo cambiamento dello schema.
 */
export async function readValidatedBackup(file: File): Promise<BackupFile> {
  let parsed: unknown
  try {
    parsed = JSON.parse(await file.text())
  } catch {
    throw new Error('Il file non è leggibile come JSON e non è stato importato.')
  }

  const validation = backupFileSchema.safeParse(parsed)
  if (!validation.success) {
    const where = validation.error.issues[0]?.path.join(' → ')
    throw new Error(
      `Il file non è un backup valido e non è stato importato.${where ? ` Primo problema: ${where}.` : ''}`,
    )
  }
  return validation.data
}
