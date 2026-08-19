import { RotateCcw } from 'lucide-react'
import { Button, Input } from '@/components/ui'
import { VehicleTypeIcon } from '@/components/VehicleTypeIcon'
import type { Vehicle } from '@/entities/types'
import type { ReportFiltersValue } from './useReportFilters'

export interface ReportFiltersProps {
  filters: ReportFiltersValue
  onChange: (patch: Partial<ReportFiltersValue>) => void
  onToggleVehicle: (vehicleId: string) => void
  onReset: () => void
  active: boolean
  vehicles: Vehicle[]
}

/**
 * I filtri globali del cruscotto report: intervallo di date e mezzi selezionati.
 *
 * **Niente selettore di azienda** — vedi `useReportFilters.ts` e
 * [D38](../../../docs/work-plan/00-decisioni-tecniche.md): senza il contrassegno di specie di
 * [D23], che nasce nel blocco 9, non c'è un secondo titolare da poter scegliere.
 *
 * **I mezzi si scelgono a pastiglie, non con un `<select multiple>`**: nel progetto non esiste
 * ancora un componente di selezione multipla, e un `<select multiple>` nativo si usa male al tocco.
 * Un mezzo selezionato prende il contrasto massimo (`--primary`) — lo stesso linguaggio già usato
 * per uno stato attivo altrove nell'interfaccia, non un colore inventato per l'occasione.
 */
export function ReportFilters({
  filters,
  onChange,
  onToggleVehicle,
  onReset,
  active,
  vehicles,
}: ReportFiltersProps) {
  return (
    <div className="space-y-3 mb-4">
      <div className="flex flex-wrap items-end gap-3">
        {/* Coppia di date: stessa eccezione dichiarata di `MaintenanceFilters`, due campi brevi che
            si leggono confrontandoli. */}
        <div className="grid grid-cols-2 gap-2 basis-full tablet:basis-auto tablet:w-64">
          <Input
            type="date"
            value={filters.from}
            onChange={(event) => onChange({ from: event.target.value })}
            aria-label="Dal"
          />
          <Input
            type="date"
            value={filters.to}
            onChange={(event) => onChange({ to: event.target.value })}
            aria-label="Al"
          />
        </div>

        {active && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw size={14} /> Azzera i filtri
          </Button>
        )}
      </div>

      {vehicles.length > 0 && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtra per mezzo">
          {vehicles.map((vehicle) => {
            const selected = filters.vehicleIds.includes(vehicle.id)
            return (
              <Button
                key={vehicle.id}
                type="button"
                variant={selected ? 'primary' : 'outline'}
                size="sm"
                aria-pressed={selected}
                onClick={() => onToggleVehicle(vehicle.id)}
              >
                <VehicleTypeIcon typeId={vehicle.typeId} size={14} />
                {vehicle.name}
              </Button>
            )
          })}
        </div>
      )}
    </div>
  )
}
