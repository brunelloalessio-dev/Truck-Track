import { Euro, Gauge, Route, Truck } from 'lucide-react'
import { Stat } from '@/components/ui'
import { euro, num, percent } from '@/lib/format'
import type { ReportData } from '@/features/reports/useReportData'

export interface DashboardKpisProps {
  data: ReportData
  fleetSize: number
  activeVehicles: number
}

export function DashboardKpis({ data, fleetSize, activeVehicles }: DashboardKpisProps) {
  const lastMonth = data.monthly.at(-1)

  return (
    <div className="grid gap-3 grid-cols-2 desktop:grid-cols-4 mb-5">
      <Stat
        label="Costo del mese"
        value={euro(lastMonth?.costo ?? 0, true)}
        hint={
          data.deltaCost !== 0
            ? `${data.deltaCost > 0 ? '+' : ''}${percent(data.deltaCost, 1)} sul mese precedente`
            : 'Nessun confronto disponibile'
        }
        icon={<Euro size={15} />}
        tone="primary"
      />
      <Stat
        label="Chilometri del mese"
        value={num(lastMonth?.km ?? 0, 0)}
        unit="km"
        hint={`${lastMonth?.viaggi ?? 0} viaggi nel periodo`}
        icon={<Gauge size={15} />}
      />
      <Stat
        label="Viaggi totali"
        value={data.totals.trips}
        hint={`${data.totals.deliveries} consegne complessive`}
        icon={<Route size={15} />}
      />
      <Stat
        label="Flotta"
        value={fleetSize}
        unit="mezzi"
        hint={`${activeVehicles} in servizio`}
        icon={<Truck size={15} />}
      />
    </div>
  )
}
