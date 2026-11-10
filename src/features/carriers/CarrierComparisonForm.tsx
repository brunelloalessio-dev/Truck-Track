import { Field, Input, Select, Switch } from '@/components/ui'
import { RegionSelect } from '@/components/RegionSelect'
import type { Carrier } from '@/entities/carrier'
import type { Vehicle } from '@/entities/types'

export interface CarrierComparisonFormProps {
  carriers: Carrier[]
  carrierId: string | undefined
  onCarrierChange: (id: string) => void
  vehicles: Vehicle[]
  vehicleId: string | undefined
  onVehicleChange: (id: string) => void
  weightText: string
  onWeightChange: (value: string) => void
  cashOnDelivery: boolean
  onCashOnDeliveryChange: (value: boolean) => void
  region: string | undefined
  onRegionChange: (region: string | undefined) => void
  kmValue: string
  onKmChange: (value: string) => void
  hoursValue: string
  onHoursChange: (value: string) => void
  tollText: string
  onTollChange: (value: string) => void
  /** Come si sono ottenuti chilometri e ore: lo dice sotto i campi, perché non sono la stessa cosa. */
  legNote: string
}

/**
 * I campi del confronto: località (già nella tappa), peso, contrassegno, mezzo — più i tre numeri
 * che il foglio ha sempre avuto e il prodotto precompila: chilometri, ore, pedaggio.
 *
 * Solo presentazione: lo stato sta in `useCarrierComparison`. Il vettore si sceglie solo quando ce
 * n'è più d'uno (decisione 2 dello Step 19).
 */
export function CarrierComparisonForm(props: CarrierComparisonFormProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
        <Field label="Peso (kg)">
          <Input
            inputMode="decimal"
            value={props.weightText}
            onChange={(event) => props.onWeightChange(event.target.value)}
          />
        </Field>
        <Field
          label="Regione di destinazione"
          hint={props.region === undefined ? 'Il luogo non ne ha una: scegli' : undefined}
        >
          <RegionSelect
            value={props.region}
            onChange={props.onRegionChange}
            emptyLabel="Da scegliere"
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
        <Field label="Mezzo proprio">
          <Select
            value={props.vehicleId ?? ''}
            onChange={(event) => props.onVehicleChange(event.target.value)}
          >
            {props.vehicles.length === 0 && <option value="">Nessun mezzo</option>}
            {props.vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.name}
              </option>
            ))}
          </Select>
        </Field>
        {props.carriers.length > 1 && (
          <Field label="Vettore">
            <Select
              value={props.carrierId ?? ''}
              onChange={(event) => props.onCarrierChange(event.target.value)}
            >
              {props.carriers.map((carrier) => (
                <option key={carrier.id} value={carrier.id}>
                  {carrier.name}
                </option>
              ))}
            </Select>
          </Field>
        )}
      </div>

      <Switch
        checked={props.cashOnDelivery}
        onChange={props.onCashOnDeliveryChange}
        label="Con contrassegno"
      />

      {/* Tre numeri brevi con etichette brevi, che si leggono confrontandoli: l'eccezione alla
          colonna singola che le _Regole grafiche_ ammettono. */}
      <div className="grid grid-cols-2 tablet:grid-cols-3 gap-3">
        <Field label="Chilometri">
          <Input
            inputMode="decimal"
            value={props.kmValue}
            onChange={(event) => props.onKmChange(event.target.value)}
          />
        </Field>
        <Field label="Ore di guida">
          <Input
            inputMode="decimal"
            value={props.hoursValue}
            onChange={(event) => props.onHoursChange(event.target.value)}
          />
        </Field>
        <Field label="Pedaggio (€)">
          <Input
            inputMode="decimal"
            value={props.tollText}
            placeholder="Stima"
            onChange={(event) => props.onTollChange(event.target.value)}
          />
        </Field>
      </div>
      <p className="text-[13px] text-subtle">{props.legNote}</p>
    </div>
  )
}
