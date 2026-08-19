import { AssignmentVehicleOption } from './AssignmentVehicleOption'
import type { Vehicle } from '@/entities/types'

export interface AssignmentVehiclePickerProps {
  vehicles: Vehicle[]
  includedIds: string[]
  costPerKmOf: (vehicle: Vehicle) => number
  onToggle: (vehicleId: string) => void
}

/**
 * Quali mezzi partecipano alla ripartizione.
 *
 * **Si parte da quelli che il viaggio ha già**, non da tutta la flotta: includere per impostazione
 * predefinita ogni mezzo dell'azienda vorrebbe dire proporre giri a chi è in officina o a chi
 * qualcun altro sta già usando in un altro viaggio dello stesso giorno — cose che questa schermata
 * non sa, e che chi la usa sa.
 */
export function AssignmentVehiclePicker({
  vehicles,
  includedIds,
  costPerKmOf,
  onToggle,
}: AssignmentVehiclePickerProps) {
  return (
    <section>
      <div className="flex items-baseline justify-between gap-2 mb-2">
        <h3 className="text-[15px] font-semibold">Mezzi inclusi</h3>
        <span className="text-[13px] text-subtle tnum">
          {includedIds.length} di {vehicles.length}
        </span>
      </div>

      <div className="grid grid-cols-1 tablet:grid-cols-2 gap-2">
        {vehicles.map((vehicle) => (
          <AssignmentVehicleOption
            key={vehicle.id}
            vehicle={vehicle}
            included={includedIds.includes(vehicle.id)}
            costPerKm={costPerKmOf(vehicle)}
            onToggle={() => onToggle(vehicle.id)}
          />
        ))}
      </div>

      {vehicles.length === 0 && (
        <p className="text-[15px] text-muted">
          Questa azienda non ha mezzi in flotta: la ripartizione non ha fra chi scegliere.
        </p>
      )}
    </section>
  )
}
