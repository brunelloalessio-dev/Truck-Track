import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CalendarClock } from 'lucide-react'
import { EmptyState } from '@/components/ui'
import { euro, monthLabel, num } from '@/lib/format'
import { useReducedMotion } from '@/app/data'
import { CHART, chartAnimation, TOOLTIP_STYLE } from './chartTheme'
import type { MonthSpend } from '@/services/maintenanceReports'

/**
 * Spesa di manutenzione per mese, sulle date **registrate** dei movimenti — mai su oggi
 * ([D33](../../../docs/work-plan/00-decisioni-tecniche.md), stesso principio del carburante).
 *
 * Su tutte le specie, come «Spesa per tipo»: qui la domanda è «quando si è speso», non «di chi».
 */
export function MaintenanceSpendByMonthChart({ rows }: { rows: MonthSpend[] }) {
  const animation = chartAnimation(useReducedMotion())

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={<CalendarClock size={18} />}
        title="Nessuna spesa da distribuire nel tempo"
        description="Compare appena una voce del registro ha un importo e una data."
      />
    )
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={rows} margin={{ top: 6, right: 6, left: -14, bottom: 0 }}>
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
            value >= 1000 ? `${num(value / 1000, 0)}k €` : `${num(value, 0)} €`
          }
        />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          cursor={{ fill: 'color-mix(in oklab, currentColor 6%, transparent)' }}
          labelFormatter={(label) => monthLabel(String(label))}
          formatter={(value) => [euro(Number(value)), 'Spesa'] as [string, string]}
        />
        <Bar
          dataKey="amount"
          fill={CHART.series.km}
          radius={[5, 5, 0, 0]}
          maxBarSize={38}
          {...animation}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
