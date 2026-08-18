import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { useTabs } from './tabsContext'

export function TabTrigger({ value, children }: { value: string; children: ReactNode }) {
  const { value: active, setValue } = useTabs()
  const isActive = active === value
  return (
    <button
      type="button"
      onClick={() => setValue(value)}
      className={cn(
        'relative px-3 py-2 text-[15px] font-medium transition-colors whitespace-nowrap',
        isActive ? 'text-fg' : 'text-muted hover:text-fg',
      )}
    >
      {children}
      {isActive && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary" />}
    </button>
  )
}
