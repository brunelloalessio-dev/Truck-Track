import type { ReactNode } from 'react'
import { useTabs } from './tabsContext'

export function TabPanel({ value, children }: { value: string; children: ReactNode }) {
  const { value: active } = useTabs()
  if (active !== value) return null
  return <div className="pt-4 animate-in">{children}</div>
}
