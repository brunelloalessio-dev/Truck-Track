import { Field, FieldGroup, Input, Select } from '@/components/ui'
import { VEHICLE_STATUS_LABELS } from '@/entities/vehicleTypes'
import { useDepots } from '@/app/data'
import { selectableOptions } from '@/lib/archivable'
import { VehicleTypePicker } from './VehicleTypePicker'
import type { Driver } from '@/entities/maintenance'
import type { VehicleFormApi } from './useVehicleForm'

export interface VehicleFormIdentityProps {
  form: VehicleFormApi
  /** Le persone fra cui scegliere. Vuoto = la rubrica dell'azienda è ancora vuota. */
  drivers: Driver[]
  companyId: string
  /** Il titolare è un garage personale: la specie la legge `VehicleFormDialog`, una volta sola. */
  personal: boolean
}

export function VehicleFormIdentity({
  form,
  drivers,
  companyId,
  personal,
}: VehicleFormIdentityProps) {
  const { register, watch, changeType, formState } = form
  const { errors } = formState
  // La sede scelta va tenuta nel menu anche se nel frattempo è stata archiviata: sparire dal
  // `<select>` la cancellerebbe in silenzio al primo salvataggio — [D32] in `src/lib/archivable.ts`.
  const depots = selectableOptions(
    useDepots(companyId, { includeArchived: true }),
    watch('depotId'),
  )

  return (
    <div className="space-y-4">
      <FieldGroup
        label="Tipologia"
        hint="Determina i valori tecnici predefiniti e il profilo di calcolo del percorso"
      >
        <VehicleTypePicker value={watch('typeId')} onChange={changeType} personal={personal} />
      </FieldGroup>

      <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
        <Field label="Nome" error={errors.name?.message}>
          <Input {...register('name')} placeholder="Furgone 1" autoFocus />
        </Field>
        <Field label="Targa" error={errors.plate?.message}>
          <Input
            {...register('plate', { setValueAs: (value: string) => value.toUpperCase() })}
            placeholder="AA 123 BB"
            className="font-mono tracking-wider"
          />
        </Field>
        <Field label="Marca">
          <Input {...register('brand')} placeholder="Iveco" />
        </Field>
        <Field label="Modello">
          <Input {...register('model')} placeholder="Daily 35S" />
        </Field>
        <Field label="Anno" error={errors.year?.message}>
          <Input
            type="number"
            {...register('year', {
              setValueAs: (value: string) => (value === '' ? null : Number(value)),
            })}
          />
        </Field>
        <Field label="Stato">
          <Select {...register('status')}>
            {Object.entries(VEHICLE_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        {/* Da campo libero a scelta dalla rubrica: è il passaggio di [D25]. Una patente non si
            può attaccare a un testo, e la stessa persona su tre mezzi era tre stringhe da tenere
            allineate a mano. Il suggerimento dice dove si aggiunge una persona, perché altrimenti
            chi apre questo menu vuoto non ha modo di indovinarlo.

            **In un garage il campo non c'è**: la rubrica degli autisti non esiste, e un menu
            sempre vuoto che rimanda a una sezione che non compare sarebbe una domanda senza
            risposta possibile. Il riferimento resta comunque vuoto — `cleaned()` traduce la
            stringa del `<select>` in un'assenza, e a garage nessuno l'ha mai riempita. */}
        {!personal && (
          <Field
            label="Autista assegnato"
            hint={
              drivers.length === 0
                ? 'La rubrica è vuota: le persone si aggiungono dalla sezione Autisti'
                : undefined
            }
          >
            <Select {...register('driverId')} disabled={drivers.length === 0}>
              <option value="">Nessuno</option>
              {drivers.map((driver) => (
                <option key={driver.id} value={driver.id}>
                  {driver.name}
                </option>
              ))}
            </Select>
          </Field>
        )}
        {/* **La sede base resta**, ed è la sola differenza rispetto all'autista: un garage ha i
            suoi punti di partenza — casa, il posto auto, la seconda casa — e un viaggio parte da
            uno di quelli come parte da un deposito. */}
        <Field
          label="Sede base"
          hint={
            depots.length === 0
              ? 'Non ci sono ancora sedi: si aggiungono dalla sezione Sedi'
              : undefined
          }
        >
          <Select {...register('depotId')} disabled={depots.length === 0}>
            <option value="">Nessuna</option>
            {depots.map((depot) => (
              <option key={depot.id} value={depot.id}>
                {depot.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Telaio" hint="Facoltativo, il numero di telaio (VIN)">
          <Input {...register('chassisNumber')} placeholder="WDB..." className="font-mono" />
        </Field>
        <Field label="Chilometri attuali" error={errors.odometerKm?.message}>
          <Input type="number" {...register('odometerKm', { valueAsNumber: true })} />
        </Field>
      </div>
    </div>
  )
}
