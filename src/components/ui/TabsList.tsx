import type { ReactNode } from 'react'

export function TabsList({ children }: { children: ReactNode }) {
  return <div className="flex items-center gap-1 border-b border-border overflow-x-auto">{children}</div>
}
