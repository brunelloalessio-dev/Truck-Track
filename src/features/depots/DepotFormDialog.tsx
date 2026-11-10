import { toast } from 'sonner'
import { Button, Dialog, Field, FieldGroup, Input, Switch } from '@/components/ui'
import { LocationPicker } from '@/components/LocationPicker'
import { depotRepo } from '@/db/repositories'
import { useOrsApiKey, usePlaces, useSettings } from '@/app/data'
import { apiKeyForRequests } from '@/services/apiKey'
import { useDepotForm } from './useDepotForm'
import type { Depot } from '@/entities/types'

export interface DepotFormDialogProps {
  open: boolean
  onClose: () => void
  companyId: string
  depot?: Depot | null
}

export function DepotFormDialog({ open, onClose, companyId, depot }: DepotFormDialogProps) {
  const form = useDepotForm(depot, open)
  const { register, watch, setValue, formState, handleSubmit } = form
  const { errors } = formState

  const settings = useSettings()
  const apiKey = apiKeyForRequests(useOrsApiKey())
  // Non archiviati: un luogo fuori rubrica non ha senso proporlo per la sede di una rotta nuova.
  const places = usePlaces(companyId)

  const save = handleSubmit(async (draft) => {
    try {
      if (depot) await depotRepo.update(depot.id, draft)
      else await depotRepo.create({ ...draft, companyId })
      // «Una sola sede predefinita» la garantisce `depotRepo`, in transazione (debito 9).
      toast.success(depot ? `"${draft.name}" aggiornata.` : `"${draft.name}" aggiunta.`)
      onClose()
    } catch {
      toast.error('Non è stato possibile salvare la sede.')
    }
  })

  return (
    <Dialog
      open={open}
      onClose={onClose}
      wide
      title={depot ? `Modifica ${depot.name}` : 'Nuova sede'}
      description="La posizione alimenta il calcolo dei percorsi che partono da qui."
      footer={
        <>
          <Button onClick={onClose}>Annulla</Button>
          <Button variant="primary" onClick={() => void save()} disabled={formState.isSubmitting}>
            {depot ? 'Salva modifiche' : 'Crea sede'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
          <Field label="Nome" error={errors.name?.message}>
            <Input {...register('name')} placeholder="Magazzino centrale" autoFocus />
          </Field>
          <div className="flex items-end pb-2">
            <Switch
              checked={watch('isDefault')}
              onChange={(value) => setValue('isDefault', value, { shouldDirty: true })}
              label="Sede predefinita"
            />
          </div>
        </div>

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
            // Cambia solo quando si apre su una sede diversa da quella già inquadrata: un
            // trascinamento non deve far scattare l'inquadratura, si sposterebbe da solo il punto
            // appena spostato a mano.
            fitKey={`${depot ? depot.id : 'new'}-${open}`}
            onChange={(next) => {
              setValue('lng', next.lng, { shouldDirty: true })
              setValue('lat', next.lat, { shouldDirty: true })
              setValue('address', next.address ?? '', { shouldDirty: true, shouldValidate: true })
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
