import { Gauge } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, EmptyState } from '@/components/ui'
import { VehicleTypeIcon } from '@/components/VehicleTypeIcon'
import { dateShort, num } from '@/lib/format'
import type { VehicleCostPerKm } from '@/services/maintenanceReports'

/**
 * Il costo di manutenzione al chilometro, per mezzo — riusa `actualCostPerKm`.
 *
 * La finestra «dal — al» sta accanto al numero, come in `VehicleCostComparison`: un €/km senza il
 * periodo su cui è calcolato non si legge, e senza quel periodo un mezzo fermo per metà anno
 * sembrerebbe leggibile allo stesso modo di uno sempre in strada.
 */
export function MaintenanceCostPerKmTable({ rows }: { rows: VehicleCostPerKm[] }) {
  if (rows.length === 0) {
    return (
      <EmptyState
        icon={<Gauge size={18} />}
        title="Nessun mezzo con viaggi registrati"
        description="Il €/km di manutenzione compare per i mezzi con almeno un viaggio."
      />
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[460px] text-[15px]">
        <thead>
          <tr className="text-left text-[13px] uppercase tracking-wide text-subtle border-b border-border">
            <th className="font-medium py-2">Mezzo</th>
            <th className="font-medium py-2">Periodo</th>
            <th className="font-medium py-2 text-right">Voci</th>
            <th className="font-medium py-2 text-right">€/km</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ vehicle, result }) => (
            <tr key={vehicle.id} className="border-b border-border last:border-0">
              <td className="py-2.5">
                <Link
                  to={`/fleet/${vehicle.id}`}
                  className="flex items-center gap-2 min-h-6 touch:min-h-11 hover:text-primary transition-colors"
                >
                  <VehicleTypeIcon
                    typeId={vehicle.typeId}
                    size={17}
                    className="text-subtle shrink-0"
                  />
                  <span className="truncate">{vehicle.name}</span>
                  {vehicle.archivedAt !== null && <Badge>Archiviato</Badge>}
                </Link>
              </td>
              <td className="py-2.5 text-[13px] text-subtle">
                {result.from && result.to
                  ? `dal ${dateShort(result.from)} al ${dateShort(result.to)}`
                  : '—'}
              </td>
              <td className="py-2.5 text-right tnum text-muted">{result.records}</td>
              <td className="py-2.5 text-right tnum font-medium">
                {result.costPerKm === null ? '—' : num(result.costPerKm, 2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
