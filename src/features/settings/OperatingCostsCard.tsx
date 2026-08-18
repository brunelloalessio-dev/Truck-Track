import { Card, CardBody, CardHeader, Field, NumberInput, Switch } from '@/components/ui'
import { settingsRepo } from '@/db/repositories'
import type { Settings } from '@/entities/types'

export function OperatingCostsCard({ settings }: { settings: Settings }) {
  return (
    <Card>
      <CardHeader title="Costi operativi" subtitle="Valori predefiniti applicati a tutti i mezzi" />
      <CardBody className="space-y-4">
        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
          <Field label="Costo autista" hint="€/ora, se non specificato sul mezzo">
            <NumberInput
              value={settings.defaultDriverCostPerHour}
              onCommit={(value) => void settingsRepo.update({ defaultDriverCostPerHour: value })}
            />
          </Field>
          <Field label="Pedaggi stimati" hint="€/km sulle tratte a pedaggio">
            <NumberInput
              value={settings.tollPerKm}
              onCommit={(value) => void settingsRepo.update({ tollPerKm: value })}
            />
          </Field>
        </div>
        <Switch
          checked={settings.avoidTolls}
          onChange={(value) => void settingsRepo.update({ avoidTolls: value })}
          label="Evita le strade a pedaggio nel calcolo dell'itinerario"
        />
      </CardBody>
    </Card>
  )
}
