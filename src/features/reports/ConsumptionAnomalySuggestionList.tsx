import { Badge } from '@/components/ui'
import { num } from '@/lib/format'
import type { FleetConsumptionAnomaly } from '@/services/optimizationSuggestions'

export interface ConsumptionAnomalySuggestionListProps {
  items: FleetConsumptionAnomaly[]
}

/** Mezzi il cui consumo reale si scosta oltre soglia da quello dichiarato — vedi consumptionAnomaly.ts. */
export function ConsumptionAnomalySuggestionList({ items }: ConsumptionAnomalySuggestionListProps) {
  return (
    <div>
      <h4 className="text-[13px] font-medium text-subtle mb-1.5">Consumo fuori soglia</h4>
      <div className="space-y-1">
        {items.map((item) => (
          <div key={item.vehicleId} className="flex items-center justify-between gap-2">
            <span className="text-[15px] truncate">{item.vehicleName}</span>
            <Badge tone="warn">scarto {num(Math.abs(item.anomaly.deltaPercent ?? 0), 0)}%</Badge>
          </div>
        ))}
      </div>
    </div>
  )
}
