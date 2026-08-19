import { cn } from '@/lib/cn'

export interface LoadBarProps {
  label: string
  /** Già formattato da chi la disegna: qui non si converte niente. */
  value: string
  /** Quanto è pieno, da 0 a 1. Oltre 1 significa oltre la capacità. */
  ratio: number
  over: boolean
}

/**
 * Quanto è carico un mezzo, su una dimensione sola.
 *
 * **Il colore qui dice uno stato e non decora**: rosso significa «oltre la capacità dichiarata»,
 * che è la sola cosa che questa barra deve saper gridare. Tutto il resto — riempimento normale,
 * traccia, testo — vive di `--primary` e dei grigi, come [D12](../../../docs/work-plan/00-decisioni-tecniche.md)
 * pretende.
 */
export function LoadBar({ label, value, ratio, over }: LoadBarProps) {
  const percent = Math.min(100, Math.max(0, ratio * 100))

  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2 text-[13px]">
        <span className="text-subtle">{label}</span>
        <span className={cn('tnum', over ? 'text-danger font-medium' : 'text-muted')}>{value}</span>
      </div>
      {/* La barra è decorativa: il numero accanto dice già tutto, e un secondo annuncio
          ripeterebbe la stessa cosa a chi ascolta invece di guardare. */}
      <div aria-hidden className="mt-1 h-1.5 rounded-full bg-surface-3 overflow-hidden">
        <div
          className={cn('h-full rounded-full', over ? 'bg-danger' : 'bg-primary')}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
