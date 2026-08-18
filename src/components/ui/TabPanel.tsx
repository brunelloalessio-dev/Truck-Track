import type { ReactNode } from 'react'
import * as RadixTabs from '@radix-ui/react-tabs'

export function TabPanel({ value, children }: { value: string; children: ReactNode }) {
  return (
    <RadixTabs.Content value={value} className="pt-4 data-[state=active]:animate-in">
      {children}
    </RadixTabs.Content>
  )
}
