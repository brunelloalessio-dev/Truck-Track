import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'
import { euro, num, weight } from '@/lib/format'
import { vehicleType } from '@/entities/vehicleTypes'
import type { Vehicle } from '@/entities/types'

export interface AssignmentVehicleOptionProps {
  vehicle: Vehicle
  included: boolean
  /** Costo indicativo al chilometro, già calcolato da chi tiene la bozza. */
  costPerKm: number
  onToggle: () => void
}

/**
 * Un mezzo fra quelli che possono partecipare alla ripartizione.
 *
 * **Le capacità si vedono qui e non altrove**, ed è il punto della schermata: chi include un mezzo
 * sta decidendo quanto spazio mette a disposizione, e deciderlo alla cieca renderebbe incomprensibile
 * il «non ci sta» che arriva dopo. I posti a pavimento compaiono **solo se il mezzo li dichiara** —
 * un «0 bancali» direbbe una cosa falsa, cioè che il mezzo non ne porta
 * ([D24](../../../docs/work-plan/00-decisioni-tecniche.md)).
 */
export function AssignmentVehicleOption({
  vehicle,
  included,
  costPerKm,
  onToggle,
}: AssignmentVehicleOptionProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={included}
      onClick={onToggle}
      className={cn(
        'w-full flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors',
        included
          ? 'border-primary bg-primary-soft'
          : 'border-border bg-surface hover:border-border-strong',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'h-5 w-5 shrink-0 rounded-md border grid place-items-center',
          included ? 'bg-primary border-primary text-primary-fg' : 'border-border-strong',
        )}
      >
        {included && <Check size={13} />}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium truncate">{vehicle.name}</span>
        <span className="block text-[13px] text-subtle tnum truncate">
          {vehicleType(vehicle.typeId).short} · {weight(vehicle.capacityKg)} ·{' '}
          {num(vehicle.capacityM3, 1)} m³
          {vehicle.capacityPallets !== undefined && ` · ${num(vehicle.capacityPallets)} bancali`}
        </span>
      </span>

      <span className="text-[13px] text-muted tnum shrink-0">{euro(costPerKm)}/km</span>
    </button>
  )
}
