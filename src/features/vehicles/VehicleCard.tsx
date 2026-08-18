import { Link } from 'react-router-dom'
import { AlertTriangle, Fuel, Package, User } from 'lucide-react'
import { Badge, Card } from '@/components/ui'
import { VehicleTypeIcon } from '@/components/VehicleTypeIcon'
import { VEHICLE_STATUS_LABELS, vehicleType } from '@/entities/vehicleTypes'
import { num, weight } from '@/lib/format'
import { worstExpiry } from './expiry'
import type { Vehicle } from '@/entities/types'

const STATUS_TONE = { active: 'success', maintenance: 'warn', inactive: 'neutral' } as const

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const type = vehicleType(vehicle.typeId)
  const expiry = worstExpiry(vehicle.revisionDue, vehicle.insuranceDue)

  return (
    <Link to={`/fleet/${vehicle.id}`} className="block group">
      <Card className="p-4 h-full transition-all duration-150 group-hover:border-border-strong group-hover:shadow-[var(--shadow-md)]">
        <div className="flex items-start gap-3">
          <div className="h-11 w-11 rounded-xl bg-primary-soft text-primary grid place-items-center shrink-0">
            <VehicleTypeIcon typeId={vehicle.typeId} size={24} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-[16px] font-semibold truncate">{vehicle.name}</h3>
              <Badge tone={STATUS_TONE[vehicle.status]}>
                {VEHICLE_STATUS_LABELS[vehicle.status]}
              </Badge>
            </div>
            <p className="text-[14px] text-muted truncate mt-0.5">
              {vehicle.brand} {vehicle.model}
            </p>
            <p className="text-[13px] font-mono text-subtle tracking-wider mt-1">
              {vehicle.plate || 'targa non inserita'}
            </p>
          </div>
        </div>

        <div className="mt-3.5 pt-3 border-t border-border grid grid-cols-3 gap-2 text-[13px]">
          <div>
            <span className="flex items-center gap-1 text-subtle">
              <Package size={11} /> Portata
            </span>
            <span className="block mt-0.5 text-fg font-medium tnum">
              {weight(vehicle.capacityKg)}
            </span>
          </div>
          <div>
            <span className="flex items-center gap-1 text-subtle">
              <Fuel size={11} /> Consumo
            </span>
            <span className="block mt-0.5 text-fg font-medium tnum">
              {num(vehicle.consumptionKmPerL, 1)} km/l
            </span>
          </div>
          <div className="min-w-0">
            <span className="flex items-center gap-1 text-subtle">
              <User size={11} /> Autista
            </span>
            <span className="block mt-0.5 text-fg font-medium truncate">
              {vehicle.driverName || '—'}
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <Badge>{type.short}</Badge>
          {expiry && expiry.level !== 'ok' && (
            <Badge tone={expiry.level === 'expired' ? 'danger' : 'warn'}>
              <AlertTriangle size={10} /> Scadenza {expiry.label}
            </Badge>
          )}
        </div>
      </Card>
    </Link>
  )
}
