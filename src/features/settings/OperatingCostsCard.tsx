import { Card, CardBody, CardHeader, Field, Input, Switch } from '@/components/ui'
import { settingsRepo } from '@/db/repositories'
import type { Settings } from '@/entities/types'

export function OperatingCostsCard({ settings }: { settings: Settings }) {
  return (
    <Card>
      <CardHeader title="Costi operativi" subtitle="Valori predefiniti applicati a tutti i mezzi" />
      <CardBody className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Costo autista" hint="€/ora, se non specificato sul mezzo">
            <Input
              type="number"
              step="0.5"
              value={settings.defaultDriverCostPerHour}
              onChange={(event) =>
                void settingsRepo.update({ defaultDriverCostPerHour: Number(event.target.value) })
              }
            />
          </Field>
          <Field label="Pedaggi stimati" hint="€/km sulle tratte a pedaggio">
            <Input
              type="number"
              step="0.01"
              value={settings.tollPerKm}
              onChange={(event) => void settingsRepo.update({ tollPerKm: Number(event.target.value) })}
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
