import {
  BarChart3,
  Building2,
  LayoutDashboard,
  MapPin,
  Route,
  Settings,
  Truck,
  Users,
  Warehouse,
  Wrench,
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
  // Manutenzioni e Autisti stanno **accanto alla flotta** e non fra le voci secondarie: la rubrica
  // non è una configurazione, è un'anagrafica che si consulta, e le scadenze sono lavoro di ogni
  // giorno come i viaggi.
  { to: '/maintenance', label: 'Manutenzioni', Icon: Wrench },
  { to: '/drivers', label: 'Autisti', Icon: Users },
  { to: '/depots', label: 'Sedi', Icon: Warehouse },
  { to: '/places', label: 'Luoghi', Icon: MapPin },
  { to: '/reports', label: 'Report', Icon: BarChart3 },
]

export const NAV_SECONDARY: NavItemDef[] = [
  { to: '/companies', label: 'Aziende', Icon: Building2 },
  { to: '/settings', label: 'Impostazioni', Icon: Settings },
]
