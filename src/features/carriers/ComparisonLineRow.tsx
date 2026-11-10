import { Badge } from '@/components/ui'
import { cn } from '@/lib/cn'
import { euro } from '@/lib/format'
import { extraText, LINE_LABELS, UNAVAILABLE_TEXT } from './carrierComparisonText'
import type { ComparisonLine } from '@/services/carrierComparison'

export interface ComparisonLineRowProps {
  line: ComparisonLine
  /** Solo sulla riga del vettore: l'IVA e il totale fatturato, accanto all'imponibile. */
  vat?: { vat: number; gross: number }
  /** Aspetta ancora i listini: non si dice «nessun listino» a chi ce l'ha. */
  loading?: boolean
}

/**
 * Una delle tre righe del confronto. **Il numero in evidenza è l'imponibile**, perché è su quello
 * che si confronta; per il vettore l'IVA e il totale stanno subito sotto, dichiarati. Chi conviene
 * si distingue per **peso e bordo**, non per colore: il colore in questo progetto dice uno stato.
 */
export function ComparisonLineRow({ line, vat, loading }: ComparisonLineRowProps) {
  return (
    <li
      className={cn(
        'rounded-xl border p-3 min-w-0',
        line.cheapest ? 'border-primary bg-primary-soft' : 'border-border bg-surface',
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className={cn('text-[15px]', line.cheapest ? 'font-semibold' : 'font-medium')}>
          {LINE_LABELS[line.key]}
        </p>
        {line.cost !== null ? (
          <p className="text-[16px] font-semibold tnum">
            {line.partial && <span className="font-medium text-muted">almeno </span>}
            {euro(line.cost)}
            <span className="text-[13px] font-medium text-subtle"> imponibile</span>
          </p>
        ) : (
          <p className="text-[14px] text-muted">
            {loading
              ? 'Lettura del listino…'
              : line.unavailable && UNAVAILABLE_TEXT[line.unavailable]}
          </p>
        )}
      </div>

      {line.cost !== null && (
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted tnum">
          {line.costPerKg !== null && <span>{euro(line.costPerKg)} al kg</span>}
          {vat && (
            <span>
              IVA {euro(vat.vat)} · totale {euro(vat.gross)}
            </span>
          )}
          {line.cheapest && <Badge tone="primary">Conviene</Badge>}
          {line.overCapacity && <Badge tone="warn">Oltre portata</Badge>}
          {!line.cheapest && !line.overCapacity && line.extraCost !== null && (
            <span>{extraText(line.extraCost, line.extraRatio)} rispetto al più economico</span>
          )}
        </div>
      )}
    </li>
  )
}
