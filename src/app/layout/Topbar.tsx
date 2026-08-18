import { ApiUsageBadge } from './ApiUsageBadge'
import { CompanySwitcher } from './CompanySwitcher'
import { ThemeToggle } from './ThemeToggle'

export function Topbar() {
  return (
    <header className="h-14 shrink-0 border-b border-border bg-surface/80 backdrop-blur-md sticky top-0 z-30">
      <div className="h-full px-4 flex items-center gap-3">
        <CompanySwitcher />
        <div className="flex-1" />
        <ApiUsageBadge />
        <ThemeToggle />
      </div>
    </header>
  )
}
