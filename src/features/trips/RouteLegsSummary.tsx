import { Timer } from 'lucide-react'
import { clock, duration, km } from '@/lib/format'
import type { RouteLeg, VehicleRoute } from '@/entities/types'

export interface RouteLegsSummaryProps {
  route: VehicleRoute
  /** Partenza del viaggio, minuti dalla mezzanotte — stessa convenzione di `Trip.startTimeMinutes`. */
  startTimeMinutes?: number
}

interface LegRow {
  key: string
  label: string
  distanceLabel: string
  durationLabel: string
  /** `null` senza `startTimeMinutes`: è la degradazione esplicita, non un placeholder confuso. */
  arrivalLabel: string | null
}

/**
 * Righe pronte per la vista, una per tratta. Fuori dal componente perché è un calcolo puro — somma
 * progressiva dei minuti dalla partenza — e non un rendering: tenerlo qui evita anche di mutare una
 * variabile catturata dentro il corpo del componente, che gli strumenti di analisi statica di React
 * trattano come stato sospetto anche quando non lo è.
 */
function legRowsOf(route: VehicleRoute, startTimeMinutes: number | undefined): LegRow[] {
  const legs = route.legs
  if (!legs || legs.length === 0) return []

  const { rows } = legs.reduce<{ rows: LegRow[]; cumulativeMinutes: number | undefined }>(
    (acc, leg: RouteLeg, index) => {
      const cumulativeMinutes =
        acc.cumulativeMinutes === undefined ? undefined : acc.cumulativeMinutes + leg.durationS / 60
      acc.rows.push({
        key: `${route.id}-${index}`,
        label: `Tratta ${index + 1}`,
        distanceLabel: km(leg.distanceM),
        durationLabel: duration(leg.durationS),
        arrivalLabel: cumulativeMinutes !== undefined ? clock(cumulativeMinutes) : null,
      })
      return { rows: acc.rows, cumulativeMinutes }
    },
    { rows: [], cumulativeMinutes: startTimeMinutes },
  )
  return rows
}

/**
 * Il riepilogo per tratta: distanza e durata di ogni segmento fra due tappe consecutive.
 *
 * `VehicleRoute.legs` esiste dal blocco 4 — `calculateRoute` le calcola in entrambi i rami, reale e
 * di ripiego — ma non aveva ancora un lettore: era l'unico campo del modello scritto prima di essere
 * letto, dichiarato accettabile in [D32](../../../docs/work-plan/00-decisioni-tecniche.md) con il
 * nome del suo consumatore. Questo componente è quel consumatore.
 *
 * **Senza `startTimeMinutes` si mostrano comunque distanza e durata**, senza orario. Con l'orario,
 * ogni tratta somma la propria durata a quella cumulata dalla partenza — `clock()` la rende leggibile
 * con la stessa convenzione di `Stop.timeWindow`.
 */
export function RouteLegsSummary({ route, startTimeMinutes }: RouteLegsSummaryProps) {
  const rows = legRowsOf(route, startTimeMinutes)
  if (rows.length === 0) return null

  return (
    <div className="space-y-1.5 min-w-0">
      <span className="flex items-center gap-1 text-[13px] text-subtle font-medium">
        <Timer size={11} /> Tratte
      </span>
      <ol className="space-y-1">
        {rows.map((row) => (
          <li
            key={row.key}
            className="flex items-baseline justify-between gap-3 text-[14px] rounded-lg bg-surface border border-border px-2 py-1.5 min-w-0"
          >
            <span className="text-muted truncate">{row.label}</span>
            <span className="tnum text-fg shrink-0 flex items-baseline gap-2">
              {row.arrivalLabel !== null && <span className="text-subtle">{row.arrivalLabel}</span>}
              <span>{row.distanceLabel}</span>
              <span>{row.durationLabel}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
