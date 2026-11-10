import { db } from './db'
import { downloadFile } from '@/lib/downloadFile'
import { backupFileSchema, BACKUP_TABLES, settingsRowForBackup } from './backupSchema'
import { BACKUP_SCHEMA_VERSION, tooNewMessage, upgradeBackupFile } from './backupUpgrades'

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
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  }
}

/**
 * Scrive il backup sul disco passando da `downloadFile`: **l'indirizzo temporaneo non si libera
 * subito dopo `click()`**, che avvia il salvataggio senza completarlo — era il sospetto noto su
 * questa funzione, ora chiuso dall'helper condiviso con gli export.
 */
export function downloadBackup(backup: BackupFile): void {
  downloadFile(
    JSON.stringify(backup, null, 2),
    `truck-track-${backup.exportedAt.slice(0, 10)}.json`,
    'application/json',
  )
}

export interface ImportSummary {
  [table: string]: number
}

/** Importazione: sostituisce integralmente il contenuto delle tabelle presenti nel file. */
export async function importAll(backup: BackupFile): Promise<ImportSummary> {
  if (backup.app !== 'truck-track') {
    throw new Error('Il file non è un backup di Truck Track')
  }
  // Ciò che arriva qui è **già stato innalzato** da `readValidatedBackup`, che è l'unica porta.
  // Il controllo resta perché `importAll` è esportata e svuota le tabelle prima di riempirle:
  // riversare righe di una forma diversa da quella corrente è il modo esatto in cui questa
  // applicazione non deve sbagliare. Un file dal futuro lo dice con parole sue, uno dal passato
  // che sia arrivato fin qui senza passare dalla catena è un difetto di chi ha chiamato.
  if (backup.schemaVersion > BACKUP_SCHEMA_VERSION) {
    throw new Error(tooNewMessage(backup.schemaVersion))
  }
  if (backup.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    throw new Error(
      `Il backup è nella versione ${backup.schemaVersion} e non è stato innalzato alla ${BACKUP_SCHEMA_VERSION}: va letto con readValidatedBackup.`,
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

  // **L'innalzamento precede la validazione, e l'ordine è tutto.** `backupDataSchema` ha le
  // tabelle come chiavi obbligatorie: un file più vecchio, a cui manca ciò che una versione
  // successiva ha introdotto, verrebbe respinto *prima* di poter essere recuperato — e il
  // messaggio direbbe «non è un backup valido» a chi ha in mano l'unica copia dei propri dati.
  const upgraded = upgradeBackupFile(parsed)

  const validation = backupFileSchema.safeParse(upgraded)
  if (!validation.success) {
    const where = validation.error.issues[0]?.path.join(' → ')
    throw new Error(
      `Il file non è un backup valido e non è stato importato.${where ? ` Primo problema: ${where}.` : ''}`,
    )
  }
  return validation.data
}
