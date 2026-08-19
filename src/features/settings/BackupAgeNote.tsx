import { CircleCheck, TriangleAlert } from 'lucide-react'
import { Badge } from '@/components/ui'
import { useLastBackupAt } from '@/app/data'
import { backupAge, BACKUP_STALE_DAYS } from '@/services/backupJournal'
import { dateShort, daysAgo } from '@/lib/format'

/**
 * Quando è stato fatto l'ultimo backup, e se è passato troppo tempo.
 *
 * La mitigazione dichiarata di [R03](../../../docs/work-plan/rischi-e-note.md) parlava di un
 * «promemoria periodico di backup» dal primo giorno, e non è mai esistita in nessuno step:
 * questa riga e la pastiglia nella barra in alto sono quel promemoria.
 *
 * Il colore comunica uno stato e nient'altro, come pretende D12: `--warn` compare quando c'è
 * qualcosa da perdere e nessuna copia recente, e sparisce appena la copia c'è.
 */
export function BackupAgeNote() {
  const lastBackupAt = useLastBackupAt()
  const age = backupAge(lastBackupAt, new Date())

  if (age.freshness === 'never') {
    return (
      <p className="flex items-start gap-2 text-[14px] text-fg">
        <TriangleAlert size={14} className="text-warn shrink-0 mt-0.5" />
        <span>
          <span className="font-medium">Nessun backup su questo browser.</span> Se l'archivio si
          perde — il browser fa pulizia, o qualcuno svuota i dati del sito — non c'è nulla da cui
          tornare indietro.
        </span>
      </p>
    )
  }

  const stale = age.freshness === 'stale'
  return (
    <p className="flex flex-wrap items-center gap-2 text-[14px] text-muted">
      {stale ? (
        <TriangleAlert size={14} className="text-warn shrink-0" />
      ) : (
        <CircleCheck size={14} className="text-success shrink-0" />
      )}
      <span>
        Ultimo backup {daysAgo(age.days ?? 0)}
        {lastBackupAt !== null && <span className="text-subtle"> · {dateShort(lastBackupAt)}</span>}
      </span>
      {stale && <Badge tone="warn">Più di {BACKUP_STALE_DAYS} giorni</Badge>}
    </p>
  )
}
