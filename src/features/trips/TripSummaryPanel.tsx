import type { KeyboardEvent, MouseEvent } from 'react'
import { AlertCircle, ChevronDown } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui'
import { cn } from '@/lib/cn'
import { euro } from '@/lib/format'
import { useUi } from '@/store/ui'
import { TripSummaryDetails } from './TripSummaryDetails'
import type { TripVehicle } from './useTripPlanner'
import type { CostBreakdown } from '@/entities/pricing'
import type { RouteFallbackReason } from '@/entities/types'

export interface TripSummaryPanelProps {
  /** Il totale del viaggio: la somma dei mezzi, non il conto di uno di loro. */
  cost: CostBreakdown
  parts: TripVehicle[]
  isStale: boolean
  /** Passati a `TripSummaryDetails` per il riepilogo per tratta — vedi `RouteLegsSummary`. */
  startTimeMinutes?: number
  focusedVehicleId?: string | null
  /** Il viaggio è di un garage personale: vedi `TripSummaryDetails`. */
  personal?: boolean
  /** In quanti si viaggia, per il costo a testa. */
  people?: number
}

/** Perché `provider === 'estimate'`, nelle parole di chi guarda il riepilogo. */
const FALLBACK_LABELS: Record<RouteFallbackReason, string> = {
  no_api_key: 'Stima — nessuna chiave',
  quota_exceeded: 'Stima — quota superata',
  service_unreachable: 'Stima — servizio irraggiungibile',
  no_route_for_vehicle: 'Nessun itinerario per questo mezzo',
}

/**
 * Solo questi due motivi si risolvono inserendo o correggendo la chiave. Un servizio momentaneamente
 * irraggiungibile non è colpa della chiave, e un mezzo per cui non esiste un percorso non ha una
 * chiave da sistemare: mandarcelo sarebbe un consiglio sbagliato.
 */
const FALLBACK_LINKS_TO_SETTINGS = new Set<RouteFallbackReason>(['no_api_key', 'quota_exceeded'])

/**
 * Il riepilogo del viaggio: **una riga sempre visibile che si apre**.
 *
 * La domanda a cui questa forma risponde è quella che il blocco 6 bis si è posto misurando in
 * verticale: *che cosa si vede sempre, e che cosa si va a cercare?* Su una finestra alta 720 px,
 * con tre mezzi, il riepilogo aperto era alto **411 px** e all'elenco delle tappe ne restavano
 * **86** — cioè l'unica area con cui si lavora ne aveva un settimo.
 *
 * **Si vede sempre il totale**, con le pastiglie che lo qualificano: «Stima» quando almeno un
 * percorso è ripiegato sulla linea d'aria, «Da ricalcolare» quando il percorso salvato non descrive
 * più le tappe di adesso. È il numero che si guarda di continuo mentre si sposta una tappa.
 *
 * **Si va a cercare il dettaglio**: tessere, righe per mezzo, voci di costo. E il costo per mezzo
 * non sparisce chiudendo: `StopGroupHeader` lo mostra già su ogni gruppo dell'elenco, che è dove si
 * guarda mentre si decide.
 *
 * Lo stato aperto sta in `useUi` e non qui dentro, perché deve **sopravvivere al passaggio da un
 * viaggio all'altro**: è una preferenza di impaginazione come `sidebarCollapsed`, e chi la vuole
 * aperta non deve riaprirla a ogni viaggio che apre. Non sta in Dexie perché non è un dato da
 * esportare — [D28](../../../docs/work-plan/00-decisioni-tecniche.md).
 */
