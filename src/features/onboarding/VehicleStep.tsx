import { Field, FieldGroup, Input, Select } from '@/components/ui'
import { FUEL_LABELS } from '@/entities/vehicleTypes'
import { FUEL_TYPES, vehicleRepo } from '@/db/repositories'
import { blankableNumber } from '@/features/vehicles/blankableNumber'
import { cleanVehicleDraft } from '@/features/vehicles/cleanVehicleDraft'
import { useVehicleForm } from '@/features/vehicles/useVehicleForm'
import { VehicleTypePicker } from '@/features/vehicles/VehicleTypePicker'
import { showError } from '@/app/errors'
import { SetupNav } from './SetupNav'
import { SetupStepLayout } from './SetupStepLayout'
import { VehicleArt } from './art/VehicleArt'
import type { FuelType, Vehicle } from '@/entities/types'

export interface VehicleStepProps {
  companyId: string
  personal: boolean
  /** Il mezzo già creato dal percorso: si arriva qui con un mezzo solo tornando indietro. */
  vehicle?: Vehicle
  onSaved: (vehicle: Vehicle) => void
  onBack: () => void
}

/**
 * Passo 3 — il primo mezzo.
 *
 * **Cinque campi e non tre, e il motivo è lo schema.** `vehicleDraftSchema` rende obbligatori
 * `name` e `plate`, quindi un passo che chiedesse la sola targa fallirebbe la validazione in
 * silenzio; e `fuelType` decide quale prezzo il passo successivo chiederà. Tutto il resto —
 * ingombri, portata, costi, motorizzazione — arriva dai predefiniti della tipologia, che
 * `changeType` applica: sono i valori che il form completo propone comunque a chiunque, e restano
 * correggibili dalla scheda del mezzo.
 *
 * **L'alimentazione muove anche la motorizzazione, nei due casi puri.** Elettrico vuol dire
 * `powertrain: 'electric'` e un consumo in kWh/100 km, che il `superRefine` dello schema pretende;
 * gli altri quattro carburanti restano `combustion`. Ibrido e plug-in non si scelgono qui: sono i
 * due casi con **due** fonti di energia da dichiarare, e stanno nel form completo — limite
 * dichiarato, non dimenticanza.
 *
 * **La «sede base» del mezzo resta vuota, ed è deliberato.** `Vehicle.depotId` è facoltativo e
 * serve a distinguere fra più sedi; con una sola sede — il caso di chi esce di qui — non
 * distingue niente, e `TripFormDialog` parte comunque dalla predefinita. Scriverlo qui sarebbe un
 * campo mai chiesto né confermato, cioè il difetto che il blocco 9 ha appena tolto dalla scheda
 * del mezzo. Si compila dalla scheda, quando le sedi diventano due.
 */
