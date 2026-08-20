import { Controller } from 'react-hook-form'
import { Field, Input, Select, Switch } from '@/components/ui'
import { FUEL_LABELS, POWERTRAIN_LABELS } from '@/entities/vehicleTypes'
import { blankableNumber } from './blankableNumber'
import type { VehicleFormApi } from './useVehicleForm'

export interface VehicleFormTechnicalProps {
  form: VehicleFormApi
  /** Il titolare è un garage personale: la specie la legge `VehicleFormDialog`, una volta sola. */
  personal: boolean
  /** Quanti viaggi già registrati si rivaluterebbero cambiando il consumo reale. Vedi `hintActual`. */
  affectedTrips: number
}

/**
 * **Il limite del consumo misurato, scritto accanto al campo che lo porta.**
 *
 * `computeCost` legge sempre il valore **corrente** del mezzo, quindi correggere il consumo reale
 * rivalorizza all'indietro ogni viaggio già registrato di quel mezzo. Non è una classe nuova di
 * difetto — `consumptionKmPerL` e `costPerKmExtra` si comportano allo stesso modo da sempre — ma
 * questo campo **nasce per essere corretto nel tempo**, mano a mano che i pieni dicono qualcosa di
 * più preciso: il caso raro di quegli altri qui diventa il caso normale.
 *
 * Il numero dei viaggi toccati è il modo di dirlo **senza un dialogo di conferma**, che qui sarebbe
 * fuori posto: è un campo fra venti dentro un form che salva tutto insieme, e una conferma per uno
 * solo di essi verrebbe letta come una domanda sul salvataggio intero. Nemmeno un silenzio, però:
 * chi rivede un consumo deve sapere che sta riscrivendo dei consuntivi.
 */
function hintActual(affectedTrips: number): string {
  if (affectedTrips === 0) return "Quando c'è, entra nei costi al posto del dichiarato"
  if (affectedTrips === 1) {
    return 'Entra nei costi al posto del dichiarato: cambiandolo si rivaluta 1 viaggio già registrato'
  }
  return `Entra nei costi al posto del dichiarato: cambiandolo si rivalutano ${affectedTrips} viaggi già registrati`
}

