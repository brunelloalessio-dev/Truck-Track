export interface ChartSeriesKeyEntry {
  label: string
  color: string
}

export interface ChartSeriesKeyProps {
  entries: ChartSeriesKeyEntry[]
}

/**
 * Legenda con il campione di grigio accanto al proprio nome.
 *
 * In un grafico impilato monocromatico il rischio non è confondere i colori, è non sapere quale
 * banda si sta guardando. Tenendo campione e nome attaccati, l'occhio non deve trasportare una
 * tonalità da una parte all'altra della schermata: la confronta sul posto, con la banda che ha
 * accanto. Per lo stesso motivo l'ordine qui segue quello dell'impilamento.
 */
export function ChartSeriesKey({ entries }: ChartSeriesKeyProps) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-3">
      {entries.map((entry) => (
        <li key={entry.label} className="flex items-center gap-1.5 text-[13px] text-muted">
          <span
            aria-hidden
            className="h-2.5 w-2.5 rounded-[3px] shrink-0 border border-border"
            style={{ background: entry.color }}
          />
          {entry.label}
        </li>
      ))}
    </ul>
  )
}
