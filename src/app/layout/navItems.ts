import {
  BarChart3,
  Building2,
  LayoutDashboard,
  MapPin,
  Route,
  Settings,
  Truck,
  type LucideIcon,
} from 'lucide-react'

export interface NavItemDef {
  to: string
  label: string
  Icon: LucideIcon
  end?: boolean
}

export const NAV_PRIMARY: NavItemDef[] = [
  { to: '/', label: 'Cruscotto', Icon: LayoutDashboard, end: true },
  { to: '/fleet', label: 'Flotta', Icon: Truck },
  { to: '/trips', label: 'Viaggi', Icon: Route },
  { to: '/places', label: 'Luoghi', Icon: MapPin },
  { to: '/reports', label: 'Report', Icon: BarChart3 },
]

export const NAV_SECONDARY: NavItemDef[] = [
  { to: '/companies', label: 'Aziende', Icon: Building2 },
  { to: '/settings', label: 'Impostazioni', Icon: Settings },
]
