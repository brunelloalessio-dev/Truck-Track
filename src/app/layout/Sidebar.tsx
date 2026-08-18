import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { LogoMark } from '@/components/LogoMark'
import { cn } from '@/lib/cn'
import { useUi } from '@/store/ui'
import { SidebarNav } from './SidebarNav'

/**
 * La barra fissa esiste da `tablet` in su. Sotto quella soglia la sostituisce `SidebarPanel`:
 * 228 px tolti a uno schermo da 375 non sono una barra stretta, sono la pagina che sparisce.
 */
export function Sidebar() {
  const collapsed = useUi((state) => state.sidebarCollapsed)
  const toggle = useUi((state) => state.toggleSidebar)

  return (
    <aside
      className={cn(
        'shrink-0 border-r border-border bg-surface hidden tablet:flex flex-col',
        'transition-[width] duration-200 ease-out',
        collapsed ? 'w-[68px]' : 'w-[228px]',
      )}
    >
      <div
        className={cn(
          'h-14 flex items-center border-b border-border',
          collapsed ? 'justify-center' : 'px-4',
        )}
      >
        {collapsed ? <LogoMark size={28} /> : <Logo size={28} />}
      </div>

      <SidebarNav collapsed={collapsed} />

      <div className="p-2.5 border-t border-border">
        <button
          type="button"
          onClick={toggle}
          className={cn(
            'w-full h-9 rounded-lg flex items-center gap-2.5 px-2.5',
            'text-muted hover:text-fg hover:bg-surface-3 transition-colors',
            'touch:min-h-11',
            collapsed && 'justify-center px-0',
          )}
          aria-label={collapsed ? 'Espandi il menu' : 'Riduci il menu'}
        >
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          {!collapsed && <span className="text-[15px]">Riduci</span>}
        </button>
      </div>
    </aside>
  )
}
