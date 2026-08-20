import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'
import { SETUP_STEPS, setupStepNumber, type SetupStepId } from './setupSteps'

export interface SetupProgressBarProps {
  current: SetupStepId
}

/**
 * A che punto si è, e quanto manca.
 *
 * **Non è cliccabile, e la scelta si vede.** Un pallino che porta a un passo non è più un indicatore
 * ma un controllo, e come tale dovrebbe arrivare a 44 px sotto `touch:` — cinque bersagli da 44 px
 * in fila non stanno su un telefono, e diventerebbero la terza eccezione dichiarata alla regola dei
 * 44 dopo l'interruttore e il segnaposto. Per tornare indietro c'è un pulsante che dice «Indietro»,
 * ed è più chiaro di un pallino da centrare col dito.
 *
 * I passi già fatti si distinguono per **forma** — la spunta — e per **peso**, mai per colore: un
 * pallino verde direbbe «stato del sistema», che qui non è (D12, S4).
 */
export function SetupProgressBar({ current }: SetupProgressBarProps) {
  const position = setupStepNumber(current)
  const done = position === 0

  return (
    <div>
      <ol className="flex items-center gap-1.5" aria-label="Avanzamento della configurazione">
        {SETUP_STEPS.map((step) => {
          const number = setupStepNumber(step.id)
          const passed = done || number < position
          const active = number === position
          return (
            <li key={step.id} className="flex-1 min-w-0">
              <span
                className={cn(
                  'flex h-1.5 rounded-full transition-colors',
                  active || passed ? 'bg-primary' : 'bg-surface-3',
                )}
                aria-current={active ? 'step' : undefined}
              />
              <span
                className={cn(
                  'mt-1.5 hidden tablet:block text-[13px] truncate',
                  active ? 'text-fg font-medium' : 'text-subtle',
                )}
              >
                {step.short}
              </span>
            </li>
          )
        })}
      </ol>

      {/* Sotto `tablet` le etichette non ci stanno tutte e cinque senza troncarsi a una sillaba:
          al loro posto una riga sola che dice la stessa cosa, e che su schermo largo sarebbe una
          ripetizione delle etichette qui sopra. */}
      <p className="mt-2 tablet:hidden text-[13px] text-subtle">
        {done ? (
          <span className="inline-flex items-center gap-1 text-fg font-medium">
            <Check size={13} /> Configurazione completata
          </span>
        ) : (
          `Passo ${position} di ${SETUP_STEPS.length} · ${SETUP_STEPS[position - 1].short}`
        )}
      </p>
    </div>
  )
}
