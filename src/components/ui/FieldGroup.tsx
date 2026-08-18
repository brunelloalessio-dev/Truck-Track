import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { FIELD_HINT_CLASS, FIELD_LABEL_CLASS } from './fieldClass'

export interface FieldGroupProps {
  label: ReactNode
  hint?: ReactNode
  children: ReactNode
  className?: string
}

/**
 * Variante di `Field` per i gruppi di controlli: scelta della tipologia, tavolozza colori,
 * qualsiasi insieme di bottoni o caselle.
 *
 * Non usa `<label>`, e la differenza non è cosmetica. Un'etichetta si associa sempre a un solo
 * controllo, e quando i figli sono più bottoni il browser sceglie il primo: cliccare il testo
 * dell'etichetta ne attiva davvero uno, cambiando un valore che nessuno ha chiesto di cambiare.
 * Qui il collegamento passa da `role="group"` più `aria-labelledby`, che dà un nome all'insieme
 * senza attivare nulla, e il suggerimento resta una descrizione invece di finire dentro il nome.
 */
export function FieldGroup({ label, hint, children, className }: FieldGroupProps) {
  const labelId = useId()
  const hintId = useId()

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      aria-describedby={hint ? hintId : undefined}
      className={cn('block', className)}
    >
      <span id={labelId} className={FIELD_LABEL_CLASS}>
        {label}
      </span>
      {children}
      {hint && (
        <span id={hintId} className={FIELD_HINT_CLASS}>
          {hint}
        </span>
      )}
    </div>
  )
}
