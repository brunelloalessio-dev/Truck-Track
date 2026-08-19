import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button, Dialog, Field, Input, NumberInput, useConfirm } from '@/components/ui'
import { FUEL_LABELS } from '@/entities/vehicleTypes'
import { fuelPriceRepo } from '@/db/repositories'
import { priceHistory } from '@/services/fuelPrices'
import { reportFailure } from '@/app/errors'
import { dateShort, euro } from '@/lib/format'
import { todayIso } from '@/lib/day'
import type { FuelPrice } from '@/entities/pricing'
import type { FuelType, ID } from '@/entities/types'

export interface FuelPriceHistoryDialogProps {
  open: boolean
  onClose: () => void
  companyId: ID
  fuelType: FuelType
  prices: FuelPrice[]
}

const SAVE_FAILED = 'Non è stato possibile salvare il prezzo.'

/**
 * Lo storico di un carburante: che cosa è costato, e da quando.
 *
 * **Un prezzo non si corregge, se ne aggiunge uno nuovo con la sua data.** È la forma che rende
 * onesti i consuntivi: riscrivere il numero di gennaio cambierebbe il costo di ogni viaggio di
 * gennaio, che è precisamente il difetto che questa tabella esiste per togliere. L'unico caso in
 * cui una riga si sovrascrive è **lo stesso giorno**, e lo decide `fuelPriceRepo.setPrice`: chi
 * ricorregge un numero appena inserito sta rimediando a una battitura, non registrando un secondo
 * rincaro.
 */
export function FuelPriceHistoryDialog({
  open,
  onClose,
  companyId,
  fuelType,
  prices,
}: FuelPriceHistoryDialogProps) {
  const confirm = useConfirm()
  const [validFrom, setValidFrom] = useState(todayIso())
  const [price, setPrice] = useState(0)
  const history = priceHistory(prices, fuelType)
  const unit = fuelType === 'electric' ? '€/kWh' : '€/litro'

  const add = () => {
    void fuelPriceRepo
      .setPrice(companyId, fuelType, price, validFrom)
      .catch(reportFailure(SAVE_FAILED))
  }

  /**
   * **Togliere un prezzo cambia il costo di viaggi già chiusi**, e per questo si conferma.
   *
   * È l'unica cancellazione di questa applicazione che riscrive numeri del passato: senza quella
   * voce `priceAt` ne sceglie un'altra per le stesse date, e i totali dei mesi che copriva si
   * spostano senza che nulla lo segnali. È esattamente il difetto che questo blocco esiste per
   * togliere — lasciarlo rientrare da un'icona di cestino sarebbe la beffa.
   */
  const remove = async (entry: FuelPrice) => {
    const confirmed = await confirm({
      title: `Eliminare il prezzo dal ${dateShort(entry.validFrom)}?`,
      description:
        'I viaggi valorizzati con questo prezzo passeranno al più vicino che resta, e i totali dei mesi che copriva cambieranno.',
      confirmLabel: 'Elimina prezzo',
      tone: 'danger',
    })
    if (!confirmed) return
    await fuelPriceRepo.remove(entry.id)
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Storico prezzi — ${FUEL_LABELS[fuelType]}`}
      description="Ogni viaggio si valorizza al prezzo in vigore alla sua data"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Chiudi
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 tablet:grid-cols-[1fr_1fr_auto] gap-3 tablet:items-end">
          <Field label="In vigore dal">
            <Input
              type="date"
              value={validFrom}
              onChange={(event) => setValidFrom(event.target.value)}
            />
          </Field>
          <Field label="Prezzo" hint={unit}>
            <NumberInput value={price} onCommit={setPrice} />
          </Field>
          <Button variant="primary" onClick={add} disabled={validFrom === ''}>
            Aggiungi
          </Button>
        </div>

        {history.length === 0 ? (
          <p className="text-[15px] text-muted">
            Nessun prezzo registrato: i viaggi di questa azienda non hanno un costo di carburante
            finché non ne inserisci uno.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {history.map((entry, index) => (
              <li
                key={entry.id}
                /* La riga di un elenco sta a `h-9` — [D30] — ma sotto `touch:` contiene un
                   pulsante da 44 px: senza crescere anche lei, due pulsanti adiacenti si
                   sovrappongono di 2 px e quello sopra torna sotto misura senza che nulla lo
                   segnali. È lo stesso rimedio che la riga dello `Switch` già applica. */
                className="flex items-center justify-between gap-3 h-9 touch:h-11 px-2.5 rounded-xl border border-border bg-surface-2/40"
              >
                <span className="text-[15px] tnum">{dateShort(entry.validFrom)}</span>
                <span className="flex items-center gap-2">
                  <span className="text-[15px] tnum font-medium">{euro(entry.price)}</span>
                  {/* La voce in cima è quella in vigore oggi, e dirlo qui costa una parola: senza,
                      un elenco di date lascia a chi legge il compito di confrontarle con oggi. */}
                  {index === 0 && <span className="text-[13px] text-subtle">in vigore</span>}
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Elimina il prezzo dal ${dateShort(entry.validFrom)}`}
                    onClick={() =>
                      void remove(entry).catch(
                        reportFailure('Non è stato possibile eliminare il prezzo.'),
                      )
                    }
                  >
                    <Trash2 size={14} />
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        )}

        <p className="text-[13px] text-subtle leading-relaxed">
          Un viaggio precedente al prezzo più vecchio di questo elenco si valorizza con quel prezzo:
          è il più vicino nel tempo fra quelli conosciuti. Il prezzo di oggi non si applica
          all'indietro, e lo storico non si riscrive da solo.
        </p>
      </div>
    </Dialog>
  )
}
