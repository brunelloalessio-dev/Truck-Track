import { Link } from 'react-router-dom'
import { ArrowRight, Check, Circle } from 'lucide-react'
import { Button, Card, CardBody, CardHeader } from '@/components/ui'
import { setupComplete, useSetupProgress } from '@/app/data'
import { SETUP_PATH } from '@/features/onboarding/setupPath'
import { cn } from '@/lib/cn'

interface ChecklistLine {
  done: boolean
  label: string
  missing: string
}

/**
 * Che cosa manca ancora per poter pianificare.
 *
 * **È la metà che rende onesto il percorso guidato.** Ogni passo salva alla conferma, quindi
 * abbandonare non butta via niente — ma senza questo riquadro chi torna il giorno dopo si ritrova
 * davanti allo stesso cruscotto muto da cui il percorso doveva salvarlo, con «Crea e pianifica»
 * spento e nessuna spiegazione.
 *
 * **Non si disegna finché l'archivio non ha risposto**, e nemmeno quando non manca niente: le
 * letture ordinarie ripiegano su `[]`, che è indistinguibile da «non ce n'è nessuno», e un riquadro
 * che lampeggia «ti manca una sede» a chi ne ha tre è peggio di nessun riquadro.
 * `useSetupProgress` risponde `undefined` finché non sa, ed è per questo che esiste.
 *
 * **Il colore resta fuori**: fatto e da fare si distinguono per **forma** — la spunta contro il
 * cerchio vuoto — e per peso del testo. Non è uno stato del sistema, è un elenco di cose da fare
 * ([D12](../../../docs/work-plan/00-decisioni-tecniche.md)).
 */
export function SetupChecklist() {
  const progress = useSetupProgress()

  if (progress === undefined || setupComplete(progress)) return null

  const lines: ChecklistLine[] = [
    { done: progress.hasCompany, label: 'Un titolare', missing: 'Un’azienda o il tuo garage' },
    {
      done: progress.hasDepot,
      label: 'Un punto di partenza',
      missing: 'La sede da cui partono i viaggi',
    },
    { done: progress.hasVehicle, label: 'Un mezzo', missing: 'Almeno un mezzo in flotta' },
  ]

  return (
    <Card className="mb-4">
      <CardHeader
        title="Manca ancora qualcosa per pianificare"
        subtitle="Il pulsante «Crea e pianifica» resta spento finché queste tre cose non ci sono"
      />
      <CardBody className="flex flex-col gap-3 tablet:flex-row tablet:items-center tablet:justify-between">
        <ul className="space-y-1.5 min-w-0">
          {lines.map((line) => (
            <li key={line.label} className="flex items-start gap-2 text-[15px]">
              <span className="shrink-0 mt-0.5 text-subtle">
                {line.done ? <Check size={15} /> : <Circle size={15} />}
              </span>
              <span className={cn('min-w-0', line.done ? 'text-subtle line-through' : 'text-fg')}>
                {line.done ? line.label : line.missing}
              </span>
            </li>
          ))}
        </ul>

        <Link to={SETUP_PATH} className="contents">
          <Button variant="primary" className="w-full tablet:w-auto">
            {progress.hasCompany ? 'Riprendi da dove eri' : 'Comincia'} <ArrowRight size={16} />
          </Button>
        </Link>
      </CardBody>
    </Card>
  )
}
