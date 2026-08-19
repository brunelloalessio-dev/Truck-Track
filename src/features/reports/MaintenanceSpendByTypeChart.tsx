import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { PieChart } from 'lucide-react'
import { EmptyState } from '@/components/ui'
import { euro } from '@/lib/format'
import { useReducedMotion } from '@/app/data'
import { CHART, chartAnimation, TOOLTIP_STYLE } from './chartTheme'
import type { TypeSpend } from '@/services/maintenanceReports'

/**
 * Spesa di manutenzione per tipo di voce, su tutte le specie — mezzi, persone, azienda insieme:
 * qui la domanda è «per che cosa si spende», non «di chi è la spesa».
 *
 * **Barre orizzontali e non verticali**: le etichette del catalogo («Taratura cronotachigrafo»,
 * «Licenza comunitaria») non stanno su un asse verticale senza sovrapporsi, lo stesso motivo per
 * cui `VehicleCostBreakdown` usa `layout="vertical"`. Una sola serie di importi, quindi un solo
 * colore della rampa: il limite di quattro serie non si applica.
 */
export function MaintenanceSpendByTypeChart({ rows }: { rows: TypeSpend[] }) {
  const animation = chartAnimation(useReducedMotion())

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={<PieChart size={18} />}
        title="Nessuna spesa da ripartire per tipo"
        description="Compare appena una voce del registro ha un importo, qualunque sia l'intestatario."
      />
    )
  }

  // Un'etichetta per riga: sotto una certa altezza le barre si schiacciano fino a sparire.
  const height = Math.max(180, rows.length * 32 + 24)

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} layout="vertical" margin={{ top: 6, right: 16, left: 0, bottom: 0 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="label"
          tick={CHART.axis}
          tickLine={false}
          axisLine={false}
          width={148}
        />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          cursor={{ fill: 'color-mix(in oklab, currentColor 6%, transparent)' }}
          formatter={(value) => [euro(Number(value)), 'Spesa'] as [string, string]}
        />
        <Bar
          dataKey="amount"
          fill={CHART.series.km}
          radius={[0, 5, 5, 0]}
          maxBarSize={22}
          {...animation}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
