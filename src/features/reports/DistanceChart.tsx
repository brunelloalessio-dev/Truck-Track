import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { monthLabel, num } from '@/lib/format'
import { useReducedMotion } from '@/app/data'
import { CHART, chartAnimation, TOOLTIP_STYLE } from './chartTheme'
import type { MonthlyPoint } from './analytics'

export function DistanceChart({ data }: { data: MonthlyPoint[] }) {
  const animation = chartAnimation(useReducedMotion())

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 6, right: 6, left: -14, bottom: 0 }}>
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
          formatter={(value) => [`${num(Number(value), 0)} km`, 'Distanza'] as [string, string]}
        />
        <Bar
          dataKey="km"
          fill={CHART.series.km}
          radius={[5, 5, 0, 0]}
          maxBarSize={38}
          {...animation}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
