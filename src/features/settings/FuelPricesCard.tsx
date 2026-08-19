import { useState } from 'react'
import { Card, CardBody, CardHeader } from '@/components/ui'
import { FUEL_TYPES } from '@/db/repositories'
import { FuelPriceField } from './FuelPriceField'
import { FuelPriceHistoryDialog } from './FuelPriceHistoryDialog'
import type { FuelPrice } from '@/entities/pricing'
import type { FuelType, ID } from '@/entities/types'

export interface FuelPricesCardProps {
  companyId: ID
  companyName: string
  prices: FuelPrice[]
}

/**
 * I prezzi dei carburanti **di un'azienda**.
 *
 * Prima erano una riga sola per tutte, e la seconda azienda a salvare sovrascriveva la prima senza
 * dirlo — [D33](../../../docs/work-plan/00-decisioni-tecniche.md). Il nome dell'azienda sta nel
 * sottotitolo perché questa scheda cambia contenuto quando si cambia azienda dalla barra in alto,
 * e senza quel nome il cambiamento sembrerebbe un dato che si muove da solo.
 */
export function FuelPricesCard({ companyId, companyName, prices }: FuelPricesCardProps) {
  const [openFor, setOpenFor] = useState<FuelType | null>(null)

  return (
    <Card>
      <CardHeader
        title="Prezzi carburante"
        subtitle={`Di ${companyName} — ogni viaggio si valorizza al prezzo della sua data`}
      />
      <CardBody>
        {/* Due colonne **anche su telefono**: è l'eccezione dichiarata di `CLAUDE.md`, che cita i
            prezzi dei carburanti per nome. Non è densità — sono valori che si leggono
            confrontandoli fra loro, e una colonna sola allontanerebbe il gasolio dalla benzina
            proprio dove vanno guardati insieme. Le cinque etichette entrano tutte su una riga,
            quindi la condizione che l'eccezione pone è soddisfatta. */}
        <div className="grid grid-cols-2 gap-3">
          {FUEL_TYPES.map((fuel) => (
            <FuelPriceField
              key={fuel}
              companyId={companyId}
              fuelType={fuel}
              prices={prices}
              onOpenHistory={() => setOpenFor(fuel)}
            />
          ))}
        </div>
      </CardBody>

      {/* La finestra si monta solo quando serve: senza, resterebbero cinque dialoghi nel documento
          con il proprio stato, e la data digitata in uno ricomparirebbe aprendo un altro. */}
      {openFor && (
        <FuelPriceHistoryDialog
          open
          onClose={() => setOpenFor(null)}
          companyId={companyId}
          fuelType={openFor}
          prices={prices}
        />
      )}
    </Card>
  )
}
