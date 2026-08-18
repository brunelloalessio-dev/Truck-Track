/**
 * Impostazioni condivise dei grafici.
 *
 * Le serie usano una rampa di grigi, non tinte diverse: l'interfaccia è monocromatica e il colore
 * è riservato agli stati. La rampa è definita in `src/index.css` e si inverte da sola nel tema
 * scuro, dove il primo posto spetta al più chiaro invece che al più scuro.
 *
 * Quattro grigi sono il massimo distinguibile a colpo d'occhio in un grafico impilato: oltre, o
 * senza un'etichetta appoggiata direttamente alla serie, la sola legenda non basta più.
 */
export const CHART = {
  grid: 'color-mix(in oklab, currentColor 10%, transparent)',
  axis: { fontSize: 13, fill: 'var(--fg-subtle)' },
  series: {
    carburante: 'var(--chart-1)',
    pedaggi: 'var(--chart-2)',
    autista: 'var(--chart-3)',
    altro: 'var(--chart-4)',
    km: 'var(--chart-1)',
    viaggi: 'var(--chart-2)',
  },
} as const

/** Nome leggibile di ogni serie, usato dall'etichetta appoggiata alla serie stessa. */
export const SERIES_LABELS = {
  carburante: 'Carburante',
  pedaggi: 'Pedaggi',
  autista: 'Autista',
  altro: 'Altro',
} as const

export const TOOLTIP_STYLE = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 12,
  boxShadow: 'var(--shadow-lg)',
  fontSize: 14,
  color: 'var(--fg)',
  padding: '8px 10px',
} as const
