import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { FIELD_HINT_CLASS, FIELD_LABEL_CLASS } from './fieldClass'

export interface FieldProps {
  label?: ReactNode
  hint?: ReactNode
  children: ReactNode
  className?: string
}

/**
 * Etichetta più un singolo controllo. Per un gruppo di bottoni o di caselle serve `FieldGroup`:
 * un `<label>` si associa sempre a un solo controllo, e con più figli attivabili ne sceglie uno.
 */
export function Field({ label, hint, children, className }: FieldProps) {
  return (
    <label className={cn('block', className)}>
      {label && <span className={FIELD_LABEL_CLASS}>{label}</span>}
      {children}
      {hint && <span className={FIELD_HINT_CLASS}>{hint}</span>}
    </label>
  )
}
