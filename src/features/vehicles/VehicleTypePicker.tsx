import { VEHICLE_TYPES } from '@/entities/vehicleTypes'
import { cn } from '@/lib/cn'
import type { VehicleTypeId } from '@/entities/types'

export interface VehicleTypePickerProps {
  value: VehicleTypeId
  onChange: (typeId: VehicleTypeId) => void
}

/** Scelta visuale della tipologia: l'icona comunica più in fretta di un menu a tendina. */
export function VehicleTypePicker({ value, onChange }: VehicleTypePickerProps) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {VEHICLE_TYPES.map((type) => {
        const selected = type.id === value
        return (
          <button
            key={type.id}
            type="button"
            onClick={() => onChange(type.id)}
            aria-pressed={selected}
            className={cn(
              'flex flex-col items-center gap-1.5 rounded-xl border p-2.5 transition-colors',
              selected
                ? 'border-primary bg-primary-soft text-primary'
                : 'border-border bg-surface-2 text-muted hover:border-border-strong hover:text-fg',
            )}
          >
            <type.Icon size={26} />
            <span className="text-[12px] font-medium leading-tight text-center">{type.short}</span>
          </button>
        )
      })}
    </div>
  )
}
