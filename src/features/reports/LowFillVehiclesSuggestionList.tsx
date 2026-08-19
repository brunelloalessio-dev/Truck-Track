import { Badge } from '@/components/ui'
import { percent } from '@/lib/format'
import type { LowFillVehicleSuggestion } from '@/services/optimizationSuggestions'

export interface LowFillVehiclesSuggestionListProps {
  items: LowFillVehicleSuggestion[]
}

/** Mezzi con fattore di riempimento medio sotto soglia, mediato sui soli percorsi con il dato completo. */
export function LowFillVehiclesSuggestionList({ items }: LowFillVehiclesSuggestionListProps) {
  return (
    <div>
      <h4 className="text-[13px] font-medium text-subtle mb-1.5">Mezzi con basso riempimento</h4>
      <div className="space-y-1">
        {items.map((item) => (
          <div key={item.vehicleId} className="flex items-center justify-between gap-2">
            <span className="text-[15px] truncate">{item.vehicleName}</span>
            <Badge tone="warn">{percent(item.avgFillRatio)} di riempimento medio</Badge>
          </div>
        ))}
      </div>
    </div>
  )
}
