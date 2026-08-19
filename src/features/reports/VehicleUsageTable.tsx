import { Link } from 'react-router-dom'
import { Badge, EmptyState } from '@/components/ui'
import { VehicleTypeIcon } from '@/components/VehicleTypeIcon'
import { euro, num } from '@/lib/format'
import type { VehicleUsage } from './analytics'

export function VehicleUsageTable({ rows }: { rows: VehicleUsage[] }) {
  const active = rows.filter((row) => row.trips > 0)

  if (active.length === 0) {
    return (
      <EmptyState
        title="Nessun mezzo utilizzato"
        description="I dati compaiono appena i mezzi iniziano a viaggiare."
      />
    )
  }

  return (
    /* Sei colonne di numeri non scendono sotto una certa misura restando leggibili: sotto la
       soglia scorre la tabella, non la pagina. */
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-[15px]">
        <thead>
          <tr className="text-left text-[13px] uppercase tracking-wide text-subtle border-b border-border">
            <th className="font-medium py-2">Mezzo</th>
            <th className="font-medium py-2 text-right">Viaggi</th>
            <th className="font-medium py-2 text-right">Distanza</th>
            <th className="font-medium py-2 text-right">Costo</th>
            <th className="font-medium py-2 text-right">€/km</th>
            <th className="font-medium py-2 text-right">Consumo reale</th>
          </tr>
        </thead>
        <tbody>
          {active.map((row) => (
            <tr key={row.vehicle.id} className="border-b border-border last:border-0">
              <td className="py-2.5">
                <Link
                  to={`/fleet/${row.vehicle.id}`}
                  className="flex items-center gap-2 min-h-6 touch:min-h-11 hover:text-primary transition-colors"
                >
                  <VehicleTypeIcon typeId={row.vehicle.typeId} size={17} className="text-subtle" />
                  <span className="truncate">{row.vehicle.name}</span>
                </Link>
              </td>
              <td className="py-2.5 text-right tnum text-muted">{row.trips}</td>
              <td className="py-2.5 text-right tnum">{num(row.km, 0)} km</td>
              <td className="py-2.5 text-right tnum">{euro(row.cost, true)}</td>
              <td className="py-2.5 text-right tnum font-medium">{num(row.costPerKm, 2)}</td>
              <td className="py-2.5 text-right tnum">
                {row.consumption.actualKmPerL === null ? (
                  <span className="text-subtle">—</span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 justify-end">
                    {num(row.consumption.actualKmPerL, 1)} km/l
                    {row.consumption.anomalous && <Badge tone="warn">Scostamento</Badge>}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
