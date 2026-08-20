import { Field, FieldGroup, Input } from '@/components/ui'
import { LocationPicker } from '@/components/LocationPicker'
import { useDepotForm } from '@/features/depots/useDepotForm'
import { depotRepo } from '@/db/repositories'
import { useDepots, useOrsApiKey, usePlaces, useSettings } from '@/app/data'
import { apiKeyForRequests } from '@/services/apiKey'
import { showError } from '@/app/errors'
import { SetupNav } from './SetupNav'
import { SetupStepLayout } from './SetupStepLayout'
import { DepotArt } from './art/DepotArt'
import type { Depot } from '@/entities/types'

export interface DepotStepProps {
  companyId: string
  personal: boolean
  /** La sede già creata dal percorso: si arriva qui con una sede solo tornando indietro. */
  depot?: Depot
  onSaved: (depot: Depot) => void
  onBack: () => void
}

/**
 * Passo 2 — da dove si parte.
 *
 * **Senza questo passo il pianificatore non calcola niente**, ed è la ragione per cui non si salta:
 * `Trip.depotId` è obbligatorio, e oggi «Crea e pianifica» resta spento senza dire perché.
 *
 * Il selettore di posizione è quello di sedi e luoghi, riusato tale e quale: ricerca dell'indirizzo,
 * clic sulla mappa, trascinamento del segnaposto. **Il salvataggio lo blocca `address`, non le
 * coordinate**: la mappa parte dal centro Italia, che passerebbe qualunque validazione — è
 * l'indirizzo rimasto vuoto a distinguere «non ho ancora scelto» da «ho scelto qui».
 */
export function DepotStep({ companyId, personal, depot, onSaved, onBack }: DepotStepProps) {
  const form = useDepotForm(depot)
  const { register, watch, setValue, formState, handleSubmit } = form
  const { errors } = formState

  const settings = useSettings()
  const apiKey = apiKeyForRequests(useOrsApiKey())
  const places = usePlaces(companyId)
  /*
   * **Archiviate comprese, e non è una svista.** Questo passo si raggiunge solo quando il titolare
   * non ha sedi **attive**, ma una sede archiviata conserva il proprio `isDefault`: archiviare
   * l'unica sede e poi rifarne una qui lascerebbe due righe «predefinita», e ripristinando la
   * vecchia sarebbero due sedi attive predefinite — da lì `TripFormDialog` sceglie la prima che
   * trova, in silenzio. È la stessa lettura, per lo stesso motivo, che fa `DepotFormDialog`.
   */
  const siblings = useDepots(companyId, { includeArchived: true })

  const save = handleSubmit(async (draft) => {
    try {
      if (depot) {
        await depotRepo.update(depot.id, draft)
        onSaved({ ...depot, ...draft })
        return
      }
      /*
       * **Marcarla predefinita conta**: `TripFormDialog` precompila la partenza con la predefinita,
       * e senza il flag basterebbe una seconda sede in ordine alfabetico per spostare da sola il
       * punto di partenza di ogni viaggio nuovo.
       *
       * L'invariante «una sola predefinita per titolare» vive ancora **fuori** dal repository —
       * `depotRepo.create` non la conosce — quindi la mantiene chi scrive, ed è il motivo per cui
       * questo passo la ripulisce come fa `DepotFormDialog`. Non è transazionale, ed è lo stesso
       * compromesso dichiarato là: se la creazione riesce e la pulizia no, restano due
       * «predefinita» finché non si ritocca l'interruttore nella scheda della sede.
       */
      const created = await depotRepo.create({ ...draft, companyId, isDefault: true })
      const others = siblings.filter((item) => item.id !== created.id && item.isDefault)
      await Promise.all(others.map((item) => depotRepo.update(item.id, { isDefault: false })))
      onSaved(created)
    } catch (error) {
      showError(error, 'Non è stato possibile salvare il punto di partenza.')
    }
  })

  return (
    <SetupStepLayout
      art={<DepotArt />}
      title={personal ? 'Da dove parti' : 'Da dove partono i viaggi'}
      description={
        personal
          ? 'Di solito è casa. Serve al calcolo del percorso: senza un punto di partenza non c’è niente da misurare.'
          : 'La sede o il magazzino da cui partono i mezzi. Senza, il pianificatore non ha da dove far partire un viaggio.'
      }
    >
      <Field label="Nome" error={errors.name?.message}>
        <Input
          {...register('name')}
          placeholder={personal ? 'Casa' : 'Magazzino centrale'}
          autoFocus
        />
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
          /*
           * Costante: questo passo si monta da zero ogni volta che lo si apre — `SetupFlow`
           * disegna un passo per volta — quindi l'inquadratura si fa al montaggio. Una chiave che
           * cambiasse durante il passo riporterebbe la mappa sul punto appena spostato a mano.
           */
          fitKey="setup-depot"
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

      <SetupNav
        onBack={onBack}
        onConfirm={() => void save()}
        confirmLabel={depot ? 'Salva e continua' : 'Salva il punto di partenza'}
        saving={formState.isSubmitting}
      />
    </SetupStepLayout>
  )
}
