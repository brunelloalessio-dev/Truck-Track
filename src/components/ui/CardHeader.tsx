import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface CardHeaderProps {
  title: ReactNode
  subtitle?: ReactNode
  action?: ReactNode
  className?: string
}

export function CardHeader({ title, subtitle, action, className }: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-3 px-4 pt-3.5 pb-3', className)}>
      <div className="min-w-0">
        <h3 className="text-[15px] font-semibold text-fg tracking-tight">{title}</h3>
        {subtitle && <p className="text-[14px] text-muted mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
