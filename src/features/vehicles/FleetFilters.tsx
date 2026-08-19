import { Search } from 'lucide-react'
import { Input, Select, Switch } from '@/components/ui'
import { POWERTRAIN_LABELS, VEHICLE_STATUS_LABELS, VEHICLE_TYPES } from '@/entities/vehicleTypes'

export interface FleetFiltersProps {
  query: string
  onQuery: (value: string) => void
  typeId: string
  onTypeId: (value: string) => void
  status: string
  onStatus: (value: string) => void
  powertrain: string
  onPowertrain: (value: string) => void
  showArchived: boolean
  onShowArchived: (value: boolean) => void
  onlyAvailable: boolean
  onOnlyAvailable: (value: boolean) => void
}

export function FleetFilters({
  query,
  onQuery,
  typeId,
  onTypeId,
  status,
  onStatus,
  powertrain,
  onPowertrain,
  showArchived,
  onShowArchived,
  onlyAvailable,
  onOnlyAvailable,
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
      <Select
        value={powertrain}
        onChange={(event) => onPowertrain(event.target.value)}
        aria-label="Filtra per motorizzazione"
        // «Tutte le motorizzazioni» misura 164 px di testo più 44 px fra margini e freccia: sotto
        // 208 px il `<select>` nativo la taglia senza puntini, non essendo un `truncate` — a
        // `tablet:w-48` (192 px) mancavano 16 px, misurati.
        className="flex-1 min-w-[190px] tablet:flex-none tablet:w-56"
      >
        <option value="">Tutte le motorizzazioni</option>
        {Object.entries(POWERTRAIN_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      {/* I due interruttori vanno a capo insieme e non si stringono: nessuno dei due porta un
          `flex-1` o un pavimento, quindi restano alla propria larghezza di contenuto invece di
          farsi schiacciare dentro la riga dei menu — lo stesso principio di `shrink-0` che
          CLAUDE.md chiede per un controllo a `min-width` esplicito, applicato qui a un controllo
          che si stringerebbe da solo senza. */}
      <div className="flex flex-wrap items-center gap-3 shrink-0">
        {/* Archiviato non è uno stato del mezzo ma della sua appartenenza alla flotta, e per
            questo è un interruttore invece di una voce dentro «Tutti gli stati»: un mezzo venduto
            può benissimo essere stato «in servizio» il giorno in cui è uscito. */}
        <Switch checked={showArchived} onChange={onShowArchived} label="Mostra archiviati" />
        {/* Disponibile = in servizio e non impegnato oggi da un viaggio in corso: vedi
            `busyVehicleIds` in `FleetPage.tsx`. È un booleano, non una terza voce di uno stato:
            resta un interruttore come «Mostra archiviati», non un `<Select>`. */}
        <Switch checked={onlyAvailable} onChange={onOnlyAvailable} label="Solo disponibili" />
      </div>
    </div>
  )
}
