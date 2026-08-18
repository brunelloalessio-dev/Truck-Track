import { Field, Input, Textarea } from '@/components/ui'
import type { VehicleFormApi } from './useVehicleForm'

export function VehicleFormCosts({ form }: { form: VehicleFormApi }) {
  const { register, formState } = form
  const { errors } = formState

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 tablet:grid-cols-3 gap-3">
        <Field
          label="Costo extra (€/km)"
          hint="Pneumatici, usura, manutenzione"
          error={errors.costPerKmExtra?.message}
        >
          <Input
            type="number"
            step="0.01"
            {...register('costPerKmExtra', { valueAsNumber: true })}
          />
        </Field>
        <Field label="Costo fisso (€/viaggio)" error={errors.fixedCostPerTrip?.message}>
          <Input
            type="number"
            step="1"
            {...register('fixedCostPerTrip', { valueAsNumber: true })}
          />
        </Field>
        <Field label="Costo autista (€/h)" error={errors.driverCostPerHour?.message}>
          <Input
            type="number"
            step="0.5"
            {...register('driverCostPerHour', { valueAsNumber: true })}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
        <Field label="Scadenza revisione" error={errors.revisionDue?.message}>
          <Input type="date" {...register('revisionDue')} />
        </Field>
        <Field label="Scadenza assicurazione" error={errors.insuranceDue?.message}>
          <Input type="date" {...register('insuranceDue')} />
        </Field>
      </div>

      {/* Il campo esisteva nel modello dati ma non aveva interfaccia: si salvava sempre vuoto. */}
      <Field label="Note">
        <Textarea {...register('notes')} placeholder="Annotazioni sul mezzo" />
      </Field>
    </div>
  )
}
