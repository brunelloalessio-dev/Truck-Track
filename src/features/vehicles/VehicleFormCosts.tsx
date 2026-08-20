import { Field, Input, Textarea } from '@/components/ui'
import type { VehicleFormApi } from './useVehicleForm'

export interface VehicleFormCostsProps {
  form: VehicleFormApi
  /** Il titolare è un garage personale: la specie la legge `VehicleFormDialog`, una volta sola. */
  personal: boolean
}

export function VehicleFormCosts({ form, personal }: VehicleFormCostsProps) {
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
        {/* **Le due voci che un garage non paga spariscono, ma restano obbligatorie nello schema.**
            Nessuno paga sé stesso per guidare e non esiste una missione da aprire, quindi chiederle
            sarebbe chiedere un numero che non esiste. Renderle facoltative in `vehicleDraftSchema`
            sarebbe però la correzione sbagliata: `requiredNumber` le pretende, e un campo
            obbligatorio **invisibile** produce un «Crea mezzo» che non fa nulla in silenzio — il
            salto alla scheda dell'errore lo decide `tabOfField`, e su un campo nascosto non c'è
            nessuna scheda dove il messaggio possa comparire. È il difetto che il commento in
            `VehicleFormDialog.tsx` racconta per esteso. Restano quindi compilate dai predefiniti, e
            `cleaned()` le porta a zero sulla **specie** del titolare. */}
        {!personal && (
          <Field label="Costo fisso (€/viaggio)" error={errors.fixedCostPerTrip?.message}>
            <Input
              type="number"
              step="1"
              {...register('fixedCostPerTrip', { valueAsNumber: true })}
            />
          </Field>
        )}
        {!personal && (
          <Field label="Costo autista (€/h)" error={errors.driverCostPerHour?.message}>
            <Input
              type="number"
              step="0.5"
              {...register('driverCostPerHour', { valueAsNumber: true })}
            />
          </Field>
        )}
      </div>

      {/* Le due scadenze non si compilano più qui — [D23]. Erano due date senza storia e senza
          importo: fatta la revisione, la data andava riscritta a mano e quella vecchia si perdeva.
          Ora sono righe del registro, e si creano dalla zona Manutenzioni. */}

      {/* Il campo esisteva nel modello dati ma non aveva interfaccia: si salvava sempre vuoto. */}
      <Field label="Note">
        <Textarea {...register('notes')} placeholder="Annotazioni sul mezzo" />
      </Field>
    </div>
  )
}
