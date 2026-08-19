import { ListOrdered, Map } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Quale dei due pannelli del pianificatore si sta guardando, quando ce ne sta uno solo. */
export type PlannerPane = 'stops' | 'map'

/**
 * Gli identificativi dei due pannelli, dichiarati qui perché li usano in due: le linguette per
 * `aria-controls`, e la pagina per metterli sui pannelli. Scritti in un posto solo, non si possono
 * disallineare — che è la stessa ragione per cui esiste `tripColumns.ts`.
 */
export const PANE_IDS: Record<PlannerPane, string> = {
  stops: 'planner-pane-stops',
  map: 'planner-pane-map',
}

export interface TripPlannerPaneSwitchProps {
  pane: PlannerPane
  /** Quante tappe ha il viaggio: sta sulla linguetta, così si legge anche guardando la mappa. */
  stopCount: number
  onChange: (pane: PlannerPane) => void
}

/**
 * Le due linguette del pianificatore su schermo stretto: **tappe oppure mappa, mai le due insieme**.
 *
 * Sotto `desktop` i due pannelli non ci stanno affiancati, e non è una questione di gusto: l'elenco
 * vuole i suoi 380 px, una mappa su cui si legga un percorso ne vuole almeno altrettanti, e la barra
 * laterale se ne prende 228. Sotto quella soglia la mappa era larga **0 px a 375** e **160 a 768** —
 * misurati — cioè tecnicamente presente e praticamente inutile.
 *
 * **I due pannelli restano entrambi montati**, e si nasconde quello che non si guarda: smontare
 * `MapView` distruggerebbe l'istanza di MapLibre a ogni scambio, con il costo di ricrearla e la
 * perdita dell'inquadratura.
 *
 * **Non sono le schede di Radix**, e la ragione è che sopra `desktop` i pannelli si vedono
 * **insieme**: `Tabs.Content` con `forceMount` continuerebbe a marcare come nascosto quello non
 * attivo, cioè direbbe a un lettore di schermo il contrario di quello che c'è. Due pulsanti con
 * `aria-pressed` dicono la verità in tutti e due i casi.
 */
export function TripPlannerPaneSwitch({ pane, stopCount, onChange }: TripPlannerPaneSwitchProps) {
  const panes: { value: PlannerPane; label: string; icon: typeof Map }[] = [
    { value: 'stops', label: `Tappe (${stopCount})`, icon: ListOrdered },
    { value: 'map', label: 'Mappa', icon: Map },
  ]

  return (
    <div className="shrink-0 border-b border-border bg-surface px-2 pb-2 desktop:hidden">
      {/* Il contenitore è `rounded-xl` e i due pulsanti `rounded-lg`: il raggio esterno è più largo
          di quello interno della misura del proprio bordo, che è come si annidano due raggi. Sono
          due valori della scala, non due inventati. */}
      <div className="flex gap-1 rounded-xl bg-surface-2 p-1">
        {panes.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            aria-pressed={pane === value}
            aria-controls={PANE_IDS[value]}
            className={cn(
              'flex-1 min-w-0 h-9.5 touch:min-h-11 rounded-lg inline-flex items-center justify-center',
              'gap-2 text-[15px] font-medium transition-colors',
              pane === value
                ? 'bg-surface text-fg shadow-[var(--shadow-sm)]'
                : 'text-muted hover:text-fg',
            )}
          >
            <Icon size={15} className="shrink-0" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