export function TripSummaryPanel({
  cost,
  parts,
  isStale,
  startTimeMinutes,
  focusedVehicleId,
  personal,
  people,
}: TripSummaryPanelProps) {
  const open = useUi((state) => state.plannerSummaryOpen)
  const toggle = useUi((state) => state.togglePlannerSummary)
  const navigate = useNavigate()

  /*
   * **La pastiglia «Stima» guarda tutti i mezzi.** Basta che un solo percorso sia ripiegato sulla
   * linea d'aria perché il totale qui accanto non sia più un numero misurato: dirlo solo del primo
   * mezzo lascerebbe credere che gli altri siano reali.
   */
  const estimated = parts.some((part) => part.route?.provider === 'estimate')

  /*
   * **I motivi distinti presenti fra i mezzi del viaggio.** Un percorso stimato prima di questo
   * blocco non porta `fallbackReason`: resta fuori dall'insieme, ed è il motivo per cui la casella
   * seguente sa ripiegare sul generico «Stima» invece di un motivo inventato.
   */
  const reasons = new Set(
    parts
      .filter((part) => part.route?.provider === 'estimate')
      .map((part) => part.route?.fallbackReason)
      .filter((reason): reason is RouteFallbackReason => reason !== undefined),
  )

  /*
   * **Un motivo solo → il suo messaggio, e il collegamento se ha senso.** Motivi diversi fra i mezzi
   * sono il caso raro dichiarato nel piano: si mostra un testo generico e nessun collegamento, perché
   * non tutti i motivi coinvolti si risolvono con la chiave e scegliere quale privilegiare sarebbe
   * arbitrario.
   */
  const singleReason = reasons.size === 1 ? [...reasons][0] : undefined
  const fallbackLabel =
    singleReason !== undefined
      ? FALLBACK_LABELS[singleReason]
      : reasons.size > 1
        ? 'Stima (motivi diversi)'
        : 'Stima'
  const fallbackLinksToSettings =
    singleReason !== undefined && FALLBACK_LINKS_TO_SETTINGS.has(singleReason)

  /** Naviga alle impostazioni senza attivare anche il toggle del pannello padre. */
  const goToSettings = (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) => {
    event.stopPropagation()
    navigate('/settings')
  }

  const handleFallbackKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    goToSettings(event)
  }

  return (
    /*
     * `max-h-[45%]` è calcolato sulla **colonna**, non sulla finestra, ed è la differenza fra un
     * elenco che si stringe e uno che sparisce: con un tetto in `vh` il dettaglio aperto lasciava
     * alle tappe **13 px** su un telefono da 812 e **zero** su uno da 667 — misurati. La percentuale
     * si risolve perché la colonna ha un'altezza definita, e tiene la stessa proporzione a ogni
     * altezza di schermo.
     */
    <div className="shrink-0 flex flex-col max-h-[45%] border-t border-border bg-surface-2/40">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className={cn(
          'w-full shrink-0 flex items-center gap-2 px-3.5 py-2.5 touch:min-h-11 text-left',
          'transition-colors hover:bg-surface-3/40',
        )}
      >
        <ChevronDown
          size={15}
          className={cn('shrink-0 text-subtle transition-transform', open && 'rotate-180')}
          aria-hidden
        />
        <span className="text-[13px] uppercase tracking-wide text-subtle font-medium truncate">
          Riepilogo
        </span>
        {estimated && fallbackLinksToSettings ? (
          <span
            role="link"
            tabIndex={0}
            onClick={goToSettings}
            onKeyDown={handleFallbackKeyDown}
            className="min-h-6 min-w-6 touch:min-h-11 touch:min-w-11 shrink-0 inline-flex items-center justify-center"
          >
            <Badge tone="warn">
              <AlertCircle size={10} /> {fallbackLabel}
            </Badge>
          </span>
        ) : null}
        {estimated && !fallbackLinksToSettings ? (
          <Badge tone="warn">
            <AlertCircle size={10} /> {fallbackLabel}
          </Badge>
        ) : null}
        {isStale && <Badge tone="primary">Da ricalcolare</Badge>}
        <span className="ms-auto shrink-0 text-[19px] font-semibold tnum text-primary">
          {euro(cost.total)}
        </span>
      </button>

      {open && (
        <TripSummaryDetails
          cost={cost}
          parts={parts}
          startTimeMinutes={startTimeMinutes}
          focusedVehicleId={focusedVehicleId}
          personal={personal}
          people={people}
        />
      )}
    </div>
  )
}
