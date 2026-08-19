import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { EmptyState } from '@/components/ui'
import { euro, monthLabel, num } from '@/lib/format'
import { useReducedMotion } from '@/app/data'
import { CHART, chartAnimation, TOOLTIP_STYLE } from '@/features/reports/chartTheme'
import type { VehicleStats } from './useVehicleStats'

const MONTHS_WINDOW = 8

interface MonthlyFuelPoint {
  month: string
  fuelCost: number
}

/**
 * Gli ultimi `MONTHS_WINDOW` mesi in ordine, sempre presenti anche a zero: un mese senza viaggi
 * deve comparire come un vuoto nel grafico, non sparire e stringere l'asse dei mesi vicini.
 */
function monthlyFuel(history: VehicleStats['history']): MonthlyFuelPoint[] {
  const now = new Date()
  const buckets = new Map<string, number>()
  for (let i = MONTHS_WINDOW - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    buckets.set(key, 0)
  }
  for (const row of history) {
    const key = row.date.slice(0, 7)
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + row.fuelCost)
  }
  return [...buckets.entries()].map(([month, fuelCost]) => ({ month, fuelCost }))
}

/** Stessa scelta di `CostTrendChart`: la `YAxis` a larghezza fissa vuole l'etichetta più lunga intera. */
function compactEuro(value: number): string {
  if (Math.abs(value) >= 1000) return `${num(value / 1000, 0)}k €`
  return `${num(value)} €`
}

export function VehicleFuelTrend({ history }: { history: VehicleStats['history'] }) {
  const animation = chartAnimation(useReducedMotion())

  if (history.length === 0) {
    return (
      <EmptyState
        title="Nessun dato di consumo"
        description="L'andamento mensile compare dopo il primo viaggio calcolato."
      />
    )
  }

  const data = monthlyFuel(history)

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={CHART.grid} vertical={false} />
        <XAxis
          dataKey="month"
          tickFormatter={monthLabel}
          tick={CHART.axis}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tick={CHART.axis}
          tickLine={false}
          axisLine={false}
          width={52}
          tickFormatter={compactEuro}
        />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          cursor={{ fill: 'color-mix(in oklab, currentColor 6%, transparent)' }}
          labelFormatter={(label) => monthLabel(String(label))}
          formatter={(value) => [euro(Number(value)), 'Carburante'] as [string, string]}
        />
        <Bar
          dataKey="fuelCost"
          fill={CHART.series.carburante}
          radius={[5, 5, 0, 0]}
          maxBarSize={38}
          {...animation}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
