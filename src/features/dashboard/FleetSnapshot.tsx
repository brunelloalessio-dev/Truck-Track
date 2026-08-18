import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui'
import { VehicleTypeIcon } from '@/components/VehicleTypeIcon'
import { VEHICLE_TYPES } from '@/entities/vehicleTypes'
import type { Vehicle } from '@/entities/types'

/** Composizione della flotta per tipologia: dice a colpo d'occhio di cosa si dispone. */
export function FleetSnapshot({ vehicles }: { vehicles: Vehicle[] }) {
  if (vehicles.length === 0) {
    return (
      <EmptyState title="Flotta vuota" description="Aggiungi mezzi per iniziare a pianificare." />
    )
  }

  const counts = VEHICLE_TYPES.map((type) => ({
    type,
    count: vehicles.filter((vehicle) => vehicle.typeId === type.id).length,
  })).filter((row) => row.count > 0)

  return (
    <div className="grid grid-cols-2 gap-2">
      {counts.map(({ type, count }) => (
        <Link
          key={type.id}
          to="/fleet"
          className="flex items-center gap-2.5 rounded-lg border border-border bg-surface-2 px-2.5 py-2 hover:border-border-strong transition-colors"
        >
          <VehicleTypeIcon typeId={type.id} size={22} className="text-primary shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] font-medium truncate">{type.short}</span>
            <span className="block text-[13px] text-subtle">{count} in flotta</span>
          </span>
        </Link>
      ))}
    </div>
  )
}
