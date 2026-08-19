import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { EmptyState } from '@/components/ui'
import { euro } from '@/lib/format'
import { useReducedMotion } from '@/app/data'
import { CHART, chartAnimation, TOOLTIP_STYLE } from '@/features/reports/chartTheme'
import type { VehicleStats } from './useVehicleStats'

interface BreakdownRow {
  name: string
  value: number
  color: string
}

/**
 * Ripartizione del costo di questo mezzo fra carburante, extra al km, pedaggi e autista.
 *
 * Le stesse quattro voci di `CostTrendChart`, sugli stessi colori: chi ha già letto quel grafico
 * riconosce a colpo d'occhio a quale categoria appartiene ogni barra, senza dover imparare una
 * seconda legenda per lo stesso concetto.
 */
export function VehicleCostBreakdown({ stats }: { stats: VehicleStats }) {
  const animation = chartAnimation(useReducedMotion())

  if (stats.totalCost <= 0) {
    return (
      <EmptyState
        title="Nessun costo da ripartire"
        description="La ripartizione compare dopo il primo viaggio calcolato per questo mezzo."
      />
    )
  }

  const data: BreakdownRow[] = [
    { name: 'Carburante', value: stats.fuelCost, color: CHART.series.carburante },
    { name: 'Extra al km', value: stats.kmCost, color: CHART.series.altro },
    { name: 'Pedaggi', value: stats.tollCost, color: CHART.series.pedaggi },
    { name: 'Autista', value: stats.driverCost, color: CHART.series.autista },
  ]

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} layout="vertical" margin={{ top: 6, right: 16, left: 0, bottom: 0 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="name"
          tick={CHART.axis}
          tickLine={false}
          axisLine={false}
          width={92}
        />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          cursor={{ fill: 'color-mix(in oklab, currentColor 6%, transparent)' }}
          formatter={(value) => [euro(Number(value)), 'Costo'] as [string, string]}
        />
        <Bar dataKey="value" radius={[0, 5, 5, 0]} maxBarSize={28} {...animation}>
          {data.map((row) => (
            <Cell key={row.name} fill={row.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
