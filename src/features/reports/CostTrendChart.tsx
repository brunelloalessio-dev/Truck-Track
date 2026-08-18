import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { euro, monthLabel, num } from '@/lib/format'
import { CHART, TOOLTIP_STYLE } from './chartTheme'
import type { MonthlyPoint } from './analytics'

/** Asse verticale compatto: "12k €" invece di "12.000 €", che non entrerebbe nello spazio. */
function compactEuro(value: number): string {
  if (Math.abs(value) >= 1000) return `${num(value / 1000, 0)}k €`
  return `${num(value)} €`
}

export function CostTrendChart({ data }: { data: MonthlyPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 6, right: 6, left: -14, bottom: 0 }}>
        <defs>
          {(['carburante', 'pedaggi', 'autista', 'altro'] as const).map((key) => (
            <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART.series[key]} stopOpacity={0.5} />
              <stop offset="100%" stopColor={CHART.series[key]} stopOpacity={0.04} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid stroke={CHART.grid} vertical={false} />
        <XAxis dataKey="month" tickFormatter={monthLabel} tick={CHART.axis} tickLine={false} axisLine={false} />
        <YAxis tick={CHART.axis} tickLine={false} axisLine={false} width={48} tickFormatter={compactEuro} />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          labelFormatter={(label) => monthLabel(String(label))}
          formatter={(value, name) => [euro(Number(value)), String(name)] as [string, string]}
        />
        {(['carburante', 'pedaggi', 'autista', 'altro'] as const).map((key) => (
          <Area
            key={key}
            type="monotone"
            dataKey={key}
            stackId="1"
            stroke={CHART.series[key]}
            strokeWidth={1.6}
            fill={`url(#grad-${key})`}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  )
}
