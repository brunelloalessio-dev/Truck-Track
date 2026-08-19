import { Link } from 'react-router-dom'
import { ChevronRight, Truck } from 'lucide-react'
import { Badge, Card, EmptyState } from '@/components/ui'
import { VehicleTypeIcon } from '@/components/VehicleTypeIcon'
import { VEHICLE_STATUS_LABELS } from '@/entities/vehicleTypes'
import type { Vehicle } from '@/entities/types'

const STATUS_TONE = { active: 'success', maintenance: 'warn', inactive: 'neutral' } as const

/** I mezzi che questa persona guida. È il collegamento che rende la rubrica utile invece che vera. */
export function DriverVehicleList({ vehicles }: { vehicles: Vehicle[] }) {
  if (vehicles.length === 0) {
    return (
      <EmptyState
        icon={<Truck size={18} />}
        title="Nessun mezzo assegnato"
        description="L’autista si assegna dalla scheda del mezzo, nella sezione Identità."
      />
    )
  }

  return (
    <Card className="overflow-hidden">
      {vehicles.map((vehicle) => (
        <Link
          key={vehicle.id}
          to={`/fleet/${vehicle.id}`}
          className="group flex items-center gap-3 px-4 py-2.5 border-b border-border last:border-0 hover:bg-surface-2 transition-colors touch:min-h-11"
        >
          <VehicleTypeIcon typeId={vehicle.typeId} size={18} />
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-medium truncate">{vehicle.name}</p>
            <p className="text-[13px] font-mono text-subtle tracking-wider truncate">
              {vehicle.plate || 'targa non inserita'}
            </p>
          </div>
          <Badge tone={STATUS_TONE[vehicle.status]}>{VEHICLE_STATUS_LABELS[vehicle.status]}</Badge>
          <ChevronRight size={14} className="text-subtle group-hover:text-fg transition-colors" />
        </Link>
      ))}
    </Card>
  )
}
