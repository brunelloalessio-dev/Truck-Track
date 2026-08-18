import { Link } from 'react-router-dom'
import { ArrowLeft, Copy, Pencil, Trash2 } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { VehicleTypeIcon } from '@/components/VehicleTypeIcon'
import { VEHICLE_STATUS_LABELS, vehicleType } from '@/entities/vehicleTypes'
import type { Vehicle } from '@/entities/types'

const STATUS_TONE = { active: 'success', maintenance: 'warn', inactive: 'neutral' } as const

export interface VehicleDetailHeaderProps {
  vehicle: Vehicle
  onEdit: () => void
  onDuplicate: () => void
  onDelete: () => void
}

export function VehicleDetailHeader({
  vehicle,
  onEdit,
  onDuplicate,
  onDelete,
}: VehicleDetailHeaderProps) {
  const type = vehicleType(vehicle.typeId)

  return (
    <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
      <div className="flex items-start gap-3.5 min-w-0">
        <Link to="/fleet" className="mt-1">
          <Button variant="ghost" size="icon-sm" aria-label="Torna alla flotta">
            <ArrowLeft size={16} />
          </Button>
        </Link>
        <div className="h-14 w-14 rounded-2xl bg-primary-soft text-primary grid place-items-center shrink-0">
          <VehicleTypeIcon typeId={vehicle.typeId} size={30} />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[24px] font-semibold tracking-tight leading-tight">
              {vehicle.name}
            </h1>
            <Badge tone={STATUS_TONE[vehicle.status]}>
              {VEHICLE_STATUS_LABELS[vehicle.status]}
            </Badge>
            <Badge>{type.short}</Badge>
          </div>
          <p className="text-[15px] text-muted mt-1">
            {[vehicle.brand, vehicle.model, vehicle.year].filter(Boolean).join(' · ')}
            {vehicle.plate && (
              <span className="font-mono tracking-wider ml-2">{vehicle.plate}</span>
            )}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button onClick={onDuplicate}>
          <Copy size={15} /> Duplica
        </Button>
        <Button variant="danger" size="icon" onClick={onDelete} aria-label="Elimina mezzo">
          <Trash2 size={15} />
        </Button>
        <Button variant="primary" onClick={onEdit}>
          <Pencil size={15} /> Modifica
        </Button>
      </div>
    </div>
  )
}