export function VehicleFormTechnical({ form, personal, affectedTrips }: VehicleFormTechnicalProps) {
  const { register, control, formState, setValue, watch } = form
  const { errors } = formState

  /*
   * **Quali campi compaiono lo decide la motorizzazione**, e non è un vezzo: chiedere i km/l di un
   * mezzo elettrico o l'autonomia elettrica di un camion a gasolio significa chiedere numeri che
   * non esistono, e un numero inventato in un campo di consumo diventa un costo inventato in ogni
   * rendiconto. Un plug-in è l'unico che li vuole tutti, perché è l'unico con due fonti vere.
   */
  const powertrain = watch('powertrain')
  const burnsFuel = powertrain !== 'electric'
  const takesCharge = powertrain === 'electric' || powertrain === 'plugin_hybrid'
  const powertrainField = register('powertrain')

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[13px] uppercase tracking-wide text-subtle font-medium mb-2">
          Ingombri — usati per evitare strade non percorribili
        </p>
        {/* Ingombri e pesi restano a due colonne anche su telefono: sono numeri brevi che si
            leggono confrontandoli, e in colonna singola finirebbero lontani l'uno dall'altro. */}
        <div className="grid grid-cols-2 tablet:grid-cols-4 gap-3">
          <Field label="Lungh. (m)" error={errors.lengthM?.message}>
            <Input type="number" step="0.1" {...register('lengthM', { valueAsNumber: true })} />
          </Field>
          <Field label="Largh. (m)" error={errors.widthM?.message}>
            <Input type="number" step="0.05" {...register('widthM', { valueAsNumber: true })} />
          </Field>
          <Field label="Altezza (m)" error={errors.heightM?.message}>
            <Input type="number" step="0.1" {...register('heightM', { valueAsNumber: true })} />
          </Field>
          {!personal && (
            <Field label="Assi" error={errors.axles?.message}>
              <Input type="number" {...register('axles', { valueAsNumber: true })} />
            </Field>
          )}
        </div>
      </div>

      {/* **Un garage non trasporta merce, quindi il gruppo intero sparisce.** Portata, volume,
          bancali e massa complessiva sono i numeri con cui si decide che cosa carica un mezzo di
          un'azienda; su un'auto di casa sono domande senza risposta, e i cinque campi insieme
          formavano l'unica sezione della scheda che poteva restare senza nemmeno un campo.

          **Nessuno di essi diventa però facoltativo nello schema.** Restano riempiti dai predefiniti
          della tipologia, che per un'autovettura sono veri — 2 assi, 1,9 t, 400 kg — mentre renderli
          opzionali significherebbe consentire un mezzo senza massa a chi il campo ce l'ha davanti.
          Il motivo per esteso sta in `VehicleFormCosts`, dove la stessa scelta si ripete sui costi. */}
      {!personal && (
        <div>
          <p className="text-[13px] uppercase tracking-wide text-subtle font-medium mb-2">
            Pesi e capacità
          </p>
          <div className="grid grid-cols-2 tablet:grid-cols-4 gap-3">
            <Field label="Massa compl. (t)" error={errors.grossWeightT?.message}>
              <Input
                type="number"
                step="0.5"
                {...register('grossWeightT', { valueAsNumber: true })}
              />
            </Field>
            <Field label="Portata (kg)" error={errors.capacityKg?.message}>
              <Input type="number" {...register('capacityKg', { valueAsNumber: true })} />
            </Field>
            <Field label="Volume (m³)" error={errors.capacityM3?.message}>
              <Input
                type="number"
                step="0.5"
                {...register('capacityM3', { valueAsNumber: true })}
              />
            </Field>
            {/* `valueAsNumber` su un campo vuoto darebbe `NaN`, che qui è un valore e non
                un'assenza: i bancali sono l'unica capacità che può restare in bianco, e vuoto deve
                restare distinto da zero. Il perché di `blankableNumber` sta nel suo modulo — il
                caso che si sbaglia non è la stringa vuota, è il `null`. */}
            <Field label="Bancali" hint="Facoltativo" error={errors.capacityPallets?.message}>
              <Input
                type="number"
                step="1"
                {...register('capacityPallets', { setValueAs: blankableNumber })}
              />
            </Field>
            <Field
              label="Peso a vuoto (kg)"
              hint="Facoltativo"
              error={errors.emptyWeightKg?.message}
            >
              <Input
                type="number"
                step="10"
                {...register('emptyWeightKg', { setValueAs: blankableNumber })}
              />
            </Field>
          </div>
        </div>
      )}

      <div>
        <p className="text-[13px] uppercase tracking-wide text-subtle font-medium mb-2">
          Alimentazione
        </p>
        <div className="grid grid-cols-1 tablet:grid-cols-3 gap-3">
          <Field label="Motorizzazione">
            <Select
              {...powertrainField}
              onChange={(event) => {
                void powertrainField.onChange(event)
                // Un mezzo elettrico compra corrente e nient'altro: il carburante del motore
                // termico si allinea da sé, o resterebbe a dire «gasolio» su un mezzo che non ne
                // brucia — e il campo che lo direbbe qui sotto non compare nemmeno.
                if (event.target.value === 'electric') setValue('fuelType', 'electric')
              }}
            >
              {Object.entries(POWERTRAIN_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          {burnsFuel && (
            <Field label="Carburante">
              <Select {...register('fuelType')}>
                {Object.entries(FUEL_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          {burnsFuel && (
            <Field
              label="Consumo (km/l)"
              hint="Dichiarato dal costruttore"
              error={errors.consumptionKmPerL?.message}
            >
              <Input
                type="number"
                step="0.1"
                {...register('consumptionKmPerL', { valueAsNumber: true })}
              />
            </Field>
          )}
          {/* Il consumo **misurato** sta accanto al dichiarato, perché è lì che si confrontano. È
              facoltativo e vuoto deve restare distinto da zero, come sui bancali: «questa auto fa
              zero km con un litro» non è un'affermazione che qualcuno voglia fare. */}
          {burnsFuel && (
            <Field
              label="Consumo reale (km/l)"
              hint={hintActual(affectedTrips)}
              error={errors.actualConsumptionKmPerL?.message}
            >
              <Input
                type="number"
                step="0.1"
                {...register('actualConsumptionKmPerL', { setValueAs: blankableNumber })}
              />
            </Field>
          )}
          {takesCharge && (
            <Field
              label="Consumo elettrico"
              hint="kWh/100 km"
              error={errors.consumptionKwhPer100Km?.message}
            >
              {/* Vuoto deve restare distinto da zero, come sui bancali. */}
              <Input
                type="number"
                step="0.1"
                {...register('consumptionKwhPer100Km', { setValueAs: blankableNumber })}
              />
            </Field>
          )}
          {takesCharge && (
            <Field
              label="Consumo reale (kWh/100 km)"
              hint={hintActual(affectedTrips)}
              error={errors.actualConsumptionKwhPer100Km?.message}
            >
              <Input
                type="number"
                step="0.1"
                {...register('actualConsumptionKwhPer100Km', { setValueAs: blankableNumber })}
              />
            </Field>
          )}
          {powertrain === 'plugin_hybrid' && (
            <Field
              label="Autonomia elettrica"
              hint="km prima che parta il termico"
              error={errors.electricRangeKm?.message}
            >
              <Input
                type="number"
                step="1"
                {...register('electricRangeKm', { setValueAs: blankableNumber })}
              />
            </Field>
          )}
          {burnsFuel && (
            <Field label="Serbatoio (l)" error={errors.tankLiters?.message}>
              <Input type="number" {...register('tankLiters', { valueAsNumber: true })} />
            </Field>
          )}
          {/* Il gemello del serbatoio per chi non fa il pieno alla pompa. **Non entra in nessun
              calcolo** — si valorizza l'energia consumata, non quella che ci starebbe dentro — ma
              senza di lui la scheda di un elettrico non sa dire quanto è grande. */}
          {takesCharge && (
            <Field
              label="Capacità della batteria (kWh)"
              hint="Facoltativo, non entra nei costi"
              error={errors.batteryCapacityKwh?.message}
            >
              <Input
                type="number"
                step="0.5"
                {...register('batteryCapacityKwh', { setValueAs: blankableNumber })}
              />
            </Field>
          )}
        </div>
      </div>

      {/* L'interruttore non è un campo nativo: `Controller` gli fa da tramite verso il form.
          In un garage non compare: l'ADR è un'abilitazione al trasporto professionale di merci
          pericolose, e su un'auto di casa la risposta è «no» senza che nessuno debba darla. */}
      {!personal && (
        <Controller
          control={control}
          name="hazmat"
          render={({ field }) => (
            <Switch
              checked={field.value}
              onChange={field.onChange}
              label="Abilitato al trasporto di merci pericolose (ADR)"
            />
          )}
        />
      )}
    </div>
  )
}
