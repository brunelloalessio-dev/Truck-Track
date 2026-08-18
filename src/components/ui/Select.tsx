import type { SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { CONTROL_CLASS } from './controlClass'
import { useFieldControl } from './fieldContext'

/**
 * Resta il `<select>` nativo, e non è una scorciatoia: da tastiera è superiore a qualunque
 * reimplementazione — ricerca digitando le prime lettere, Alt più freccia, Home e Fine — e su
 * telefono apre il selettore di sistema, che l'utente già conosce.
 */
export function Select({
  className,
  children,
  id,
  'aria-describedby': describedBy,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  const field = useFieldControl()
  return (
    <select
      {...props}
      id={id ?? field?.controlId}
      aria-describedby={describedBy ?? field?.describedBy}
      aria-invalid={field?.invalid || undefined}
      className={cn(
        CONTROL_CLASS,
        'pr-8 cursor-pointer',
        field?.invalid && 'border-danger',
        className,
      )}
    >
      {children}
    </select>
  )
}
