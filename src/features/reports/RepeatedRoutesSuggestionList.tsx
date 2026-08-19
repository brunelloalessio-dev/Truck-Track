import { num } from '@/lib/format'
import type { RepeatedRouteSuggestion } from '@/services/optimizationSuggestions'

export interface RepeatedRoutesSuggestionListProps {
  items: RepeatedRouteSuggestion[]
}

/** Percorsi con la stessa sequenza di tappe ripetuti in viaggi diversi: candidati all'accorpamento. */
export function RepeatedRoutesSuggestionList({ items }: RepeatedRoutesSuggestionListProps) {
  return (
    <div>
      <h4 className="text-[13px] font-medium text-subtle mb-1.5">Percorsi ripetuti</h4>
      <div className="space-y-1">
        {items.map((item) => (
          <div key={item.signature} className="flex items-baseline justify-between gap-2">
            <span className="text-[15px] truncate">{item.labels.join(' → ')}</span>
            <span className="text-[13px] text-subtle tnum shrink-0">
              {num(item.occurrences)} viaggi
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
