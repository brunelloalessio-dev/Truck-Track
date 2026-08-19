import { useMemo, useState } from 'react'
import { MapPin, Search } from 'lucide-react'
import { Card, EmptyState, Input, PageHeader, Select, Switch } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useActiveCompanyId, useOrsApiKey, usePlaces } from '@/app/data'
import { apiKeyForRequests } from '@/services/apiKey'
import { placeRepo } from '@/db/repositories'
import { reportFailure } from '@/app/errors'
import { StopSearchBox } from '@/features/trips/StopSearchBox'
import { PlaceRow } from './PlaceRow'
import { PlaceFormDialog } from './PlaceFormDialog'
import { PLACE_CATEGORIES } from './placeCategories'
import type { Place } from '@/entities/types'

export function PlacesPage() {
  const companyId = useActiveCompanyId()
  const [showArchived, setShowArchived] = useState(false)
  const places = usePlaces(companyId, { includeArchived: showArchived })
  const apiKey = useOrsApiKey()
  const [query, setQuery] = useState('')
  // Stringa vuota = «tutte le categorie»: non è uno dei quattro valori fissi, quindi non serve
  // un'opzione dedicata nell'elenco che il form condivide con questo filtro.
  const [categoryFilter, setCategoryFilter] = useState('')
  const [editing, setEditing] = useState<Place | null>(null)
  const [open, setOpen] = useState(false)

  const openEdit = (place: Place) => {
    setEditing(place)
    setOpen(true)
  }

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return places.filter((place) => {
      const matchesQuery =
        !needle ||
        place.label.toLowerCase().includes(needle) ||
        place.address.toLowerCase().includes(needle)
      const matchesCategory = !categoryFilter || place.category === categoryFilter
      return matchesQuery && matchesCategory
    })
  }, [places, query, categoryFilter])

  const add = async (item: { label: string; address: string; lng: number; lat: number }) => {
    if (!companyId) return
    await placeRepo.create({
      companyId,
      label: item.label,
      address: item.address,
      lng: item.lng,
      lat: item.lat,
      category: 'Cliente',
      defaultServiceMinutes: 20,
    })
  }

  return (
    <PageContainer>
      <PageHeader
        title="Rubrica luoghi"
        subtitle={`${places.length} luoghi salvati · riutilizzabili in qualsiasi viaggio`}
      />

      {/* Il modo più rapido di aggiungere un luogo resta la ricerca indirizzo: crea subito, con
          categoria e tempo di servizio predefiniti. Chi vuole altro — contatto, note, una
          categoria diversa — lo corregge dopo con «Modifica», riga per riga. */}
      <div className="mb-4">
        <StopSearchBox
          apiKey={apiKeyForRequests(apiKey)}
          places={[]}
          onPick={(item) =>
            void add(item).catch(
              reportFailure('Non è stato possibile salvare il luogo in rubrica.'),
            )
          }
        />
      </div>

      <div className="grid gap-3 tablet:grid-cols-2 mb-4">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none"
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filtra la rubrica"
            className="pl-9"
          />
        </div>
        <Select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          aria-label="Filtra per categoria"
        >
          <option value="">Tutte le categorie</option>
          {PLACE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </Select>
      </div>

      {/* I luoghi archiviati non spariscono, si nascondono: continuano a spiegare le tappe dei
          viaggi passati, e da qui si ritrovano — D26. */}
      <div className="mb-4">
        <Switch checked={showArchived} onChange={setShowArchived} label="Mostra archiviati" />
      </div>

      {filtered.length === 0 ? (
        <div className="flex-1 grid place-items-center">
          <EmptyState
            icon={<MapPin size={20} />}
            title={places.length === 0 ? 'Rubrica vuota' : 'Nessun luogo corrisponde'}
            description="Cerca un indirizzo nel campo qui sopra per aggiungerlo alla rubrica."
          />
        </div>
      ) : (
        <Card className="flex-1 overflow-hidden">
          {filtered.map((place) => (
            <PlaceRow key={place.id} place={place} onEdit={() => openEdit(place)} />
          ))}
        </Card>
      )}

      {companyId && (
        <PlaceFormDialog
          open={open}
          onClose={() => setOpen(false)}
          companyId={companyId}
          place={editing}
        />
      )}
    </PageContainer>
  )
}
