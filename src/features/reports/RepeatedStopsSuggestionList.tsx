import { num } from '@/lib/format'
import type { RepeatedStopSuggestion } from '@/services/optimizationSuggestions'

export interface RepeatedStopsSuggestionListProps {
  items: RepeatedStopSuggestion[]
}

/** Tappe visitate più volte nella stessa settimana ISO, in viaggi diversi: candidate a un giro solo. */
export function RepeatedStopsSuggestionList({ items }: RepeatedStopsSuggestionListProps) {
  return (
    <div>
      <h4 className="text-[13px] font-medium text-subtle mb-1.5">
        Tappe ripetute nella stessa settimana
      </h4>
      <div className="space-y-1">
        {items.map((item) => (
          <div
            key={`${item.label}-${item.isoWeek}`}
            className="flex items-baseline justify-between gap-2"
          >
            <span className="text-[15px] truncate">{item.label}</span>
            <span className="text-[13px] text-subtle tnum shrink-0">
              {num(item.visits)} viaggi · {item.isoWeek}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
