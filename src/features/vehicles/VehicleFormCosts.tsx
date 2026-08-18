import { Field, Input } from '@/components/ui'
import type { VehicleFormState } from './useVehicleForm'

export function VehicleFormCosts({ form }: { form: VehicleFormState }) {
  const { draft, set } = form

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <Field label="Costo extra (€/km)" hint="Pneumatici, usura, manutenzione">
          <Input type="number" step="0.01" value={draft.costPerKmExtra} onChange={(e) => set('costPerKmExtra', Number(e.target.value))} />
        </Field>
        <Field label="Costo fisso (€/viaggio)">
          <Input type="number" step="1" value={draft.fixedCostPerTrip} onChange={(e) => set('fixedCostPerTrip', Number(e.target.value))} />
        </Field>
        <Field label="Costo autista (€/h)">
          <Input type="number" step="0.5" value={draft.driverCostPerHour} onChange={(e) => set('driverCostPerHour', Number(e.target.value))} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Scadenza revisione">
          <Input type="date" value={draft.revisionDue ?? ''} onChange={(e) => set('revisionDue', e.target.value)} />
        </Field>
        <Field label="Scadenza assicurazione">
          <Input type="date" value={draft.insuranceDue ?? ''} onChange={(e) => set('insuranceDue', e.target.value)} />
        </Field>
      </div>
    </div>
  )
}
