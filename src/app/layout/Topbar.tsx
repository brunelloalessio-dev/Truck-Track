import { ApiUsageBadge } from './ApiUsageBadge'
import { BackupAgeBadge } from './BackupAgeBadge'
import { CompanySwitcher } from './CompanySwitcher'
import { SidebarPanel } from './SidebarPanel'
import { ThemeToggle } from './ThemeToggle'

export function Topbar() {
  return (
    <header className="h-14 shrink-0 border-b border-border bg-surface/80 backdrop-blur-md sticky top-0 z-30">
      <div className="h-full px-3 tablet:px-4 flex items-center gap-2 tablet:gap-3">
        {/* Sotto la soglia `tablet` è l'unico accesso alla navigazione: sta a sinistra, dove la
            barra laterale sarebbe se lo schermo fosse largo. */}
        <SidebarPanel />
        <CompanySwitcher />
        <div className="flex-1" />
        <BackupAgeBadge />
        <ApiUsageBadge />
        <ThemeToggle />
      </div>
    </header>
  )
}
