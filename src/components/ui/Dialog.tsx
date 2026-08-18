import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from './Button'

export interface DialogProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}

/**
 * Finestra modale montata direttamente su `document.body`.
 *
 * Il portale non è un dettaglio: un elemento in posizione fissa viene comunque confinato
 * dal primo antenato con una trasformazione, un filtro o un contenimento attivo. Dentro
 * l'albero della pagina la finestra finirebbe ritagliata dal proprio contenitore, che è
 * esattamente ciò che non deve succedere a una modale.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  wide,
}: DialogProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[3px]" onClick={onClose} aria-hidden />

      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          'relative w-full flex flex-col',
          'max-h-[calc(100dvh-3rem)]',
          'bg-surface border border-border rounded-2xl shadow-[var(--shadow-lg)] animate-in',
          wide ? 'max-w-3xl' : 'max-w-lg',
        )}
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3 border-b border-border shrink-0">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
            {description && <p className="text-[13px] text-muted mt-0.5">{description}</p>}
          </div>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Chiudi">
            <X size={16} />
          </Button>
        </div>

        {/* Il corpo scorre da solo: la finestra non esce mai dallo schermo. */}
        <div className="px-5 py-4 overflow-y-auto flex-1 min-h-0">{children}</div>

        {footer && (
          <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-border bg-surface-2/50 rounded-b-2xl shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
