import { Field, Input, Select, Switch } from '@/components/ui'
import { FUEL_LABELS } from '@/entities/vehicleTypes'
import type { VehicleFormState } from './useVehicleForm'
import type { FuelType } from '@/entities/types'

export function VehicleFormTechnical({ form }: { form: VehicleFormState }) {
  const { draft, set, errors } = form

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[13px] uppercase tracking-wide text-subtle font-medium mb-2">
          Ingombri — usati per evitare strade non percorribili
        </p>
        <div className="grid grid-cols-4 gap-3">
          <Field label="Lungh. (m)">
            <Input type="number" step="0.1" value={draft.lengthM} onChange={(e) => set('lengthM', Number(e.target.value))} />
          </Field>
          <Field label="Largh. (m)">
            <Input type="number" step="0.05" value={draft.widthM} onChange={(e) => set('widthM', Number(e.target.value))} />
          </Field>
          <Field label="Altezza (m)" error={errors.heightM}>
            <Input type="number" step="0.1" value={draft.heightM} onChange={(e) => set('heightM', Number(e.target.value))} />
          </Field>
          <Field label="Assi">
            <Input type="number" value={draft.axles} onChange={(e) => set('axles', Number(e.target.value))} />
          </Field>
        </div>
      </div>

      <div>
        <p className="text-[13px] uppercase tracking-wide text-subtle font-medium mb-2">Pesi e capacità</p>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Massa compl. (t)">
            <Input type="number" step="0.5" value={draft.grossWeightT} onChange={(e) => set('grossWeightT', Number(e.target.value))} />
          </Field>
          <Field label="Portata (kg)" error={errors.capacityKg}>
            <Input type="number" value={draft.capacityKg} onChange={(e) => set('capacityKg', Number(e.target.value))} />
          </Field>
          <Field label="Volume (m³)">
            <Input type="number" step="0.5" value={draft.capacityM3} onChange={(e) => set('capacityM3', Number(e.target.value))} />
          </Field>
        </div>
      </div>

      <div>
        <p className="text-[13px] uppercase tracking-wide text-subtle font-medium mb-2">Alimentazione</p>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Carburante">
            <Select value={draft.fuelType} onChange={(e) => set('fuelType', e.target.value as FuelType)}>
              {Object.entries(FUEL_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </Select>
          </Field>
          <Field label="Consumo (km/l)" error={errors.consumptionKmPerL}>
            <Input type="number" step="0.1" value={draft.consumptionKmPerL} onChange={(e) => set('consumptionKmPerL', Number(e.target.value))} />
          </Field>
          <Field label="Serbatoio (l)">
            <Input type="number" value={draft.tankLiters} onChange={(e) => set('tankLiters', Number(e.target.value))} />
          </Field>
        </div>
      </div>

      <Switch
        checked={draft.hazmat}
        onChange={(value) => set('hazmat', value)}
        label="Abilitato al trasporto di merci pericolose (ADR)"
      />
    </div>
  )
}
