import { TriangleAlert } from 'lucide-react'
import { num, percent } from '@/lib/format'
import { verdictLines, warningText } from './carrierComparisonText'
import { ComparisonLineRow } from './ComparisonLineRow'
import { OVER_DAY_LIMIT_MESSAGE, type CarrierComparison } from '@/services/carrierComparison'

export interface CarrierComparisonResultProps {
  comparison: CarrierComparison
  /** I listini non hanno ancora risposto: la riga del vettore non dice «nessun listino». */
  loading: boolean
}

/**
 * Le tre righe, il verdetto e le avvertenze. **Il confronto è dichiarato sull'imponibile**: la riga
 * sotto il verdetto lo dice con le parole, perché confrontare un lordo con un netto darebbe ragione
 * al mezzo proprio in silenzio.
 */
export function CarrierComparisonResult({ comparison, loading }: CarrierComparisonResultProps) {
  const verdict = verdictLines(comparison)
  const vat =
    comparison.carrierVat !== null && comparison.carrierGross !== null
      ? { vat: comparison.carrierVat, gross: comparison.carrierGross }
      : undefined
  const notes: string[] = []
  if (comparison.carrier.status === 'ok') {
    notes.push(...comparison.carrier.warnings.map(warningText))
  }
  if (comparison.overDayLimit) {
    notes.push(
      `Giornata di ${num(comparison.workedHours, 1)} ore, oltre il limite di ${num(comparison.maxDayHours, 0)}. ${OVER_DAY_LIMIT_MESSAGE}`,
    )
  }

  return (
    <div className="space-y-3">
      {verdict.length > 0 && (
        <div className="space-y-0.5 text-[15px]">
          {verdict.map((line, index) => (
            <p key={line} className={index === 0 ? 'font-medium' : 'text-muted'}>
              {line}
            </p>
          ))}
        </div>
      )}

      <ul className="space-y-2">
        {comparison.lines.map((line) => (
          <ComparisonLineRow
            key={line.key}
            line={line}
            vat={line.key === 'carrier' ? vat : undefined}
            loading={loading && line.key === 'carrier'}
          />
        ))}
      </ul>

      <p className="text-[13px] text-subtle">
        Il confronto è sull’<strong className="font-medium text-muted">imponibile</strong>: il costo
        del mezzo proprio è senza IVA
        {comparison.carrier.status === 'ok'
          ? `, e il vettore si mostra escluso e incluso IVA al ${percent(comparison.carrier.rateCard.vatRate, 0)}`
          : ''}
        . Pedaggio {comparison.tollSource === 'entered' ? 'inserito' : 'stimato a tariffa piatta'}.
      </p>

      {notes.length > 0 && (
        <ul className="space-y-1.5">
          {notes.map((note) => (
            <li key={note} className="flex items-start gap-2 text-[14px] text-warn">
              <TriangleAlert size={14} className="mt-0.5 shrink-0" aria-hidden />
              <span className="min-w-0">{note}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
