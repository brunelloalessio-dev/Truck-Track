import { Link } from 'react-router-dom'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { Button, Input, Select } from '@/components/ui'
import { TRIP_STATUS_LABELS, vehicleType } from '@/entities/vehicleTypes'
import { tripRepo } from '@/db/repositories'
import type { Trip, TripStatus, Vehicle } from '@/entities/types'

export interface TripPlannerHeaderProps {
  trip: Trip
  vehicles: Vehicle[]
  selectedVehicleId?: string
  onVehicleChange: (vehicleId: string) => void
  onDelete: () => void
}

export function TripPlannerHeader({
  trip,
  vehicles,
  selectedVehicleId,
  onVehicleChange,
  onDelete,
}: TripPlannerHeaderProps) {
  return (
    <div className="h-14 shrink-0 border-b border-border bg-surface flex items-center gap-3 px-3">
      <Link to="/trips">
        <Button variant="ghost" size="icon-sm" aria-label="Torna ai viaggi">
          <ArrowLeft size={16} />
        </Button>
      </Link>

      <Input
        value={trip.name}
        onChange={(event) => void tripRepo.update(trip.id, { name: event.target.value })}
        className="w-64 h-9 bg-transparent border-transparent hover:border-border font-medium"
        aria-label="Nome del viaggio"
      />

      <Input
        type="date"
        value={trip.date.slice(0, 10)}
        onChange={(event) => void tripRepo.update(trip.id, { date: new Date(event.target.value).toISOString() })}
        className="w-40 h-9"
        aria-label="Data del viaggio"
      />

      <Select
        value={trip.status}
        onChange={(event) => void tripRepo.update(trip.id, { status: event.target.value as TripStatus })}
        className="w-36 h-9"
        aria-label="Stato del viaggio"
      >
        {Object.entries(TRIP_STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </Select>

      <Select
        value={selectedVehicleId ?? ''}
        onChange={(event) => onVehicleChange(event.target.value)}
        className="w-56 h-9"
        aria-label="Mezzo assegnato"
      >
        <option value="">Nessun mezzo assegnato</option>
        {vehicles.map((vehicle) => (
          <option key={vehicle.id} value={vehicle.id}>
            {vehicle.name} — {vehicleType(vehicle.typeId).short}
          </option>
        ))}
      </Select>

      <div className="flex-1" />

      <Button variant="danger" size="icon-sm" onClick={onDelete} aria-label="Elimina viaggio">
        <Trash2 size={15} />
      </Button>
    </div>
  )
}
