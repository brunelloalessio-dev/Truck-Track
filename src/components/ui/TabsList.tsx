import type { ReactNode } from 'react'
import * as RadixTabs from '@radix-ui/react-tabs'

export function TabsList({ children }: { children: ReactNode }) {
  return (
    <RadixTabs.List className="flex items-center gap-1 border-b border-border overflow-x-auto">
      {children}
    </RadixTabs.List>
  )
}
