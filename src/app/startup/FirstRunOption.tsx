import type { ReactNode } from 'react'
import { Spinner } from '@/components/ui'
import { cn } from '@/lib/cn'

export interface FirstRunOptionProps {
  icon: ReactNode
  title: string
  description: string
  onSelect: () => void
  disabled?: boolean
  busy?: boolean
}

/**
 * Una delle tre strade del primo avvio.
 *
 * Non è un `Button` della libreria: quelli sono alti quanto una riga, e qui ogni scelta deve
 * portarsi dietro la propria spiegazione — è la spiegazione a evitare che si scelga «dati
 * dimostrativi» credendo di recuperare i propri.
 */
export function FirstRunOption({
  icon,
  title,
  description,
  onSelect,
  disabled,
  busy,
}: FirstRunOptionProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        'w-full text-left flex items-start gap-3 rounded-xl border border-border bg-surface p-3.5',
        'transition-colors hover:border-border-strong hover:bg-surface-2',
        'disabled:opacity-45 disabled:pointer-events-none',
      )}
    >
      <span className="h-8 w-8 shrink-0 rounded-lg bg-surface-3 grid place-items-center text-fg">
        {busy ? <Spinner size={15} /> : icon}
      </span>
      <span className="min-w-0">
        <span className="block text-[16px] font-medium text-fg">{title}</span>
        <span className="block text-[14px] text-muted mt-0.5 leading-relaxed">{description}</span>
      </span>
    </button>
  )
}
