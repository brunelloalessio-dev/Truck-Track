import { NAV_PRIMARY, NAV_SECONDARY } from './navItems'
import { SidebarNavItem } from './SidebarNavItem'

export interface SidebarNavProps {
  /** Solo la barra fissa si riduce a icone: il pannello su schermo stretto è sempre disteso. */
  collapsed?: boolean
  /** Invocata dopo la scelta di una voce: serve al pannello, che a quel punto deve chiudersi. */
  onNavigate?: () => void
}

/**
 * Le voci di navigazione, uguali nella barra fissa e nel pannello.
 *
 * Stanno in un file loro perché i due contenitori sono diversi — un `aside` che occupa spazio e
 * una finestra che ci si mette sopra — ma l'elenco che contengono deve restare uno solo: due copie
 * divergerebbero alla prima voce aggiunta.
 */
export function SidebarNav({ collapsed = false, onNavigate }: SidebarNavProps) {
  return (
    <nav className="flex-1 p-2.5 space-y-0.5 overflow-y-auto">
      {NAV_PRIMARY.map((item) => (
        <SidebarNavItem key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} />
      ))}
      <div className="pt-3 mt-3 border-t border-border space-y-0.5">
        {NAV_SECONDARY.map((item) => (
          <SidebarNavItem key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
      </div>
    </nav>
  )
}
