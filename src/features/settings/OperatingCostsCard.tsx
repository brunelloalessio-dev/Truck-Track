import { Card, CardBody, CardHeader, Field, NumberInput, Switch } from '@/components/ui'
import { companySettingsRepo } from '@/db/repositories'
import { reportFailure } from '@/app/errors'
import type { CompanyKind } from '@/entities/company'
import {
  MAX_MAX_DAY_HOURS,
  MIN_MAX_DAY_HOURS,
  maxDayHoursOf,
  type CompanySettings,
} from '@/entities/pricing'

const SAVE_FAILED = 'Non è stato possibile salvare i costi operativi.'

export interface OperatingCostsCardProps {
  rates: CompanySettings
  companyName: string
  /** Di che specie è il titolare. **Arriva da fuori**: vedi il commento del componente. */
  kind: CompanyKind
}

/**
 * Le tariffe operative **di un titolare**: vedi `FuelPricesCard`, stessa separazione e stesso
 * motivo. Un'azienda che paga i propri autisti 26 € l'ora non deve imporre quella cifra a chi
 * condivide l'archivio.
 *
 * **Il costo autista non si mostra a un garage**, e non è solo una questione di parole: nessuno
 * paga sé stesso per guidare, e `computeCost` lo spegne comunque con `PERSONAL_COST_ITEMS`. Un
 * campo salvabile ma senza effetto sul conto è peggio di un campo assente — si compila, e poi il
 * costo non cambia. **I pedaggi restano**: un'autostrada la paga anche chi va in vacanza.
 *
 * **La specie arriva come proprietà e non da un hook**, così questo componente resta ciò che è
 * adesso — presentazionale, senza letture proprie. `SettingsPage` ha già il titolare attivo in
 * mano, e leggerlo due volte sarebbe due sorgenti per lo stesso dato.
 */
export function OperatingCostsCard({ rates, companyName, kind }: OperatingCostsCardProps) {
  const personal = kind === 'personal'

  const update = (patch: Partial<Omit<CompanySettings, 'companyId'>>) => {
    void companySettingsRepo.update(rates.companyId, patch).catch(reportFailure(SAVE_FAILED))
  }

  return (
    <Card>
      <CardHeader
        title="Costi operativi"
        subtitle={
          personal
            ? // Senza il costo autista resta solo una tariffa di titolare, che non ripiega su
              // nulla: «applicati ai mezzi che non hanno un valore proprio» descriverebbe un
              // meccanismo che qui non c'è.
              `Di ${companyName} — i pedaggi e come si calcola l'itinerario`
            : `Di ${companyName} — applicati ai mezzi che non hanno un valore proprio`
        }
      />
      <CardBody className="space-y-4">
        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
          {!personal && (
            <Field label="Costo autista" hint="€/ora, se non specificato sul mezzo">
              <NumberInput
                value={rates.defaultDriverCostPerHour}
                onCommit={(value) => update({ defaultDriverCostPerHour: value })}
              />
            </Field>
          )}
          <Field label="Pedaggi stimati" hint="€/km sulle tratte a pedaggio">
            <NumberInput
              value={rates.tollPerKm}
              onCommit={(value) => update({ tollPerKm: value })}
            />
          </Field>
          {!personal && (
            <Field
              label="Limite ore della giornata"
              hint="Oltre, il confronto col vettore avvisa che serve un pernottamento"
            >
              <NumberInput
                value={maxDayHoursOf(rates)}
                onCommit={(value) => {
                  // Un valore fuori scala non si salva: a fine digitazione il campo torna all'ultimo valido.
                  if (value >= MIN_MAX_DAY_HOURS && value <= MAX_MAX_DAY_HOURS) {
                    update({ maxDayHours: value })
                  }
                }}
              />
            </Field>
          )}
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
