/** Impostazioni condivise dei grafici, così mantengono lo stesso linguaggio visivo. */
export const CHART = {
  grid: 'color-mix(in oklab, currentColor 10%, transparent)',
  axis: { fontSize: 11, fill: 'var(--fg-subtle)' },
  series: {
    carburante: 'var(--accent)',
    pedaggi: '#5aa9ff',
    autista: '#35c08a',
    altro: '#a78bfa',
    km: 'var(--accent)',
    viaggi: '#5aa9ff',
  },
} as const

export const TOOLTIP_STYLE = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 12,
  boxShadow: 'var(--shadow-lg)',
  fontSize: 12,
  color: 'var(--fg)',
  padding: '8px 10px',
} as const
