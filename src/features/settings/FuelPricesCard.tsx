import { Card, CardBody, CardHeader, Field, NumberInput } from '@/components/ui'
import { FUEL_LABELS } from '@/entities/vehicleTypes'
import { settingsRepo } from '@/db/repositories'
import { reportFailure } from '@/app/errors'
import type { FuelType, Settings } from '@/entities/types'

export function FuelPricesCard({ settings }: { settings: Settings }) {
  const update = (fuel: FuelType, value: number) => {
    void settingsRepo
      .update({ fuelPrices: { ...settings.fuelPrices, [fuel]: value } })
      .catch(reportFailure('Non è stato possibile salvare il prezzo del carburante.'))
  }

  return (
    <Card>
      <CardHeader
        title="Prezzi carburante"
        subtitle="Usati per convertire i chilometri percorsi in euro"
      />
      <CardBody>
        <div className="grid grid-cols-2 tablet:grid-cols-3 gap-3">
          {(Object.keys(FUEL_LABELS) as FuelType[]).map((fuel) => (
            <Field
              key={fuel}
              label={FUEL_LABELS[fuel]}
              hint={fuel === 'electric' ? '€/kWh' : '€/litro'}
            >
              <NumberInput
                value={settings.fuelPrices[fuel]}
                onCommit={(value) => update(fuel, value)}
              />
            </Field>
          ))}
        </div>
      </CardBody>
    </Card>
  )
}
