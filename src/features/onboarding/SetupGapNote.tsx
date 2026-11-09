import { useNavigate } from 'react-router-dom'
import { ArrowRight, Circle } from 'lucide-react'
import { Button, Card, type ButtonVariant } from '@/components/ui'
import { useSetupProgress } from '@/app/data'
import { cn } from '@/lib/cn'
import { SETUP_PATH } from './setupPath'
import { SETUP_GAPS_TITLE, missingGaps, setupActionLabel, type SetupGap } from './setupGaps'

export interface SetupGapNoteProps {
  /**
   * L'`id` della riga: lo stesso che il pulsante spento riceve in `aria-describedby` da
   * `gatedBySetup`. Lo sceglie il chiamante (con `useId`) invece di essere fisso, perché una
   * pagina e un dialogo aperto sopra di essa potrebbero montare una nota ciascuno, e due `id`
   * uguali farebbero leggere al pulsante la spiegazione sbagliata.
   */
  id: string
  /** Che cosa pretende il pulsante che questa nota spiega: la nota dice solo ciò che manca di questo. */
  needs: readonly SetupGap[]
  /** In un dialogo c'è già un'azione principale, e due non stanno insieme. */
  variant?: ButtonVariant
  className?: string
}

/**
 * Perché un pulsante è spento, **scritto accanto al pulsante**.
 *
 * Chi arriva su una schermata senza titolare, o senza sede, trovava «Nuovo viaggio» spento e
 * nessuna riga che dicesse il perché: è il debito 8, nove pulsanti muti. Qui la spiegazione è
 * **testo sempre visibile**, non un `title` che esiste solo al passaggio del mouse — con un dito il
 * passaggio non c'è, e da tastiera non c'è nemmeno il focus su un pulsante spento. Dice che cosa
 * manca **con le parole del cruscotto**, e porta a risolverlo: lo stesso percorso guidato, che
 * riprende da dove ci si era fermati.
 *
 * **Non disegna niente finché l'archivio non ha risposto**, né quando non manca più nulla di ciò che
 * il pulsante pretende. Gli hook di lettura ripiegano su `[]` durante il caricamento, che è
 * indistinguibile da «non ce n'è»: una riga decisa su quel valore direbbe «ti manca una sede» a chi
 * ne ha tre. `useSetupProgress` risponde `undefined` apposta — [D40].
 *
 * Il pulsante è un `Button` che naviga e non un `<Link>` che ne contiene uno, come fa il cruscotto:
 * un elemento interattivo dentro un altro lascia due tappe di tabulazione per un'azione sola.
 */
export function SetupGapNote({ id, needs, variant = 'primary', className }: SetupGapNoteProps) {
  const progress = useSetupProgress()
  const navigate = useNavigate()

  if (progress === undefined) return null
  const gaps = missingGaps(progress, needs)
  if (gaps.length === 0) return null

  return (
    <Card
      className={cn(
        'flex flex-col gap-3 p-3.5 tablet:flex-row tablet:items-center tablet:justify-between',
        className,
      )}
    >
      {/* L'`id` sta sul testo e non sulla scheda: `aria-describedby` legge ciò che l'elemento
          contiene, e dentro la scheda c'è anche l'etichetta del pulsante che sta descrivendo. */}
      <div id={id} className="min-w-0">
        <p className="text-[15px] font-medium text-fg">{SETUP_GAPS_TITLE}</p>
        <ul className="mt-1.5 space-y-1.5">
          {gaps.map((gap) => (
            <li key={gap.gap} className="flex items-start gap-2 text-[15px] text-fg">
              {/* Il cerchio vuoto e non un colore: è una cosa da fare, non uno stato del sistema. */}
              <span className="shrink-0 mt-0.5 text-subtle">
                <Circle size={15} />
              </span>
              <span className="min-w-0">{gap.missing}</span>
            </li>
          ))}
        </ul>
      </div>

      <Button
        variant={variant}
        className="w-full tablet:w-auto"
        onClick={() => navigate(SETUP_PATH)}
      >
        {setupActionLabel(progress)} <ArrowRight size={16} />
      </Button>
    </Card>
  )
}
