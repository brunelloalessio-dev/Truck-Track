import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EmptyState } from '@/components/ui'
import { useReducedMotion } from '@/app/data'
import { monthLabel, num } from '@/lib/format'
import { chartAnimation, CHART, TOOLTIP_STYLE } from './chartTheme'
import type { VehicleKmSeriesPoint } from './analytics'

const SERIES_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)']

export interface VehicleKmTrendChartProps {
  points: VehicleKmSeriesPoint[]
  series: { id: string; name: string }[]
}

/**
 * Andamento mensile dei chilometri per mezzo, fino a quattro serie — vedi `useReportData.ts` per
 * come si scelgono i quattro mezzi: qui il grafico disegna solo quello che riceve.
 */
export function VehicleKmTrendChart({ points, series }: VehicleKmTrendChartProps) {
  const animation = chartAnimation(useReducedMotion())

  if (series.length === 0) {
    return (
      <EmptyState
        title="Nessun mezzo utilizzato"
        description="I dati compaiono appena i mezzi iniziano a viaggiare, nel periodo scelto."
      />
    )
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={points} margin={{ top: 6, right: 6, left: -14, bottom: 0 }}>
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
          width={46}
          tickFormatter={(value: number) =>
            value >= 1000 ? `${num(value / 1000, 0)}k` : String(value)
          }
        />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          cursor={{ fill: 'color-mix(in oklab, currentColor 6%, transparent)' }}
          labelFormatter={(label) => monthLabel(String(label))}
          formatter={(value, name) =>
            [`${num(Number(value), 0)} km`, String(name)] as [string, string]
          }
        />
        <Legend wrapperStyle={{ fontSize: 13 }} iconType="circle" iconSize={8} />
        {series.map((vehicle, index) => (
          <Bar
            key={vehicle.id}
            dataKey={vehicle.id}
            name={vehicle.name}
            fill={SERIES_COLORS[index % SERIES_COLORS.length]}
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
            {...animation}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}
