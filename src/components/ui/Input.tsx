import type { InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { CONTROL_CLASS } from './controlClass'
import { useFieldControl } from './fieldContext'

export function Input({
  className,
  id,
  'aria-describedby': describedBy,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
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
