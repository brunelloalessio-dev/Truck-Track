import { useEffect } from 'react'
import { useForm, type UseFormReturn } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { depotSchema } from '@/entities/schemas'
import type { Depot } from '@/entities/types'

/**
 * Centro Italia: da dove parte la mappa quando non c'è ancora una sede da mostrare. Non è un dato
 * scelto — sparisce alla prima ricerca, clic o trascinamento — ed è `address`, rimasto vuoto, a
 * bloccare il salvataggio finché l'utente non ha scelto un punto vero.
 */
const DEFAULT_LOCATION = { lng: 12.4, lat: 43.0 }

/**
 * Schema del form sede: parte da quello di dominio, come `vehicleDraftSchema`.
 *
 * `companyId` esce perché lo assegna `DepotFormDialog`, non chi compila; `archivedAt` perché
 * l'archiviazione è il gesto dell'elenco, non un campo — stessa ragione di `Vehicle`.
 */
export const depotDraftSchema = depotSchema
  .omit({ id: true, companyId: true, archivedAt: true })
  .extend({
    name: z.string().min(1, 'Il nome è obbligatorio'),
    // Non si scrive a mano: arriva dal `LocationPicker`. Vuoto vuol dire che nessun punto è
    // stato ancora scelto, ed è il messaggio che lo dice.
    address: z
      .string()
      .min(1, 'Scegli una posizione: cercala, clicca sulla mappa o trascina il segnaposto'),
  })

export type DepotDraft = z.infer<typeof depotDraftSchema>

function emptyDraft(): DepotDraft {
  return {
    name: '',
    address: '',
    lng: DEFAULT_LOCATION.lng,
    lat: DEFAULT_LOCATION.lat,
    isDefault: false,
  }
}

/** Stato del form sede: stessa forma di `useVehicleForm`, su un dominio molto più piccolo. */
export function useDepotForm(
  initial?: Depot | null,
  open = true,
): UseFormReturn<DepotDraft, unknown, DepotDraft> {
  const form = useForm<DepotDraft, unknown, DepotDraft>({
    resolver: zodResolver(depotDraftSchema),
    defaultValues: initial ? toDraft(initial) : emptyDraft(),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  })

  // Il dialogo resta montato da chiuso: senza questo reset, riaprendolo sulla stessa sede
  // mostrerebbe le modifiche appena annullate — stesso motivo di `useVehicleForm`.
  useEffect(() => {
    if (!open) return
    form.reset(initial ? toDraft(initial) : emptyDraft())
  }, [initial, open, form])

  return form
}

function toDraft(depot: Depot): DepotDraft {
  const { id: _id, companyId: _companyId, archivedAt: _archivedAt, ...rest } = depot
  return rest
}
