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
 * Sotto la soglia `desktop` resta la sola icona, e la soglia è quella e non `tablet` per una misura:
 * a 768 px la barra superiore è larga 540 px — la barra laterale se ne prende 228 — e la frase per
 * intero ne vuole 190. Con il collegamento che non si stringe più, a pagare era il nome dell'azienda,
 * ridotto a 30 px: «Bru…». Il nome accessibile lo porta comunque il collegamento.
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
      // `shrink-0` per la stessa ragione di `Button`: `touch:min-w-11` toglie il `min-width: auto`
      // che teneva il collegamento largo quanto la propria pastiglia, e nella barra superiore a
      // 768 px la frase finiva dipinta 26 px oltre il bordo, su ogni pagina.
      className="inline-flex shrink-0 items-center justify-center min-h-6 min-w-6 touch:min-h-11 touch:min-w-11"
    >
      <Badge tone="warn">
        <TriangleAlert size={11} />
        <span className="hidden desktop:inline">{label}</span>
      </Badge>
    </Link>
  )
}
