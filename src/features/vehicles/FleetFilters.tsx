import { Search } from 'lucide-react'
import { Input, Select, Switch } from '@/components/ui'
import { VEHICLE_STATUS_LABELS, VEHICLE_TYPES } from '@/entities/vehicleTypes'

export interface FleetFiltersProps {
  query: string
  onQuery: (value: string) => void
  typeId: string
  onTypeId: (value: string) => void
  status: string
  onStatus: (value: string) => void
  showArchived: boolean
  onShowArchived: (value: boolean) => void
}

export function FleetFilters({
  query,
  onQuery,
  typeId,
  onTypeId,
  status,
  onStatus,
  showArchived,
  onShowArchived,
}: FleetFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      {/* Sotto la soglia la ricerca prende una riga tutta sua e i due filtri si dividono la
          successiva: affiancati sarebbero tre controlli da un centinaio di pixel l'uno.

          Il pavimento `min-w-[150px]` sui due menu non è una rifinitura, ed è ciò che rendeva falsa
          la frase qui sopra: `flex-1` vale `flex-basis: 0`, quindi nel conto che decide dove andare
          a capo i due menu **valevano zero** e l'interruttore restava sulla loro riga. Misurato a
          375 px: 74 px per menu, e tutti e due leggevano «Tutt» — cioè non si sapeva più né quale
          filtro fosse né come fosse impostato.

          I due pavimenti sono **diversi** perché lo sono le etichette: «Tutte le tipologie» chiede
          121 px di testo e «Tutti gli stati» 101, e un `<select>` ne spende altri 46 fra i propri
          margini e la freccia. Con lo stesso pavimento per entrambi si dividevano la riga a metà e
          alla prima mancavano quattro pixel — l'ultima lettera. */}
      <div className="relative basis-full tablet:basis-auto tablet:flex-1 tablet:min-w-56">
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
        className="flex-1 min-w-[170px] tablet:flex-none tablet:w-44"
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
        className="flex-1 min-w-[150px] tablet:flex-none tablet:w-40"
      >
        <option value="">Tutti gli stati</option>
        {Object.entries(VEHICLE_STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      {/* Archiviato non è uno stato del mezzo ma della sua appartenenza alla flotta, e per questo
          è un interruttore invece di una voce dentro «Tutti gli stati»: un mezzo venduto può
          benissimo essere stato «in servizio» il giorno in cui è uscito. */}
      <Switch checked={showArchived} onChange={onShowArchived} label="Mostra archiviati" />
    </div>
  )
}
