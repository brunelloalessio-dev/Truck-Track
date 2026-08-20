import { Field, NumberInput } from '@/components/ui'
import { FUEL_LABELS } from '@/entities/vehicleTypes'
import { fuelPriceRepo } from '@/db/repositories'
import { priceInForce } from '@/services/fuelPrices'
import { reportFailure } from '@/app/errors'
import { todayIso } from '@/lib/day'
import { fuelTypesInUse } from './fuelTypesInUse'
import { SetupNav } from './SetupNav'
import { SetupStepLayout } from './SetupStepLayout'
import { FuelArt } from './art/FuelArt'
import type { FuelPrice } from '@/entities/pricing'
import type { Vehicle } from '@/entities/types'

export interface FuelPricesStepProps {
  companyId: string
  vehicles: Vehicle[]
  prices: FuelPrice[]
  onNext: () => void
  onBack: () => void
}

/**
 * Passo 4 — quanto costa un pieno, davvero.
 *
 * **Saltabile**, e per una ragione che va detta invece che nascosta: un titolare nasce già con i
 * prezzi predefiniti, scritti da `initialPricing` dentro la stessa transazione che lo crea. Sono
 * numeri **nostri**, non suoi, e ogni costo che l'applicazione mostrerà poggia su di loro.
 *
 * **Si chiedono solo i carburanti che la flotta compra**, con il criterio di `fuelTypesInUse`:
 * chiedere tutti e cinque i prezzi a chi ha un'auto sola sarebbe chiedere quattro numeri che
 * nessun conto userà. La schermata delle impostazioni li tiene comunque tutti.
 *
 * **Il salvataggio è immediato**, come nelle impostazioni: scrivere qui un numero sostituisce la
 * voce di oggi invece di accodargliene una — `initialPricing` ha appena scritto la propria, datata
 * oggi — quindi non resta uno scaglione con il valore predefinito. È il comportamento voluto: un
 * predefinito mai visto da nessuno non è un pezzo di storia da conservare.
 */
export function FuelPricesStep({
  companyId,
  vehicles,
  prices,
  onNext,
  onBack,
}: FuelPricesStepProps) {
  const today = todayIso()
  const used = fuelTypesInUse(vehicles)

  return (
    <SetupStepLayout
      art={<FuelArt />}
      title="Quanto paghi il pieno"
      description="I prezzi valgono da oggi: i viaggi che registrerai useranno questi, e correggendoli in futuro lo storico resta al prezzo che aveva."
      footnote="Puoi saltare: restano i valori proposti, e si correggono quando vuoi dalle impostazioni. Quello che scrivi qui è già salvato, quindi «Salta» non annulla niente."
    >
      {/* Due colonne anche su telefono: sono numeri brevi con etichetta breve, ed è l'eccezione
          già dichiarata in CLAUDE.md — i prezzi dei carburanti sono citati per nome. */}
      <div className="grid grid-cols-2 gap-3">
        {used.map((fuelType, index) => {
          const current = priceInForce(prices, fuelType, today)
          return (
            <Field
              key={fuelType}
              label={FUEL_LABELS[fuelType]}
              hint={fuelType === 'electric' ? '€/kWh' : '€/litro'}
            >
              <NumberInput
                // Come ogni altro passo, il primo campo prende il fuoco: cambiando passo il
                // documento non si ricarica, quindi senza questo chi naviga da tastiera resterebbe
                // fermo dov'era sul passo precedente.
                autoFocus={index === 0}
                value={current?.price ?? 0}
                onCommit={(value) =>
                  void fuelPriceRepo
                    .setPrice(companyId, fuelType, value, today)
                    .catch(reportFailure('Non è stato possibile salvare il prezzo del carburante.'))
                }
              />
            </Field>
          )
        })}
      </div>

      <SetupNav onBack={onBack} onSkip={onNext} onConfirm={onNext} confirmLabel="Continua" />
    </SetupStepLayout>
  )
}