export function VehicleStep({ companyId, personal, vehicle, onSaved, onBack }: VehicleStepProps) {
  const form = useVehicleForm(vehicle)
  const { register, watch, setValue, getValues, formState, handleSubmit, changeType } = form
  const { errors } = formState

  const typeId = watch('typeId')
  const fuelType = watch('fuelType')
  const electric = fuelType === 'electric'

  /*
   * **La motorizzazione segue l'alimentazione, e la deduzione sta in un posto solo.** Il
   * `superRefine` dello schema decide che cosa è obbligatorio guardando `powertrain`, non
   * `fuelType`: se i due si separassero, un mezzo «Elettrico» potrebbe salvarsi senza consumo in
   * kWh e costare zero di energia su ogni viaggio.
   */
  const powertrainFor = (fuel: FuelType) => (fuel === 'electric' ? 'electric' : 'combustion')

  const handleFuelChange = (next: FuelType) => {
    /*
     * `shouldTouch` non è decorativo: `changeType` riapplica i predefiniti di tipologia ai soli
     * campi che **nessuno ha toccato**, e `fuelType` è uno di quelli. Senza, scegliere «Benzina» e
     * poi cambiare tipologia riporterebbe il gasolio del catalogo, in silenzio.
     */
    setValue('fuelType', next, { shouldDirty: true, shouldTouch: true })
    setValue('powertrain', powertrainFor(next), { shouldDirty: true })
  }

  /*
   * **Cambiare tipologia può cambiare l'alimentazione, e allora la motorizzazione va rifatta.**
   * `changeType` riscrive `fuelType` fra i predefiniti di catalogo, e non tocca `powertrain` — che
   * non è una proprietà della tipologia. Oggi nessuna delle otto tipologie nasce elettrica, quindi
   * la riga non cambia niente; il giorno in cui una lo fosse, senza questa riga il mezzo si
   * salverebbe come termico a corrente.
   */
  const handleTypeChange = (next: Parameters<typeof changeType>[0]) => {
    changeType(next)
    setValue('powertrain', powertrainFor(getValues('fuelType')), { shouldDirty: true })
  }

  const save = handleSubmit(async (draft) => {
    try {
      const payload = cleanVehicleDraft(draft, personal)
      if (vehicle) {
        await vehicleRepo.update(vehicle.id, payload)
        onSaved({ ...vehicle, ...payload })
        return
      }
      const created = await vehicleRepo.create({ ...payload, companyId })
      onSaved(created)
    } catch (error) {
      showError(error, 'Non è stato possibile salvare il mezzo.')
    }
  })

  return (
    <SetupStepLayout
      art={<VehicleArt />}
      title={personal ? 'Il tuo primo mezzo' : 'Il primo mezzo'}
      description={
        personal
          ? 'In un garage stanno i mezzi da patente B. Ingombri e portata li propone la tipologia: si correggono quando vuoi.'
          : 'Ingombri, portata e costi li propone la tipologia scelta, e restano correggibili dalla scheda del mezzo.'
      }
      footnote="Gli altri mezzi si aggiungono dalla flotta, quando vuoi: qui ne basta uno per poter pianificare."
    >
      <FieldGroup label="Tipologia">
        <VehicleTypePicker value={typeId} onChange={handleTypeChange} personal={personal} />
      </FieldGroup>

      <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
        <Field label="Nome" error={errors.name?.message}>
          <Input
            {...register('name')}
            placeholder={personal ? 'La mia auto' : 'Furgone 1'}
            autoFocus
          />
        </Field>
        <Field label="Targa" error={errors.plate?.message}>
          <Input {...register('plate')} placeholder="AB123CD" />
        </Field>
      </div>

      <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
        <Field label="Alimentazione" hint="Decide quale prezzo ti chiediamo al passo dopo">
          <Select
            value={fuelType}
            onChange={(event) => handleFuelChange(event.target.value as FuelType)}
          >
            {FUEL_TYPES.map((value) => (
              <option key={value} value={value}>
                {FUEL_LABELS[value]}
              </option>
            ))}
          </Select>
        </Field>

        {electric ? (
          <Field
            label="Consumo"
            hint="kWh ogni 100 km"
            error={errors.consumptionKwhPer100Km?.message}
          >
            {/* `setValueAs` e non `valueAsNumber`: su un campo vuoto quest'ultimo darebbe `NaN`,
                che qui sarebbe un valore e non un'assenza — vedi `blankableNumber`. */}
            <Input
              type="number"
              step="0.5"
              {...register('consumptionKwhPer100Km', { setValueAs: blankableNumber })}
            />
          </Field>
        ) : (
          <Field label="Consumo" hint="km con un litro" error={errors.consumptionKmPerL?.message}>
            <Input
              type="number"
              step="0.1"
              {...register('consumptionKmPerL', { valueAsNumber: true })}
            />
          </Field>
        )}
      </div>

      <SetupNav
        onBack={onBack}
        onConfirm={() => void save()}
        confirmLabel={vehicle ? 'Salva e continua' : 'Aggiungi il mezzo'}
        saving={formState.isSubmitting}
      />
    </SetupStepLayout>
  )
}
