import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui'
import { dateShort, euro, num } from '@/lib/format'
import type { VehicleStats } from './useVehicleStats'

export function VehicleTripHistory({ history }: { history: VehicleStats['history'] }) {
  if (history.length === 0) {
    return (
      <EmptyState
        title="Nessun viaggio registrato"
        description="I viaggi assegnati a questo mezzo compariranno qui."
      />
    )
  }

  return (
    /* Su schermo stretto la tabella scorre dentro il proprio riquadro invece di trascinarsi
       dietro tutta la pagina. La larghezza minima serve: quattro colonne con `px-4` per cella
       fanno 128 px di solo margine interno, e sotto quella misura il contenuto verrebbe
       schiacciato fino a diventare illeggibile invece che scorrevole. */
    <div className="rounded-xl border border-border bg-surface overflow-x-auto">
      <table className="w-full min-w-[480px] text-[15px]">
        <thead>
          <tr className="text-left text-[13px] uppercase tracking-wide text-subtle border-b border-border">
            <th className="font-medium px-4 py-2.5">Data</th>
            <th className="font-medium px-4 py-2.5">Viaggio</th>
            <th className="font-medium px-4 py-2.5 text-right">Distanza</th>
            <th className="font-medium px-4 py-2.5 text-right">Costo</th>
          </tr>
        </thead>
        <tbody>
          {history.map((row) => (
            <tr
              key={row.tripId}
              className="border-b border-border last:border-0 hover:bg-surface-2 transition-colors"
            >
              <td className="px-4 py-2.5 text-muted whitespace-nowrap">{dateShort(row.date)}</td>
              <td className="px-4 py-2.5">
                <Link
                  to={`/trips/${row.tripId}`}
                  className="flex items-center min-h-6 touch:min-h-11 text-fg hover:text-primary transition-colors"
                >
                  {row.name}
                </Link>
              </td>
              <td className="px-4 py-2.5 text-right tnum">{num(row.km, 1)} km</td>
              <td className="px-4 py-2.5 text-right tnum font-medium">{euro(row.cost)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
