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
import type { CompanyKind } from '@/entities/company'

export interface NavItemDef {
  to: string
  label: string
  Icon: LucideIcon
  end?: boolean
}

const NAV_PRIMARY_BUSINESS: NavItemDef[] = [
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

/**
 * Come si chiamano le stesse voci nell'area personale — `null` vuol dire «non compare».
 *
 * **Il criterio, scritto qui perché non si riapra a ogni voce nuova:** nell'area personale si parla
 * all'utente singolo, non a un'organizzazione. Dove l'azienda dice il **ruolo** — la flotta, i
 * viaggi dell'impresa, le sedi — il garage dice il **possesso**: i tuoi mezzi, i tuoi viaggi, i
 * punti da cui parti. «Autisti» sparisce del tutto perché non è un nome da cambiare: un autista è
 * una persona che si paga, e nel garage chi guida sei tu — è la stessa riga di `PERSONAL_COST_ITEMS`
 * vista dal lato della navigazione.
 *
 * Le voci che non compaiono qui — Cruscotto, Manutenzioni, Report — hanno già un nome che non parla
 * di organizzazione, e riscriverle sarebbe cambiare per il gusto di cambiare.
 */
const PERSONAL_LABELS: Record<string, string | null> = {
  '/fleet': 'I tuoi mezzi',
  '/trips': 'I tuoi viaggi',
  '/drivers': null,
  '/depots': 'Punti di partenza',
  '/places': 'Luoghi preferiti',
}

/**
 * **Derivato e non riscritto**, così l'invariante regge da sola: i percorsi `to` e le icone restano
 * quelli aziendali, cambia solo l'etichetta. Due elenchi battuti a mano divergerebbero alla prima
 * voce aggiunta, e la divergenza sarebbe un percorso sbagliato — cioè una pagina che non si apre —
 * invece di un nome fuori registro.
 */
const NAV_PRIMARY_PERSONAL: NavItemDef[] = NAV_PRIMARY_BUSINESS.filter(
  (item) => PERSONAL_LABELS[item.to] !== null,
).map((item) => ({ ...item, label: PERSONAL_LABELS[item.to] ?? item.label }))

/**
 * Le voci primarie del titolare attivo.
 *
 * **Cambia il nome, non la funzionalità**: a parte «Autisti», che nel garage non esiste, i percorsi
 * sono gli stessi nelle due specie. Un collegamento salvato, un ritorno indietro del browser o una
 * pagina aperta mentre si cambia titolare continuano quindi a funzionare.
 */
export function navItemsFor(kind: CompanyKind): NavItemDef[] {
  return kind === 'personal' ? NAV_PRIMARY_PERSONAL : NAV_PRIMARY_BUSINESS
}

// **Le voci secondarie non dipendono dalla specie**, per decisione del committente. La pagina che
// «Aziende» apre elenca però **tutti** i titolari, garage compresi, e il suo titolo li nomina
// entrambi: la voce e il titolo non coincidono più alla lettera. È voluto finché non si decide
// altrimenti, non una svista.
export const NAV_SECONDARY: NavItemDef[] = [
  { to: '/companies', label: 'Aziende', Icon: Building2 },
  { to: '/settings', label: 'Impostazioni', Icon: Settings },
]
