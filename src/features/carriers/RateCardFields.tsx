import { Field, Input } from '@/components/ui'
import type { RateCardDraft } from './rateCardDraft'

export interface RateCardFieldsProps {
  draft: RateCardDraft
  onChange: (patch: Partial<RateCardDraft>) => void
}

/**
 * I parametri del listino: validità, soglie e voci accessorie. **Nessuna costante nel codice**: il
 * foglio documenta che alcune voci stanno in fattura e non nell'offerta, quindi cambiano da un
 * vettore all'altro. Una voce lasciata **vuota** vuol dire «non nota» — esce dall'imponibile e il
 * confronto lo dice — mentre **0** vuol dire «non applicata».
 */
export function RateCardFields({ draft, onChange }: RateCardFieldsProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
        <Field label="Valido dal">
          <Input
            type="date"
            value={draft.validFrom}
            onChange={(event) => onChange({ validFrom: event.target.value })}
          />
        </Field>
        <Field label="Valido fino al" hint="Facoltativo: la scadenza dichiarata dall’offerta">
          <Input
            type="date"
            value={draft.validUntil}
            onChange={(event) => onChange({ validUntil: event.target.value })}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Fine forfait (kg)">
          <Input
            inputMode="decimal"
            value={draft.flatRateMaxKg}
            onChange={(event) => onChange({ flatRateMaxKg: event.target.value })}
          />
        </Field>
        <Field label="Fine 2ª fascia (kg)">
          <Input
            inputMode="decimal"
            value={draft.secondBandMaxKg}
            onChange={(event) => onChange({ secondBandMaxKg: event.target.value })}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 tablet:grid-cols-3 gap-3">
        <Field label="Carburante (%)" hint="Sul solo trasporto">
          <Input
            inputMode="decimal"
            value={draft.fuelSurchargePercent}
            placeholder="Non nota"
            onChange={(event) => onChange({ fuelSurchargePercent: event.target.value })}
          />
        </Field>
        <Field label="Diritto DDT (€)">
          <Input
            inputMode="decimal"
            value={draft.ddtFee}
            placeholder="Non nota"
            onChange={(event) => onChange({ ddtFee: event.target.value })}
          />
        </Field>
        <Field label="Assicurazione (€/kg)">
          <Input
            inputMode="decimal"
            value={draft.insurancePerKg}
            placeholder="Non nota"
            onChange={(event) => onChange({ insurancePerKg: event.target.value })}
          />
        </Field>
        <Field label="Contrassegno (€)">
          <Input
            inputMode="decimal"
            value={draft.cashOnDeliveryFee}
            placeholder="Non nota"
            onChange={(event) => onChange({ cashOnDeliveryFee: event.target.value })}
          />
        </Field>
        <Field label="IVA (%)">
          <Input
            inputMode="decimal"
            value={draft.vatPercent}
            onChange={(event) => onChange({ vatPercent: event.target.value })}
          />
        </Field>
      </div>
      <p className="text-[13px] text-subtle">
        Vuoto vuol dire «non nota», zero vuol dire «non applicata»: una voce non nota esce
        dall’imponibile e il confronto lo segnala.
      </p>
    </div>
  )
}
