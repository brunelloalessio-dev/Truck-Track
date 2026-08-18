import type { ReactNode } from 'react'
import * as RadixTabs from '@radix-ui/react-tabs'

/**
 * Lo stato attivo non arriva più da un contesto nostro ma dall'attributo `data-state` che Radix
 * mette sull'elemento: è la stessa informazione che leggono le tecnologie assistive, quindi ciò
 * che si vede e ciò che viene annunciato non possono più divergere.
 */
export function TabTrigger({ value, children }: { value: string; children: ReactNode }) {
  return (
    <RadixTabs.Trigger
      value={value}
      className="relative px-3 py-2 touch:min-h-11 text-[15px] font-medium transition-colors whitespace-nowrap text-muted hover:text-fg data-[state=active]:text-fg"
    >
      {children}
      <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary opacity-0 [[data-state=active]>&]:opacity-100" />
    </RadixTabs.Trigger>
  )
}
