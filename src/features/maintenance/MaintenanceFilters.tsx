import { RotateCcw, Search } from 'lucide-react'
import { Button, Input, Select } from '@/components/ui'
import { MAINTENANCE_SUBJECT_LABELS, MAINTENANCE_TYPES } from '@/entities/maintenanceTypes'
import type { Driver, MaintenanceSubjectKind, MaintenanceTypeId } from '@/entities/maintenance'
import type { Vehicle } from '@/entities/types'
import type {
  MaintenanceFilters as Filters,
  MaintenanceStatusFilter,
} from './useMaintenanceFilters'

export interface MaintenanceFiltersProps {
  filters: Filters
  onChange: (patch: Partial<Filters>) => void
  onReset: () => void
  active: boolean
  vehicles: Vehicle[]
  drivers: Driver[]
}

const STATUS_LABELS: Record<MaintenanceStatusFilter, string> = {
  // «Tutte quelle aperte» e non «Tutti gli stati»: il valore predefinito lascia fuori le scadenze
  // una-volta-sola già chiuse, e l'etichetta deve dirlo invece di prometterne di più.
  all: 'Tutte le aperte',
  due: 'In scadenza',
  expired: 'Scadute',
  done: 'Chiuse',
  any: 'Tutte, chiuse comprese',
}

/**
 * Ricerca e filtri.
 *
 * **Il filtro per specie di intestatario è quello che il criterio nuovo rende più utile di tutti**:
 * «che cosa scade fra le persone» è una domanda che si pone da sola, e nessun altro filtro sa
 * esprimerla — per tipo servirebbe selezionarne quattro, per intestatario uno alla volta.
 */
export function MaintenanceFilters({
  filters,
  onChange,
  onReset,
  active,
  vehicles,
  drivers,
}: MaintenanceFiltersProps) {
  const subjects =
    filters.subjectKind === 'vehicle' ? vehicles : filters.subjectKind === 'driver' ? drivers : []

  const filteredKind = filters.subjectKind
  const types =
    filteredKind === 'all'
      ? MAINTENANCE_TYPES
      : MAINTENANCE_TYPES.filter((type) => type.subjects.includes(filteredKind))

  return (
    <div className="space-y-3 mb-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none"
          />
          <Input
            value={filters.query}
            onChange={(event) => onChange({ query: event.target.value })}
            placeholder="Cerca per descrizione, fornitore, tipo o nome della persona"
            className="pl-9"
            aria-label="Cerca nel registro"
          />
        </div>
        {active && (
          <Button variant="ghost" onClick={onReset}>
            <RotateCcw size={15} /> Azzera i filtri
          </Button>
        )}
      </div>

      {/* Quattro menu brevi: a schermo stretto vanno a capo da soli invece di stringersi fino a
          diventare illeggibili. */}
      <div className="grid grid-cols-2 tablet:grid-cols-4 gap-2">
        <Select
          value={filters.subjectKind}
          onChange={(event) =>
            onChange({
              subjectKind: event.target.value as MaintenanceSubjectKind | 'all',
              // Cambiando specie anche il tipo può non valere più: si azzera invece di lasciare un
              // filtro che non troverà mai niente.
              typeId: 'all',
            })
          }
          aria-label="Specie di intestatario"
        >
          <option value="all">Tutti gli intestatari</option>
          {(Object.keys(MAINTENANCE_SUBJECT_LABELS) as MaintenanceSubjectKind[]).map((value) => (
            <option key={value} value={value}>
              {MAINTENANCE_SUBJECT_LABELS[value]}
            </option>
          ))}
        </Select>

        <Select
          value={filters.subjectId}
          onChange={(event) => onChange({ subjectId: event.target.value })}
          disabled={subjects.length === 0}
          aria-label="Intestatario"
        >
          <option value="all">
            {filters.subjectKind === 'vehicle'
              ? 'Tutti i mezzi'
              : filters.subjectKind === 'driver'
                ? 'Tutte le persone'
                : 'Chiunque'}
          </option>
          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.name}
            </option>
          ))}
        </Select>

        <Select
          value={filters.typeId}
          onChange={(event) =>
            onChange({ typeId: event.target.value as MaintenanceTypeId | 'all' })
          }
          aria-label="Tipo di voce"
        >
          <option value="all">Tutti i tipi</option>
          {types.map((type) => (
            <option key={type.id} value={type.id}>
              {type.label}
            </option>
          ))}
        </Select>

        <Select
          value={filters.status}
          onChange={(event) => onChange({ status: event.target.value as MaintenanceStatusFilter })}
          aria-label="Stato"
        >
          {(Object.keys(STATUS_LABELS) as MaintenanceStatusFilter[]).map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-2">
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
    </div>
  )
}
