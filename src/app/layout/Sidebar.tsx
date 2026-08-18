import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { LogoMark } from '@/components/LogoMark'
import { cn } from '@/lib/cn'
import { useUi } from '@/store/ui'
import { NAV_PRIMARY, NAV_SECONDARY } from './navItems'
import { SidebarNavItem } from './SidebarNavItem'

export function Sidebar() {
  const collapsed = useUi((state) => state.sidebarCollapsed)
  const toggle = useUi((state) => state.toggleSidebar)

  return (
    <aside
      className={cn(
        'shrink-0 border-r border-border bg-surface flex flex-col',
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

      <nav className="flex-1 p-2.5 space-y-0.5 overflow-y-auto">
        {NAV_PRIMARY.map((item) => (
          <SidebarNavItem key={item.to} item={item} collapsed={collapsed} />
        ))}
        <div className="pt-3 mt-3 border-t border-border space-y-0.5">
          {NAV_SECONDARY.map((item) => (
            <SidebarNavItem key={item.to} item={item} collapsed={collapsed} />
          ))}
        </div>
      </nav>

      <div className="p-2.5 border-t border-border">
        <button
          type="button"
          onClick={toggle}
          className={cn(
            'w-full h-9 rounded-lg flex items-center gap-2.5 px-2.5',
            'text-muted hover:text-fg hover:bg-surface-3 transition-colors',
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
