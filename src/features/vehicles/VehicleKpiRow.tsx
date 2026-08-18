import { Euro, Fuel, Gauge, Route } from 'lucide-react'
import { Stat } from '@/components/ui'
import { euro, num } from '@/lib/format'
import type { VehicleStats } from './useVehicleStats'

export function VehicleKpiRow({ stats }: { stats: VehicleStats }) {
  return (
    <div className="grid gap-3 grid-cols-2 desktop:grid-cols-4">
      <Stat
        label="Viaggi"
        value={stats.trips}
        hint={`${num(stats.hours, 0)} ore di guida complessive`}
        icon={<Route size={15} />}
      />
      <Stat
        label="Distanza percorsa"
        value={num(stats.km, 0)}
        unit="km"
        hint={`${num(stats.kmThisMonth, 0)} km questo mese`}
        icon={<Gauge size={15} />}
      />
      <Stat
        label="Costo totale"
        value={euro(stats.totalCost, true)}
        hint={`${euro(stats.costThisMonth, true)} questo mese`}
        icon={<Euro size={15} />}
        tone="primary"
      />
      <Stat
        label="Costo al km"
        value={num(stats.costPerKm, 2)}
        unit="€/km"
        hint={`di cui ${euro(stats.fuelCost, true)} di carburante`}
        icon={<Fuel size={15} />}
      />
    </div>
  )
}
