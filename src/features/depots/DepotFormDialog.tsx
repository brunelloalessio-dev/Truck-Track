import { toast } from 'sonner'
import { Button, Dialog, Field, FieldGroup, Input, Switch } from '@/components/ui'
import { LocationPicker } from '@/components/LocationPicker'
import { depotRepo } from '@/db/repositories'
import { useDepots, useOrsApiKey, usePlaces, useSettings } from '@/app/data'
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
  // Archiviate comprese: l'esclusività qui sotto deve valere anche su una sede che oggi non si
  // vede più nell'elenco, o due archiviazioni in fila lascerebbero comunque due «predefinita».
  const siblingDepots = useDepots(companyId, { includeArchived: true })

  const save = handleSubmit(async (draft) => {
    try {
      if (depot) await depotRepo.update(depot.id, draft)
      else await depotRepo.create({ ...draft, companyId })
      /*
       * **Una sola sede predefinita per azienda.** `depotRepo` non lo impone da solo — non è
       * nella sua firma, e non è compito suo deciderlo — quindi è chi scrive a mantenere
       * l'invariante: marcando questa come predefinita, le altre smettono di esserlo. Senza,
       * `TripFormDialog` sceglierebbe «la prima che trova» fra due o più candidate, in silenzio.
       *
       * **Non è una transazione**, ed è un compromesso dichiarato e non una svista: `depotRepo`
       * resta quello di prima — nessun `db.transaction` aggiunto, nessuna firma nuova — perché
       * la Fase 1 del blocco 7 lo tratta come già completo. Se la scrittura principale riesce e
       * questa pulizia fallisce, restano due sedi «predefinita» finché non si ritocca lo switch:
       * scomodo, non distruttivo, su una tabella di poche righe per azienda. Va rivisto —
       * spostando l'invariante dentro `depotRepo` con una transazione — se un giorno arriva un
       * secondo scrittore di `isDefault` (import, editor bulk) che non passa da questo dialogo.
       */
      if (draft.isDefault) {
        const others = siblingDepots.filter((item) => item.id !== depot?.id && item.isDefault)
        await Promise.all(others.map((item) => depotRepo.update(item.id, { isDefault: false })))
      }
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
