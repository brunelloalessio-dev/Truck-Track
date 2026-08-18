import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/cn'
import type { NavItemDef } from './navItems'

export interface SidebarNavItemProps {
  item: NavItemDef
  collapsed: boolean
  onNavigate?: () => void
}

export function SidebarNavItem({ item, collapsed, onNavigate }: SidebarNavItemProps) {
  const { to, label, Icon, end } = item
  return (
    <NavLink
      to={to}
      end={end}
      title={collapsed ? label : undefined}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'relative h-9 rounded-lg flex items-center gap-2.5 px-2.5 transition-colors',
          'touch:min-h-11',
          collapsed && 'justify-center px-0',
          isActive
            ? 'bg-primary-soft text-primary font-medium'
            : 'text-muted hover:text-fg hover:bg-surface-3',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && !collapsed && (
            <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-primary" />
          )}
          <Icon size={17} className="shrink-0" />
          {!collapsed && <span className="text-[15px] truncate">{label}</span>}
        </>
      )}
    </NavLink>
  )
}
