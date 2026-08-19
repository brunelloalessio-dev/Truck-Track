import { Receipt } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, EmptyState } from '@/components/ui'
import { VehicleTypeIcon } from '@/components/VehicleTypeIcon'
import { euro, num } from '@/lib/format'
import type { VehicleSpend } from '@/services/maintenanceReports'

/**
 * Spesa di manutenzione per mezzo — solo le voci intestate a un mezzo, [D38].
 *
 * La spesa di persone e azienda non compare qui: è il totale separato che
 * `MaintenanceReportSection` mostra a parte.
 */
export function MaintenanceSpendByVehicleTable({ rows }: { rows: VehicleSpend[] }) {
  if (rows.length === 0) {
    return (
      <EmptyState
        icon={<Receipt size={18} />}
        title="Nessuna spesa intestata a un mezzo"
        description="Le voci del registro con un importo, quando sono di un mezzo, compaiono qui."
      />
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[360px] text-[15px]">
        <thead>
          <tr className="text-left text-[13px] uppercase tracking-wide text-subtle border-b border-border">
            <th className="font-medium py-2">Mezzo</th>
            <th className="font-medium py-2 text-right">Voci</th>
            <th className="font-medium py-2 text-right">Spesa</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.vehicle.id} className="border-b border-border last:border-0">
              <td className="py-2.5">
                <Link
                  to={`/fleet/${row.vehicle.id}`}
                  className="flex items-center gap-2 min-h-6 touch:min-h-11 hover:text-primary transition-colors"
                >
                  <VehicleTypeIcon
                    typeId={row.vehicle.typeId}
                    size={17}
                    className="text-subtle shrink-0"
                  />
                  <span className="truncate">{row.vehicle.name}</span>
                  {row.vehicle.archivedAt !== null && <Badge>Archiviato</Badge>}
                </Link>
              </td>
              <td className="py-2.5 text-right tnum text-muted">{row.count}</td>
              <td className="py-2.5 text-right tnum font-medium">{euro(row.amount, true)}</td>
            </tr>
          ))}
        </tbody>
        {rows.length > 1 && (
          <tfoot>
            <tr>
              <td className="py-2.5 text-[13px] text-subtle">Totale</td>
              <td className="py-2.5 text-right tnum text-subtle text-[13px]">
                {num(
                  rows.reduce((sum, row) => sum + row.count, 0),
                  0,
                )}
              </td>
              <td className="py-2.5 text-right tnum text-subtle text-[13px]">
                {euro(
                  rows.reduce((sum, row) => sum + row.amount, 0),
                  true,
                )}
              </td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}
