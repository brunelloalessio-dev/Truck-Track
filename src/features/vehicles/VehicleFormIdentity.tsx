import { Field, FieldGroup, Input, Select } from '@/components/ui'
import { VEHICLE_STATUS_LABELS } from '@/entities/vehicleTypes'
import { VehicleTypePicker } from './VehicleTypePicker'
import type { VehicleFormApi } from './useVehicleForm'

export function VehicleFormIdentity({ form }: { form: VehicleFormApi }) {
  const { register, watch, changeType, formState } = form
  const { errors } = formState

  return (
    <div className="space-y-4">
      <FieldGroup
        label="Tipologia"
        hint="Determina i valori tecnici predefiniti e il profilo di calcolo del percorso"
      >
        <VehicleTypePicker value={watch('typeId')} onChange={changeType} />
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
        <Field label="Autista assegnato">
          <Input {...register('driverName')} />
        </Field>
        <Field label="Chilometri attuali" error={errors.odometerKm?.message}>
          <Input type="number" {...register('odometerKm', { valueAsNumber: true })} />
        </Field>
      </div>
    </div>
  )
}
