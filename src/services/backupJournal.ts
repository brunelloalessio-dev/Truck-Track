import { createLocalValue } from '@/lib/localValue'

/**
 * Data dell'ultimo backup riuscito, e quanto è invecchiato.
 *
 * Sta fuori dalle tabelle Dexie per lo stesso motivo della chiave di
 * [OpenRouteService](./apiKey.ts), ma con una conseguenza in più che vale la pena scrivere: se
 * vivesse dentro l'archivio, ogni file esportato conterrebbe la data del backup *precedente*, e
 * ripristinandolo si tornerebbe indietro anche su questa. È un fatto di questo browser, non della
 * flotta.
 *
 * **Che cosa si registra davvero.** Il momento in cui il file è stato prodotto e consegnato al
 * browser. Che l'utente lo abbia poi salvato, o annullato la finestra di download, non è
 * osservabile da qui: nessuna API lo dice. La data va quindi letta come «l'ultima volta che hai
 * esportato», e l'interfaccia non promette di più.
 */
const store = createLocalValue<string | null>({
  key: 'truck-track.last-backup-at',
  parse: (raw) => raw,
  serialize: (value) => value,
})

/** Oltre questa età il promemoria compare. Due settimane: è l'intervallo di [R03](../../docs/work-plan/rischi-e-note.md). */
export const BACKUP_STALE_DAYS = 14

export type BackupFreshness = 'never' | 'fresh' | 'stale'

export interface BackupAge {
  freshness: BackupFreshness
  /** Giorni interi trascorsi. `undefined` quando un backup non c'è mai stato. */
  days: number | undefined
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

/** Puro apposta: la soglia si collauda senza toccare né il browser né l'orologio di sistema. */
export function backupAge(lastBackupAt: string | null, now: Date): BackupAge {
  if (lastBackupAt === null) return { freshness: 'never', days: undefined }
  const when = new Date(lastBackupAt)
  if (Number.isNaN(when.getTime())) return { freshness: 'never', days: undefined }

  // Una data nel futuro — orologio spostato, file arrivato da un altro computer — vale zero
  // giorni invece di un numero negativo: il promemoria non deve mai *sembrare* rotto.
  const days = Math.max(0, Math.floor((now.getTime() - when.getTime()) / MS_PER_DAY))
  return { freshness: days >= BACKUP_STALE_DAYS ? 'stale' : 'fresh', days }
}

export function getLastBackupAt(): string | null {
  return store.get()
}

/** Da chiamare quando un backup è stato prodotto davvero, con la data che porta scritta dentro. */
export function recordBackup(exportedAt: string): void {
  store.set(exportedAt)
}

export function subscribeLastBackup(listener: () => void): () => void {
  return store.subscribe(listener)
}
