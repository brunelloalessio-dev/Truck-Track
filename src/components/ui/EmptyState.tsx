import type { ReactNode } from 'react'

export interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6">
      {icon && (
        <div className="mb-3 h-11 w-11 rounded-xl bg-surface-3 grid place-items-center text-subtle">
          {icon}
        </div>
      )}
      <p className="text-[16px] font-medium text-fg">{title}</p>
      {description && <p className="text-[15px] text-muted mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
