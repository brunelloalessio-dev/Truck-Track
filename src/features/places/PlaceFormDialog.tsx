import { toast } from 'sonner'
import { Button, Dialog, Field, FieldGroup, Input, Select, Textarea } from '@/components/ui'
import { LocationPicker } from '@/components/LocationPicker'
import { RegionSelect } from '@/components/RegionSelect'
import { canonicalRegion } from '@/entities/carrierRegions'
import { placeRepo } from '@/db/repositories'
import { showError } from '@/app/errors'
import { useOrsApiKey, usePlaces, useSettings } from '@/app/data'
import { apiKeyForRequests } from '@/services/apiKey'
import { usePlaceForm } from './usePlaceForm'
import { PLACE_CATEGORIES } from './placeCategories'
import type { Place } from '@/entities/types'

export interface PlaceFormDialogProps {
  open: boolean
  onClose: () => void
  companyId: string
  place?: Place | null
}

/**
 * Dialogo di creazione e modifica di un luogo, sul modello di `DepotFormDialog`: una funzione
 * sola per le due modalità, distinte da `place`.
 *
 * **Prima di questo dialogo un luogo non si poteva più modificare dopo la creazione**: nasceva
 * dalla ricerca indirizzo in cima a `PlacesPage`, che fissa `category: 'Cliente'` e
 * `defaultServiceMinutes: 20` e non chiede contatto né note. Quella ricerca resta com'è — è il
 * modo più rapido di aggiungere un luogo mentre si pianifica — e questo dialogo è il modo di
 * correggere o arricchire un luogo dopo, dalla rubrica.
 */
export function PlaceFormDialog({ open, onClose, companyId, place }: PlaceFormDialogProps) {
  const form = usePlaceForm(place, open)
  const { register, watch, setValue, formState, handleSubmit } = form
  const { errors } = formState

  const settings = useSettings()
  const apiKey = apiKeyForRequests(useOrsApiKey())
  // Non archiviati: `StopSearchBox`, dentro `LocationPicker`, propone luoghi già in rubrica come
  // scorciatoia — un luogo fuori rubrica non ha senso riproporlo qui.
  const places = usePlaces(companyId)

  const save = handleSubmit(async (draft) => {
    try {
      // Vuoto = regione non nota: `undefined` esplicito, perché `update` cancella solo così.
      const region = canonicalRegion(draft.region)
      if (place) await placeRepo.update(place.id, { ...draft, region })
      else await placeRepo.create({ ...draft, region, companyId })
      toast.success(
        place ? `"${draft.label}" aggiornato.` : `"${draft.label}" aggiunto alla rubrica.`,
      )
      onClose()
    } catch (error) {
      showError(error, 'Non è stato possibile salvare il luogo.')
    }
  })

  return (
    <Dialog
      open={open}
      onClose={onClose}
      wide
      title={place ? `Modifica ${place.label}` : 'Nuovo luogo'}
      description="La posizione alimenta il calcolo dei percorsi che citano questo luogo come tappa."
      footer={
        <>
          <Button onClick={onClose}>Annulla</Button>
          <Button variant="primary" onClick={() => void save()} disabled={formState.isSubmitting}>
            {place ? 'Salva modifiche' : 'Crea luogo'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
          <Field label="Nome" error={errors.label?.message}>
            <Input {...register('label')} placeholder="Cliente Rossi Srl" autoFocus />
          </Field>
          <Field label="Categoria">
            <Select {...register('category')}>
              {PLACE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
          <Field label="Contatto" hint="Facoltativo: telefono, referente o email">
            <Input {...register('contact')} placeholder="Es. 02 1234567" />
          </Field>
          <Field
            label="Tempo di servizio (min)"
            hint="Sosta prevista per scarico o carico"
            error={errors.defaultServiceMinutes?.message}
          >
            <Input
              type="number"
              step="1"
              min="0"
              {...register('defaultServiceMinutes', { valueAsNumber: true })}
            />
          </Field>
        </div>

        <Field
          label="Regione"
          hint="Serve al confronto con il vettore: se il luogo non ne ha una, sceglila qui"
        >
          <RegionSelect
            value={watch('region')}
            onChange={(region) => setValue('region', region ?? '', { shouldDirty: true })}
          />
        </Field>

        <Field label="Note">
          <Textarea {...register('notes')} placeholder="Annotazioni sul luogo" />
        </Field>

        <FieldGroup
          label="Posizione"
          hint="Cerca un indirizzo, clicca sulla mappa o trascina il segnaposto per correggerlo"
        >
          <LocationPicker
            lng={watch('lng')}
            lat={watch('lat')}
            address={watch('address')}
            theme={settings.theme}
            apiKey={apiKey}
            places={places}
            // Cambia solo quando si apre su un luogo diverso da quello già inquadrato: un
            // trascinamento non deve far scattare l'inquadratura, si sposterebbe da solo il punto
            // appena spostato a mano — stesso motivo di `DepotFormDialog`.
            fitKey={`${place ? place.id : 'new'}-${open}`}
            onChange={(next) => {
              setValue('lng', next.lng, { shouldDirty: true })
              setValue('lat', next.lat, { shouldDirty: true })
              setValue('address', next.address ?? '', { shouldDirty: true, shouldValidate: true })
              // La regione segue il punto: se il geocoder non la sa, la vecchia non vale più.
              setValue('region', next.region ?? '', { shouldDirty: true })
            }}
          />
          {errors.address && (
            <p role="alert" className="text-[13px] font-medium text-danger mt-1.5">
              {errors.address.message}
            </p>
          )}
        </FieldGroup>
      </div>
    </Dialog>
  )
}
