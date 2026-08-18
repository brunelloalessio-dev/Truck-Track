import type { TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { CONTROL_CLASS } from './controlClass'
import { useFieldControl } from './fieldContext'

export function Textarea({
  className,
  id,
  'aria-describedby': describedBy,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const field = useFieldControl()
  return (
    <textarea
      {...props}
      id={id ?? field?.controlId}
      aria-describedby={describedBy ?? field?.describedBy}
      aria-invalid={field?.invalid || undefined}
      className={cn(
        CONTROL_CLASS,
        'h-auto py-2 min-h-20',
        field?.invalid && 'border-danger',
        className,
      )}
    />
  )
}
