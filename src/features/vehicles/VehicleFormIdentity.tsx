import { Field, FieldGroup, Input, Select } from '@/components/ui'
import { VEHICLE_STATUS_LABELS } from '@/entities/vehicleTypes'
import { VehicleTypePicker } from './VehicleTypePicker'
import type { VehicleFormState } from './useVehicleForm'
import type { VehicleStatus } from '@/entities/types'

export function VehicleFormIdentity({ form }: { form: VehicleFormState }) {
  const { draft, set, changeType, errors } = form

  return (
    <div className="space-y-4">
      <FieldGroup label="Tipologia" hint="Determina i valori tecnici predefiniti e il profilo di calcolo del percorso">
        <VehicleTypePicker value={draft.typeId} onChange={changeType} />
      </FieldGroup>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Nome" error={errors.name}>
          <Input
            value={draft.name}
            onChange={(event) => set('name', event.target.value)}
            placeholder="Furgone 1"
            autoFocus
          />
        </Field>
        <Field label="Targa">
          <Input
            value={draft.plate}
            onChange={(event) => set('plate', event.target.value.toUpperCase())}
            placeholder="AA 123 BB"
            className="font-mono tracking-wider"
          />
        </Field>
        <Field label="Marca">
          <Input value={draft.brand} onChange={(event) => set('brand', event.target.value)} placeholder="Iveco" />
        </Field>
        <Field label="Modello">
          <Input value={draft.model} onChange={(event) => set('model', event.target.value)} placeholder="Daily 35S" />
        </Field>
        <Field label="Anno">
          <Input
            type="number"
            value={draft.year ?? ''}
            onChange={(event) => set('year', event.target.value ? Number(event.target.value) : null)}
          />
        </Field>
        <Field label="Stato">
          <Select value={draft.status} onChange={(event) => set('status', event.target.value as VehicleStatus)}>
            {Object.entries(VEHICLE_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </Select>
        </Field>
        <Field label="Autista assegnato">
          <Input value={draft.driverName ?? ''} onChange={(event) => set('driverName', event.target.value)} />
        </Field>
        <Field label="Chilometri attuali">
          <Input
            type="number"
            value={draft.odometerKm}
            onChange={(event) => set('odometerKm', Number(event.target.value))}
          />
        </Field>
      </div>
    </div>
  )
}
