import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState, Field, Input } from '@/components/ui'
import { dateShort, duration, euro, num } from '@/lib/format'
import type { VehicleStats } from './useVehicleStats'

export function VehicleTripHistory({ history }: { history: VehicleStats['history'] }) {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  // Il confronto è testuale e non su `Date`: le date sono già in ISO 8601, che ordina
  // correttamente come stringa, ed è lo stesso formato che `<input type="date">` produce.
  const filtered = useMemo(
    () => history.filter((row) => (!from || row.date >= from) && (!to || row.date <= to)),
    [history, from, to],
  )

  if (history.length === 0) {
    return (
      <EmptyState
        title="Nessun viaggio registrato"
        description="I viaggi assegnati a questo mezzo compariranno qui."
      />
    )
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 max-w-md">
        <Field label="Dal">
          <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        </Field>
        <Field label="Al">
          <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        </Field>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Nessun viaggio nel periodo"
          description="Amplia l'intervallo di date per vedere altri viaggi."
        />
      ) : (
        /* Su schermo stretto la tabella scorre dentro il proprio riquadro invece di trascinarsi
           dietro tutta la pagina. */
        <div className="rounded-xl border border-border bg-surface overflow-x-auto">
          <table className="w-full min-w-[640px] text-[15px]">
            <thead>
              <tr className="text-left text-[13px] uppercase tracking-wide text-subtle border-b border-border">
                <th className="font-medium px-4 py-2.5">Data</th>
                <th className="font-medium px-4 py-2.5">Viaggio</th>
                <th className="font-medium px-4 py-2.5 text-right">Tappe</th>
                <th className="font-medium px-4 py-2.5 text-right">Durata</th>
                <th className="font-medium px-4 py-2.5 text-right">Distanza</th>
                <th className="font-medium px-4 py-2.5 text-right">Costo</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr
                  key={row.tripId}
                  className="border-b border-border last:border-0 hover:bg-surface-2 transition-colors"
                >
                  <td className="px-4 py-2.5 text-muted whitespace-nowrap">
                    {dateShort(row.date)}
                  </td>
                  <td className="px-4 py-2.5">
                    <Link
                      to={`/trips/${row.tripId}`}
                      className="flex items-center min-h-6 touch:min-h-11 text-fg hover:text-primary transition-colors"
                    >
                      {row.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-right tnum">{num(row.stops)}</td>
                  <td className="px-4 py-2.5 text-right tnum">{duration(row.durationS)}</td>
                  <td className="px-4 py-2.5 text-right tnum">{num(row.km, 1)} km</td>
                  <td className="px-4 py-2.5 text-right tnum font-medium">{euro(row.cost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
