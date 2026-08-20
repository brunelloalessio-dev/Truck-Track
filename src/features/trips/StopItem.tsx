import { ArrowDown, ArrowUp, Clock, Pencil, Trash2 } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import { num, timeRange } from '@/lib/format'
import { STOP_PRIORITY_LABELS, vehicleType } from '@/entities/vehicleTypes'
import type { Stop } from '@/entities/types'

export interface StopItemProps {
  stop: Stop
  index: number
  selected: boolean
  isFirst: boolean
  isLast: boolean
  onSelect: () => void
  onEdit: () => void
  onMove: (direction: -1 | 1) => void
  onRemove: () => void
  /** Il viaggio è di un garage personale: la riga del carico non si disegna. */
  personal?: boolean
}

/**
 * I vincoli della tappa si vedono **solo quando ci sono**, e la riga in più nasce con loro.
 *
 * Non è pudore grafico: finestra oraria, priorità e tipologia richiesta sono facoltativi e sulla
 * gran parte delle tappe non ci saranno mai. Una riga sempre presente e quasi sempre vuota
 * costerebbe densità a tutti per il beneficio di pochi, in un elenco che sta dentro un pannello
 * largo 380 px.
 *
 * Le pastiglie sono **neutre**, e neanche questo è un dettaglio: il colore in questo progetto dice
 * uno stato, e una priorità alta non è uno stato — è una proprietà della tappa. Si distingue per
 * il testo, non per la tinta.
 */
export function StopItem({
  stop,
  index,
  selected,
  isFirst,
  isLast,
  onSelect,
  onEdit,
  onMove,
  onRemove,
  personal,
}: StopItemProps) {
  const hasConstraints = Boolean(stop.timeWindow || stop.priority || stop.requiredTypeId)

  return (
    <div
      onClick={onSelect}
      className={cn(
        'group flex items-start gap-2.5 rounded-xl border p-2.5 cursor-pointer transition-colors',
        selected
          ? 'border-primary bg-primary-soft'
          : 'border-border bg-surface hover:border-border-strong',
      )}
    >
      <span
        className={cn(
          'h-6 w-6 shrink-0 rounded-full grid place-items-center text-[13px] font-semibold',
          selected ? 'bg-primary text-primary-fg' : 'bg-surface-3 text-muted',
        )}
      >
        {index + 1}
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-medium truncate">{stop.label}</p>
        <p className="text-[13px] text-subtle truncate">{stop.address}</p>
        {/*
          **Su un viaggio personale resta solo la sosta.** «0 kg · 0 m³» su una tappa in cui non si
          carica niente non è un dato a zero: è una domanda che nessuno ha posto, mostrata come se
          avesse una risposta. La sosta invece conta davvero — entra negli orari cumulati per
          tratta, e su un viaggio personale è il tempo che si passa fermi.
        */}
        <p className="text-[13px] text-muted mt-1 tnum">
          {!personal && (
            <>
              {num(stop.demandKg)} kg · {num(stop.demandM3, 1)} m³
              {stop.demandPallets !== undefined && ` · ${num(stop.demandPallets)} bancali`} ·{' '}
            </>
          )}
          {stop.serviceMinutes} min di sosta
        </p>

        {hasConstraints && (
          <div className="flex flex-wrap items-center gap-1 mt-1.5">
            {stop.timeWindow && (
              <Badge>
                <Clock size={11} />
                <span className="tnum">
                  {timeRange(stop.timeWindow.fromMinutes, stop.timeWindow.toMinutes)}
                </span>
              </Badge>
            )}
            {stop.priority && (
              <Badge>Priorità {STOP_PRIORITY_LABELS[stop.priority].toLowerCase()}</Badge>
            )}
            {stop.requiredTypeId && <Badge>{vehicleType(stop.requiredTypeId).short}</Badge>}
          </div>
        )}
      </div>

      {/* Le due frecce sono a 24 px e non più a 20: con un dito arrivavano comunque a 44 grazie a
          `touch:`, ma con il mouse restavano sotto il minimo delle _Regole grafiche_. Si vedeva solo
          misurando oltre i 1024 px, dove `touch:` non vale — cioè proprio dove nessuno aveva
          guardato, perché la verifica dello Step 16 si fa a 375 e a 768.

          I controlli compaiono al passaggio del mouse, ma restano nell'ordine di tabulazione:
          senza `focus-within` si finirebbe dentro bottoni invisibili. Sotto `touch:` sono sempre
          visibili, perché il passaggio del mouse su un dito non avviene mai — e senza di loro il
          riordino delle tappe da telefono semplicemente non esisterebbe. */}
      <div className="flex flex-col gap-0.5 opacity-0 touch:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onMove(-1)
          }}
          disabled={isFirst}
          className="h-6 w-6 touch:min-h-11 touch:min-w-11 grid place-items-center rounded-lg text-subtle hover:text-fg hover:bg-surface-3 disabled:opacity-30 disabled:pointer-events-none"
          aria-label="Sposta su"
        >
          <ArrowUp size={12} />
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onMove(1)
          }}
          disabled={isLast}
          className="h-6 w-6 touch:min-h-11 touch:min-w-11 grid place-items-center rounded-lg text-subtle hover:text-fg hover:bg-surface-3 disabled:opacity-30 disabled:pointer-events-none"
          aria-label="Sposta giù"
        >
          <ArrowDown size={12} />
        </button>
      </div>

      <div className="flex flex-col gap-0.5 opacity-0 touch:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={(event) => {
            event.stopPropagation()
            onEdit()
          }}
          aria-label={`Modifica la tappa ${stop.label}`}
        >
          <Pencil size={14} />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={(event) => {
            event.stopPropagation()
            onRemove()
          }}
          aria-label={`Rimuovi la tappa ${stop.label}`}
          className="hover:text-danger"
        >
          <Trash2 size={14} />
        </Button>
      </div>
    </div>
  )
}
