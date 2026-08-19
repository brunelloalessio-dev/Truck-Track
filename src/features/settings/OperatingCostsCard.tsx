import { Card, CardBody, CardHeader, Field, NumberInput, Switch } from '@/components/ui'
import { companySettingsRepo } from '@/db/repositories'
import { reportFailure } from '@/app/errors'
import type { CompanySettings } from '@/entities/pricing'

const SAVE_FAILED = 'Non è stato possibile salvare i costi operativi.'

export interface OperatingCostsCardProps {
  rates: CompanySettings
  companyName: string
}

/**
 * Le tariffe operative **di un'azienda**: vedi `FuelPricesCard`, stessa separazione e stesso
 * motivo. Un'azienda che paga i propri autisti 26 € l'ora non deve imporre quella cifra a chi
 * condivide l'archivio.
 */
export function OperatingCostsCard({ rates, companyName }: OperatingCostsCardProps) {
  const update = (patch: Partial<Omit<CompanySettings, 'companyId'>>) => {
    void companySettingsRepo.update(rates.companyId, patch).catch(reportFailure(SAVE_FAILED))
  }

  return (
    <Card>
      <CardHeader
        title="Costi operativi"
        subtitle={`Di ${companyName} — applicati ai mezzi che non hanno un valore proprio`}
      />
      <CardBody className="space-y-4">
        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
          <Field label="Costo autista" hint="€/ora, se non specificato sul mezzo">
            <NumberInput
              value={rates.defaultDriverCostPerHour}
              onCommit={(value) => update({ defaultDriverCostPerHour: value })}
            />
          </Field>
          <Field label="Pedaggi stimati" hint="€/km sulle tratte a pedaggio">
            <NumberInput
              value={rates.tollPerKm}
              onCommit={(value) => update({ tollPerKm: value })}
            />
          </Field>
        </div>
        <Switch
          checked={rates.avoidTolls}
          onChange={(value) => update({ avoidTolls: value })}
          label="Evita le strade a pedaggio nel calcolo dell'itinerario"
        />
      </CardBody>
    </Card>
  )
}
