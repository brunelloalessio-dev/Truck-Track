import { AlertCircle, Gauge, Leaf, Timer } from 'lucide-react'
import { Badge } from '@/components/ui'
import { duration, euro, km, kwh, liters, num } from '@/lib/format'
import type { CostBreakdown } from '@/entities/pricing'
import type { RouteProvider } from '@/entities/types'

export interface TripSummaryPanelProps {
  cost: CostBreakdown
  provider?: RouteProvider
  isStale: boolean
}

export function TripSummaryPanel({ cost, provider, isStale }: TripSummaryPanelProps) {
  /*
   * **Il nome della voce segue le fonti di energia**, e non è cosmesi: su un plug-in il costo
   * comprende litri **e** kilowattora, e chiamarlo «carburante» mostrando solo i litri lascerebbe
   * credere che una parte del conto sia sparita. Le quantità si mostrano entrambe solo quando
   * esistono entrambe: un mezzo a gasolio non deve leggere «0 kWh».
   */
  const hasFuel = cost.fuelLiters > 0
  const hasEnergy = cost.energyKwh > 0
  const quantity = [hasFuel && liters(cost.fuelLiters), hasEnergy && kwh(cost.energyKwh)]
    .filter((part): part is string => typeof part === 'string')
    .join(' + ')

  const rows: { label: string; value: string }[] = [
    {
      label: hasEnergy && hasFuel ? 'Carburante ed energia' : hasEnergy ? 'Energia' : 'Carburante',
      value: quantity ? `${euro(cost.fuelCost)} · ${quantity}` : euro(cost.fuelCost),
    },
    { label: 'Usura e manutenzione', value: euro(cost.kmCost) },
    { label: 'Pedaggi stimati', value: euro(cost.tollCost) },
    { label: 'Autista', value: euro(cost.driverCost) },
    { label: 'Costo fisso', value: euro(cost.fixedCost) },
  ]

  return (
    <div className="border-t border-border p-3.5 bg-surface-2/40">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[13px] uppercase tracking-wide text-subtle font-medium">
          Riepilogo del viaggio
        </span>
        {provider === 'estimate' && (
          <Badge tone="warn">
            <AlertCircle size={10} /> Stima
          </Badge>
        )}
        {isStale && <Badge tone="primary">Da ricalcolare</Badge>}
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="rounded-lg bg-surface border border-border p-2">
          <span className="flex items-center gap-1 text-[12px] text-subtle">
            <Gauge size={10} /> Distanza
          </span>
          <span className="block text-[17px] font-semibold tnum mt-0.5">
            {km(cost.distanceM, 0)}
          </span>
        </div>
        <div className="rounded-lg bg-surface border border-border p-2">
          <span className="flex items-center gap-1 text-[12px] text-subtle">
            <Timer size={10} /> Durata
          </span>
          <span className="block text-[17px] font-semibold tnum mt-0.5">
            {duration(cost.durationS)}
          </span>
        </div>
        <div className="rounded-lg bg-surface border border-border p-2">
          <span className="flex items-center gap-1 text-[12px] text-subtle">
            <Leaf size={10} /> CO₂
          </span>
          <span className="block text-[17px] font-semibold tnum mt-0.5">
            {num(cost.co2Kg, 0)} kg
          </span>
        </div>
      </div>

      <dl className="space-y-1.5">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between text-[14px]">
            <dt className="text-muted">{row.label}</dt>
            <dd className="tnum text-fg">{row.value}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between pt-2 mt-2 border-t border-border">
          <dt className="text-[15px] font-medium">Totale</dt>
          <dd className="text-[19px] font-semibold tnum text-primary">{euro(cost.total)}</dd>
        </div>
      </dl>
    </div>
  )
}
