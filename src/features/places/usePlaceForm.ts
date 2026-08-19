import { useEffect } from 'react'
import { useForm, type UseFormReturn } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { placeDraftSchema, type PlaceDraft } from './placeFormSchema'
import { sanitizeCategory } from './placeCategories'
import type { Place } from '@/entities/types'

/**
 * Centro Italia: stesso punto di partenza di `useDepotForm`, e per lo stesso motivo — sparisce
 * alla prima ricerca, clic o trascinamento, ed è `address`, rimasto vuoto, a bloccare il
 * salvataggio finché l'utente non ha scelto un punto vero.
 */
const DEFAULT_LOCATION = { lng: 12.4, lat: 43.0 }

function emptyDraft(): PlaceDraft {
  return {
    label: '',
    address: '',
    lng: DEFAULT_LOCATION.lng,
    lat: DEFAULT_LOCATION.lat,
    category: 'Cliente',
    contact: '',
    defaultServiceMinutes: 20,
    notes: '',
  }
}

/**
 * Stato del form luogo, sul modello di `useVehicleForm`/`useDepotForm`: una funzione sola per
 * creazione e modifica, distinte dal fatto che `initial` sia o no valorizzato.
 */
export function usePlaceForm(
  initial?: Place | null,
  open = true,
): UseFormReturn<PlaceDraft, unknown, PlaceDraft> {
  const form = useForm<PlaceDraft, unknown, PlaceDraft>({
    resolver: zodResolver(placeDraftSchema),
    defaultValues: initial ? toDraft(initial) : emptyDraft(),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  })

  // Il dialogo resta montato da chiuso: senza questo reset, riaprendolo sullo stesso luogo
  // mostrerebbe le modifiche appena annullate — stesso motivo di `useVehicleForm`/`useDepotForm`.
  useEffect(() => {
    if (!open) return
    form.reset(initial ? toDraft(initial) : emptyDraft())
  }, [initial, open, form])

  return form
}

function toDraft(place: Place): PlaceDraft {
  const {
    id: _id,
    companyId: _companyId,
    createdAt: _createdAt,
    archivedAt: _archivedAt,
    ...rest
  } = place
  return {
    ...rest,
    category: sanitizeCategory(place.category),
    contact: place.contact ?? '',
    notes: place.notes ?? '',
  }
}
