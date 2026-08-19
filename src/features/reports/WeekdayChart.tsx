import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useReducedMotion } from '@/app/data'
import { CHART, chartAnimation, TOOLTIP_STYLE } from './chartTheme'
import type { WeekdayPoint } from './analytics'

export function WeekdayChart({ data }: { data: WeekdayPoint[] }) {
  const animation = chartAnimation(useReducedMotion())

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 6, right: 6, left: -22, bottom: 0 }}>
        <CartesianGrid stroke={CHART.grid} vertical={false} />
        <XAxis dataKey="giorno" tick={CHART.axis} tickLine={false} axisLine={false} />
        <YAxis tick={CHART.axis} tickLine={false} axisLine={false} width={44} />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          cursor={{ fill: 'color-mix(in oklab, currentColor 6%, transparent)' }}
          formatter={(value) => [Number(value), 'Viaggi'] as [number, string]}
        />
        <Bar
          dataKey="viaggi"
          fill={CHART.series.viaggi}
          radius={[5, 5, 0, 0]}
          maxBarSize={34}
          {...animation}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
