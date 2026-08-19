import { History } from 'lucide-react'
import { Button, Field, NumberInput } from '@/components/ui'
import { FUEL_LABELS } from '@/entities/vehicleTypes'
import { fuelPriceRepo } from '@/db/repositories'
import { priceInForce } from '@/services/fuelPrices'
import { reportFailure } from '@/app/errors'
import { dateShort } from '@/lib/format'
import { todayIso } from '@/lib/day'
import type { FuelPrice } from '@/entities/pricing'
import type { FuelType, ID } from '@/entities/types'

export interface FuelPriceFieldProps {
  companyId: ID
  fuelType: FuelType
  prices: FuelPrice[]
  onOpenHistory: () => void
}

/**
 * Il prezzo in vigore di un carburante, con **da quando** vale.
 *
 * La data non è un ornamento: è la differenza fra «il gasolio costa 1,75» e «il gasolio costa 1,75
 * dal 12 marzo», e solo la seconda spiega perché un viaggio di febbraio costa un'altra cifra.
 *
 * Scrivere qui un numero **crea una voce datata a oggi**, non modifica quella vecchia: i viaggi
 * già chiusi restano al prezzo che avevano. Chi deve correggere il passato passa dallo storico.
 */
export function FuelPriceField({
  companyId,
  fuelType,
  prices,
  onOpenHistory,
}: FuelPriceFieldProps) {
  const today = todayIso()
  const current = priceInForce(prices, fuelType, today)
  const unit = fuelType === 'electric' ? '€/kWh' : '€/litro'

  return (
    <Field
      label={FUEL_LABELS[fuelType]}
      hint={current ? `${unit} · dal ${dateShort(current.validFrom)}` : `${unit} · non impostato`}
    >
      <div className="flex items-center gap-1.5">
        <NumberInput
          value={current?.price ?? 0}
          onCommit={(value) =>
            void fuelPriceRepo
              .setPrice(companyId, fuelType, value, today)
              .catch(reportFailure('Non è stato possibile salvare il prezzo del carburante.'))
          }
        />
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Storico dei prezzi — ${FUEL_LABELS[fuelType]}`}
          onClick={onOpenHistory}
        >
          <History size={15} />
        </Button>
      </div>
    </Field>
  )
}
