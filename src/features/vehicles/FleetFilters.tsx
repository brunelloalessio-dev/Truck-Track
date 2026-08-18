import { Search } from 'lucide-react'
import { Input, Select } from '@/components/ui'
import { VEHICLE_STATUS_LABELS, VEHICLE_TYPES } from '@/entities/vehicleTypes'

export interface FleetFiltersProps {
  query: string
  onQuery: (value: string) => void
  typeId: string
  onTypeId: (value: string) => void
  status: string
  onStatus: (value: string) => void
}

export function FleetFilters({
  query,
  onQuery,
  typeId,
  onTypeId,
  status,
  onStatus,
}: FleetFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <div className="relative flex-1 min-w-56">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none"
        />
        <Input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Cerca per nome, targa, marca o autista"
          aria-label="Cerca nella flotta"
          className="pl-9"
        />
      </div>
      <Select
        value={typeId}
        onChange={(event) => onTypeId(event.target.value)}
        aria-label="Filtra per tipologia"
        className="w-44"
      >
        <option value="">Tutte le tipologie</option>
        {VEHICLE_TYPES.map((type) => (
          <option key={type.id} value={type.id}>
            {type.label}
          </option>
        ))}
      </Select>
      <Select
        value={status}
        onChange={(event) => onStatus(event.target.value)}
        aria-label="Filtra per stato"
        className="w-40"
      >
        <option value="">Tutti gli stati</option>
        {Object.entries(VEHICLE_STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
    </div>
  )
}
