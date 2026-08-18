import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Card } from './Card'

export type StatTone = 'neutral' | 'primary' | 'success' | 'danger'

const TONES: Record<StatTone, string> = {
  neutral: 'text-fg',
  primary: 'text-primary',
  success: 'text-success',
  danger: 'text-danger',
}

export interface StatProps {
  label: string
  value: ReactNode
  unit?: string
  hint?: ReactNode
  icon?: ReactNode
  tone?: StatTone
}

export function Stat({ label, value, unit, hint, icon, tone = 'neutral' }: StatProps) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[13px] font-medium uppercase tracking-wide text-muted">{label}</span>
        {icon && <span className="text-subtle shrink-0">{icon}</span>}
      </div>
      <div
        className={cn(
          'mt-2 text-[28px] font-semibold tracking-tight tnum leading-none',
          TONES[tone],
        )}
      >
        {value}
        {unit && <span className="text-[16px] font-medium text-muted ml-1">{unit}</span>}
      </div>
      {hint && <div className="mt-1.5 text-[13px] text-subtle">{hint}</div>}
    </Card>
  )
}
