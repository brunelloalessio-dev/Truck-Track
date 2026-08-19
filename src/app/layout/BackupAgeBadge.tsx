import { Link } from 'react-router-dom'
import { TriangleAlert } from 'lucide-react'
import { Badge } from '@/components/ui'
import { useCompanies, useLastBackupAt } from '@/app/data'
import { backupAge } from '@/services/backupJournal'

/**
 * Il promemoria del backup, dove si vede senza cercarlo.
 *
 * Non è modale e non interrompe niente: è una pastiglia che porta alle impostazioni. Compare a
 * due condizioni — c'è almeno un'azienda, quindi qualcosa da perdere, e la copia manca o è
 * vecchia — e sparisce da sola appena il backup viene fatto. Un avviso che non sparisce mai
 * smette di essere letto, e sarebbe il modo più rapido di rendere inutile proprio questa riga.
 *
 * Sotto la soglia `tablet` resta la sola icona: a 375 px la barra non ha spazio per la frase, e
 * il nome accessibile lo porta comunque il collegamento.
 */
export function BackupAgeBadge() {
  const companies = useCompanies()
  const lastBackupAt = useLastBackupAt()
  const age = backupAge(lastBackupAt, new Date())

  if (companies.length === 0 || age.freshness === 'fresh') return null

  const label =
    age.freshness === 'never'
      ? 'Nessun backup: esportane uno'
      : `Ultimo backup ${age.days} giorni fa`

  return (
    <Link
      to="/settings"
      aria-label={label}
      title={label}
      className="inline-flex items-center touch:min-h-11 touch:min-w-11 touch:justify-center"
    >
      <Badge tone="warn">
        <TriangleAlert size={11} />
        <span className="hidden tablet:inline">{label}</span>
      </Badge>
    </Link>
  )
}
