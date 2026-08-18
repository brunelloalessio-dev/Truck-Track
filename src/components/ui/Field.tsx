import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface FieldProps {
  label?: ReactNode
  hint?: ReactNode
  children: ReactNode
  className?: string
}

export function Field({ label, hint, children, className }: FieldProps) {
  return (
    <label className={cn('block', className)}>
      {label && (
        <span className="block text-[11px] font-medium text-muted uppercase tracking-wide mb-1.5">
          {label}
        </span>
      )}
      {children}
      {hint && <span className="block text-[11px] text-subtle mt-1">{hint}</span>}
    </label>
  )
}
