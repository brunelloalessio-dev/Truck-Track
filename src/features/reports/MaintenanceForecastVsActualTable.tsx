import { ClipboardList } from 'lucide-react'
import { EmptyState } from '@/components/ui'
import { euro } from '@/lib/format'
import { cn } from '@/lib/cn'
import type { ScheduleVsActualRow } from '@/services/maintenanceReports'

/**
 * Previsto (dallo schedule) contro speso (dal movimento), per tipo di voce.
 *
 * **Il limite va letto insieme al numero, non nascosto**: `expectedAmount` è il valore che lo
 * schedule ha **oggi**, e per una scadenza ricorrente già spostata in avanti non è detto sia lo
 * stesso in vigore quando il movimento fu registrato. La nota sotto la tabella lo dice sempre; la
 * colonna «Esclusi» compare solo quando c'è qualcosa da escludere, e mai in silenzio: un movimento
 * nato da una scadenza ormai priva di previsto, o senza più uno schedule, non è contato come zero.
 */
export function MaintenanceForecastVsActualTable({ rows }: { rows: ScheduleVsActualRow[] }) {
  if (rows.length === 0) {
    return (
      <EmptyState
        icon={<ClipboardList size={18} />}
        title="Nessuna scadenza chiusa da confrontare"
        description="Il confronto compare quando una scadenza viene segnata come fatta con un movimento che ha un importo."
      />
    )
  }

  const hasSkipped = rows.some((row) => row.skipped > 0)

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[440px] text-[15px]">
          <thead>
            <tr className="text-left text-[13px] uppercase tracking-wide text-subtle border-b border-border">
              <th className="font-medium py-2">Tipo</th>
              <th className="font-medium py-2 text-right">Voci</th>
              <th className="font-medium py-2 text-right">Previsto</th>
              <th className="font-medium py-2 text-right">Speso</th>
              <th className="font-medium py-2 text-right">Scarto</th>
              {hasSkipped && <th className="font-medium py-2 text-right">Esclusi</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.typeId} className="border-b border-border last:border-0">
                <td className="py-2.5 truncate">{row.label}</td>
                <td className="py-2.5 text-right tnum text-muted">{row.count}</td>
                <td className="py-2.5 text-right tnum">{euro(row.expectedTotal, true)}</td>
                <td className="py-2.5 text-right tnum">{euro(row.actualTotal, true)}</td>
                <td
                  className={cn(
                    'py-2.5 text-right tnum font-medium',
                    row.delta > 0 && 'text-danger',
                    row.delta < 0 && 'text-success',
                  )}
                >
                  {row.delta > 0 ? '+' : ''}
                  {euro(row.delta, true)}
                </td>
                {hasSkipped && (
                  <td className="py-2.5 text-right tnum text-subtle">
                    {row.skipped > 0 ? row.skipped : '—'}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[13px] text-subtle mt-3">
        Il previsto è il valore <span className="font-medium">attuale</span> di ogni scadenza: se
        una scadenza ricorrente si è già spostata in avanti da quando la voce fu chiusa, il
        confronto non è più con l'importo in vigore in quel momento.
        {hasSkipped &&
          ' "Esclusi" conta i movimenti nati da una scadenza ormai priva di un importo previsto, o non più trovata: non entrano nel confronto come zero, perché un dato mancante non è una spesa nulla.'}
      </p>
    </div>
  )
}
