import { EmptyState } from '@/components/ui'
import { euro } from '@/lib/format'
import type { StopFrequency } from './analytics'

export function TopStopsTable({ rows }: { rows: StopFrequency[] }) {
  if (rows.length === 0) {
    return (
      <EmptyState
        title="Nessuna tappa registrata"
        description="Servono viaggi con tappe per popolare questa classifica."
      />
    )
  }

  const max = Math.max(...rows.map((row) => row.visite))

  return (
    <div className="space-y-2">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[15px] truncate">{row.label}</span>
              <span className="text-[13px] text-subtle tnum shrink-0">
                {row.visite} visite · {euro(row.costo, true)}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-surface-3 mt-1.5 overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${(row.visite / max) * 100}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
