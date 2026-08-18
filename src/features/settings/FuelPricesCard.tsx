import { Card, CardBody, CardHeader, Field, Input } from '@/components/ui'
import { FUEL_LABELS } from '@/entities/vehicleTypes'
import { settingsRepo } from '@/db/repositories'
import type { FuelType, Settings } from '@/entities/types'

export function FuelPricesCard({ settings }: { settings: Settings }) {
  const update = (fuel: FuelType, value: number) => {
    void settingsRepo.update({ fuelPrices: { ...settings.fuelPrices, [fuel]: value } })
  }

  return (
    <Card>
      <CardHeader
        title="Prezzi carburante"
        subtitle="Usati per convertire i chilometri percorsi in euro"
      />
      <CardBody>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {(Object.keys(FUEL_LABELS) as FuelType[]).map((fuel) => (
            <Field key={fuel} label={FUEL_LABELS[fuel]} hint={fuel === 'electric' ? '€/kWh' : '€/litro'}>
              <Input
                type="number"
                step="0.01"
                value={settings.fuelPrices[fuel]}
                onChange={(event) => update(fuel, Number(event.target.value))}
              />
            </Field>
          ))}
        </div>
      </CardBody>
    </Card>
  )
}
