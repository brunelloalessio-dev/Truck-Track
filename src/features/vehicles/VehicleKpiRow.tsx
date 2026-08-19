import { CalendarDays, CheckCircle2, Euro, Fuel, Gauge, TrendingUp } from 'lucide-react'
import { Stat } from '@/components/ui'
import { euro, num } from '@/lib/format'
import type { VehicleStats } from './useVehicleStats'

export function VehicleKpiRow({ stats }: { stats: VehicleStats }) {
  return (
    <div className="grid gap-3 grid-cols-2 desktop:grid-cols-3">
      <Stat
        label="Viaggi completati"
        value={stats.completedTrips}
        hint={`${stats.trips} in totale, ${num(stats.hours, 0)} ore di guida`}
        icon={<CheckCircle2 size={15} />}
      />
      <Stat
        label="Chilometri totali"
        value={num(stats.km, 0)}
        unit="km"
        hint={`${num(stats.hours, 0)} ore di guida complessive`}
        icon={<Gauge size={15} />}
      />
      <Stat
        label="Chilometri questo mese"
        value={num(stats.kmThisMonth, 0)}
        unit="km"
        hint={`su ${num(stats.km, 0)} km da sempre`}
        icon={<CalendarDays size={15} />}
      />
      <Stat
        label="Carburante (mese)"
        value={euro(stats.fuelCostThisMonth, true)}
        hint={`${euro(stats.fuelCost, true)} di carburante in totale`}
        icon={<Fuel size={15} />}
      />
      <Stat
        label="Costo totale"
        value={euro(stats.totalCost, true)}
        hint={`${euro(stats.costThisMonth, true)} questo mese`}
        icon={<Euro size={15} />}
        tone="primary"
      />
      <Stat
        label="Costo medio al km"
        value={num(stats.costPerKm, 2)}
        unit="€/km"
        hint={`di cui ${euro(stats.fuelCost, true)} di carburante`}
        icon={<TrendingUp size={15} />}
      />
    </div>
  )
}
