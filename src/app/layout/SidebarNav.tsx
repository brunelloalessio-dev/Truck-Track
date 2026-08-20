import { useActiveCompany } from '@/app/data'
import { navItemsFor, NAV_SECONDARY } from './navItems'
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
 * divergerebbero alla prima voce aggiunta. **Vale anche adesso che l'elenco dipende dalla specie**:
 * la barra e il pannello leggono lo stesso `navItemsFor`, montati insieme, quindi non possono
 * mostrare due menu diversi.
 *
 * **Da qui la navigazione legge dati, per la prima volta nel progetto.** Fino a oggi `SidebarNav`
 * era un elenco costante e questo componente non aveva nessuna dipendenza: ora `useActiveCompany`
 * lo ridisegna a ogni cambio di titolare. Il ripiego a `'business'` copre la frazione di secondo
 * prima che Dexie risponda e il caso di nessun titolare — mostrare sette voci e poi otto sarebbe
 * peggio che mostrarne otto e togliere «Autisti» una volta sola.
 */
export function SidebarNav({ collapsed = false, onNavigate }: SidebarNavProps) {
  const company = useActiveCompany()
  const primary = navItemsFor(company?.kind ?? 'business')

  return (
    <nav className="flex-1 p-2.5 space-y-0.5 overflow-y-auto">
      {primary.map((item) => (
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
