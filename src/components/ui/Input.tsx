import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'
import { CONTROL_CLASS } from './controlClass'
import { useFieldControl } from './fieldContext'

/**
 * Il tipo include `ref` perché in React 19 è una prop normale: serve a chi deve agganciarsi al
 * campo dall'esterno, come la libreria che governa la ricerca indirizzi.
 */
export function Input({
  className,
  id,
  'aria-describedby': describedBy,
  ...props
}: ComponentPropsWithRef<'input'>) {
  const field = useFieldControl()
  return (
    <input
      {...props}
      id={id ?? field?.controlId}
      aria-describedby={describedBy ?? field?.describedBy}
      aria-invalid={field?.invalid || undefined}
      className={cn(CONTROL_CLASS, field?.invalid && 'border-danger', className)}
    />
  )
}
