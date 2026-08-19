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
import { useReducedMotion } from '@/app/data'
import { CHART, chartAnimation, SERIES_LABELS, TOOLTIP_STYLE } from './chartTheme'
import { ChartSeriesKey } from './ChartSeriesKey'
import type { MonthlyPoint } from './analytics'

/** L'ordine conta: è lo stesso dell'impilamento e della legenda, dal grigio più scuro al più chiaro. */
const SERIES = ['carburante', 'pedaggi', 'autista', 'altro'] as const

/**
 * Asse verticale compatto: "12k €" invece di "12.000 €", che non entrerebbe nello spazio.
 *
 * **Compatto non basta, se poi la cifra più significativa viene tagliata.** Il grafico aveva
 * `margin.left: -14` per recuperare spazio e una `YAxis` larga 48: lo spazio vero per l'etichetta
 * era quindi 34 px, e «14k €» ne vuole una quarantina. Il risultato non era un'etichetta stretta,
 * era **un numero sbagliato**: 14.000 € si leggeva «4k €» e 11.000 € «1k €», a ogni larghezza —
 * si è visto guardando il cruscotto a 375 px, dove il grafico è la cosa più grande a schermo.
 * Il margine negativo è sparito e l'asse è a 52: l'etichetta più lunga ci sta per intero.
 */
function compactEuro(value: number): string {
  if (Math.abs(value) >= 1000) return `${num(value / 1000, 0)}k €`
  return `${num(value)} €`
}

export function CostTrendChart({ data }: { data: MonthlyPoint[] }) {
  const animation = chartAnimation(useReducedMotion())

  return (
    <>
      <ChartSeriesKey
        entries={SERIES.map((key) => ({ label: SERIES_LABELS[key], color: CHART.series[key] }))}
      />
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
          <defs>
            {SERIES.map((key) => (
              <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART.series[key]} stopOpacity={0.55} />
                <stop offset="100%" stopColor={CHART.series[key]} stopOpacity={0.06} />
              </linearGradient>
            ))}
          </defs>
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
            labelFormatter={(label) => monthLabel(String(label))}
            formatter={(value, name) => [euro(Number(value)), String(name)] as [string, string]}
          />
          {SERIES.map((key) => (
            <Area
              key={key}
              type="monotone"
              dataKey={key}
              stackId="1"
              stroke={CHART.series[key]}
              strokeWidth={1.6}
              fill={`url(#grad-${key})`}
              {...animation}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </>
  )
}
