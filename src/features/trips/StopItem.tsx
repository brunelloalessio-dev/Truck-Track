import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import { num } from '@/lib/format'
import type { Stop } from '@/entities/types'

export interface StopItemProps {
  stop: Stop
  index: number
  selected: boolean
  isFirst: boolean
  isLast: boolean
  onSelect: () => void
  onMove: (direction: -1 | 1) => void
  onRemove: () => void
}

export function StopItem({
  stop,
  index,
  selected,
  isFirst,
  isLast,
  onSelect,
  onMove,
  onRemove,
}: StopItemProps) {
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
        <p className="text-[13px] text-muted mt-1 tnum">
          {num(stop.demandKg)} kg · {num(stop.demandM3, 1)} m³ · {stop.serviceMinutes} min di sosta
        </p>
      </div>

      {/* I controlli compaiono al passaggio del mouse, ma restano nell'ordine di tabulazione:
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
          className="h-5 w-5 touch:min-h-11 touch:min-w-11 grid place-items-center rounded text-subtle hover:text-fg hover:bg-surface-3 disabled:opacity-30 disabled:pointer-events-none"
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
          className="h-5 w-5 touch:min-h-11 touch:min-w-11 grid place-items-center rounded text-subtle hover:text-fg hover:bg-surface-3 disabled:opacity-30 disabled:pointer-events-none"
          aria-label="Sposta giù"
        >
          <ArrowDown size={12} />
        </button>
      </div>

      <Button
        variant="ghost"
        size="icon-sm"
        onClick={(event) => {
          event.stopPropagation()
          onRemove()
        }}
        aria-label="Rimuovi tappa"
        className="opacity-0 touch:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity hover:text-danger"
      >
        <Trash2 size={14} />
      </Button>
    </div>
  )
}
