import { useMemo, useSyncExternalStore } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  carrierRepo,
  companyRepo,
  companySettingsRepo,
  DEFAULT_COMPANY_SETTINGS,
  DEFAULT_SETTINGS,
  depotRepo,
  fuelPriceRepo,
  placeRepo,
  routeRepo,
  settingsRepo,
  stopRepo,
  tripRepo,
  vehicleRepo,
} from '@/db/repositories'
import { getOrsApiKey, subscribeOrsApiKey } from '@/services/apiKey'
import { getLastBackupAt, subscribeLastBackup } from '@/services/backupJournal'
import { pickActiveCompanyId } from '@/lib/activeCompany'
import { prefersReducedMotion, subscribeReducedMotion } from '@/lib/reducedMotion'
import { activeCostItems } from '@/services/costs'
import type { ActiveCostItems, CompanySettings, FuelPrice } from '@/entities/pricing'
import type { Settings } from '@/entities/company'
/**
 * Hook di lettura reattiva. Dexie notifica i componenti quando i dati cambiano,
 * quindi non serve uno stato globale duplicato.
 *
 * **Due letture non passano da Dexie, ed è deliberato.** La chiave del servizio di routing e la
 * data dell'ultimo backup vivono fuori dalle tabelle, per restare fuori dal file di backup: la
 * loro sorgente non è una query, quindi la reattività arriva da `useSyncExternalStore` invece che
 * da `useLiveQuery`. Restano qui perché è qui che l'interfaccia va a leggere — la convenzione che
 * conta è quella, non lo strumento.
 */

export function useSettings(): Settings {
  return useLiveQuery(async () => settingsRepo.get(), [], DEFAULT_SETTINGS) ?? DEFAULT_SETTINGS
}

/**
 * Le tariffe operative dell'azienda: costo dell'autista, pedaggi, strade a pedaggio.
 *
 * **Senza `companyId` restituisce i predefiniti invece di niente**, e la scelta si vede solo nel
 * momento in cui conta: un componente che stia ancora aspettando l'azienda attiva riceverebbe
 * altrimenti tariffe a zero e mostrerebbe un costo dell'autista nullo per una frazione di secondo,
 * cioè un numero sbagliato invece di uno provvisorio.
 */
export function useCompanySettings(companyId?: string): CompanySettings {
  const fallback: CompanySettings = { ...DEFAULT_COMPANY_SETTINGS, companyId: companyId ?? '' }
  return (
    useLiveQuery(
      async () => (companyId ? companySettingsRepo.get(companyId) : fallback),
      [companyId],
      fallback,
    ) ?? fallback
  )
}

/**
 * Lo storico dei prezzi dei carburanti dell'azienda.
 *
 * Si legge **intero** e non filtrato per data, perché è `priceAt` a scegliere la voce giusta per
 * ciascun viaggio: una pagina di report valorizza otto mesi di viaggi con date tutte diverse, e
 * una query per data sarebbe una query per viaggio. Sono una decina di righe per azienda.
 */
export function useFuelPrices(companyId?: string): FuelPrice[] {
  return useLiveQuery(
    async () => (companyId ? fuelPriceRepo.listByCompany(companyId) : []),
    [companyId],
    [],
  )
}

export function useCompanies() {
  return useLiveQuery(() => companyRepo.list(), [], [])
}

/**
 * Il titolare attivo: quello scelto, oppure un ripiego.
 *
 * La regola del ripiego — e la falla misurata da cui nasce — sta in `pickActiveCompanyId`, che è
 * pura e collaudata: la stessa domanda se la fa `useSetupProgress`, e due copie di un ordine di
 * preferenza divergono al primo ripensamento.
 */
export function useActiveCompanyId(): string | undefined {
  const settings = useSettings()
  const companies = useCompanies()
  return pickActiveCompanyId(settings, companies)
}

export function useActiveCompany() {
  const id = useActiveCompanyId()
  return useCompany(id)
}

/**
 * Un titolare qualunque, per identificativo.
 *
 * Serve a chi lavora su dati che **non** appartengono al titolare attivo: la scheda di un mezzo
 * raggiunta da un collegamento, il pianificatore di un viaggio di un'altra azienda. Le due cose
 * possono non coincidere, ed è il motivo per cui `useTripPlanner` legge `trip.companyId` invece di
 * `useActiveCompanyId`.
 */
export function useCompany(id?: string) {
  return useLiveQuery(async () => (id ? companyRepo.get(id) : undefined), [id])
}

/**
 * Le voci di costo che un titolare paga, pronte da passare a `computeCost`.
 *
 * **Finché la specie non è nota vale il caso aziendale**, che è il comportamento di sempre: un
 * predefinito diverso da quello definitivo mostrerebbe per una frazione di secondo un costo che poi
 * cambia da solo, ed è il genere di numero che nessuno fa in tempo a mettere in dubbio.
 */
export function useActiveCostItems(companyId?: string): ActiveCostItems {
  const company = useCompany(companyId)
  return activeCostItems(company?.kind ?? 'business')
}

/**
 * I mezzi dell'azienda. **Gli archiviati restano fuori**, se non li si chiede.
 *
 * È la metà visibile di [D26](../../docs/work-plan/00-decisioni-tecniche.md): un mezzo venduto non
 * deve comparire fra quelli che si possono assegnare a un viaggio, e la sua storia deve restare
 * consultabile.
 *
 * **Chi fa i conti deve chiedere `includeArchived: true`, e la trappola è stata misurata.** Il
 * valore predefinito nasconde righe, e `summarizeTrip` senza il mezzo prende il ramo `emptyCost()`
 * — che è zero su **ogni** campo, distanza e durata comprese. Con i report lasciati al valore
 * predefinito, archiviare un mezzo toglieva **4.585 € e 6.808 km** da otto mesi di consuntivo già
 * chiuso, mentre la conferma prometteva che i totali passati non sarebbero cambiati: cioè
 * esattamente il difetto che D26 esiste per togliere, rientrato dalla finestra.
 *
 * La regola che ne esce: **si filtra dove un mezzo si sceglie, non dove si conta.** Elenco della
 * flotta e assegnazione a un viaggio filtrano; report, riepiloghi e registro no.
 */
export function useVehicles(companyId?: string, options?: { includeArchived?: boolean }) {
  const includeArchived = options?.includeArchived ?? false
  return useLiveQuery(
    async () => {
      if (!companyId) return []
      const list = await vehicleRepo.listByCompany(companyId)
      // Il filtro è in JavaScript e non un indice: IndexedDB non accetta `null` come chiave, quindi
      // un indice su `archivedAt` conterrebbe le sole righe archiviate — l'opposto di ciò che serve.
      const visible = includeArchived ? list : list.filter((v) => v.archivedAt === null)
      return visible.sort((a, b) => a.name.localeCompare(b.name))
    },
    [companyId, includeArchived],
    [],
  )
}

export function useVehicle(id?: string) {
  return useLiveQuery(async () => (id ? vehicleRepo.get(id) : undefined), [id])
}

/**
 * Le sedi dell'azienda. Vedi `useVehicles`: le archiviate restano fuori se non le si chiede —
 * stesso caso, citato per nome in `src/lib/archivable.ts` — [D32].
 */
export function useDepots(companyId?: string, options?: { includeArchived?: boolean }) {
  const includeArchived = options?.includeArchived ?? false
  return useLiveQuery(
    async () => {
      if (!companyId) return []
      const list = await depotRepo.listByCompany(companyId)
      const visible = includeArchived ? list : list.filter((d) => d.archivedAt === null)
      return visible.sort((a, b) => a.name.localeCompare(b.name))
    },
    [companyId, includeArchived],
    [],
  )
}

/** Vedi `useVehicles`: i luoghi archiviati restano fuori se non li si chiede. */
export function usePlaces(companyId?: string, options?: { includeArchived?: boolean }) {
  const includeArchived = options?.includeArchived ?? false
  return useLiveQuery(
    async () => {
      if (!companyId) return []
      const list = await placeRepo.listByCompany(companyId)
      const visible = includeArchived ? list : list.filter((p) => p.archivedAt === null)
      return visible.sort((a, b) => a.label.localeCompare(b.label))
    },
    [companyId, includeArchived],
    [],
  )
}

export function useTrips(companyId?: string) {
  return useLiveQuery(
    async () => {
      if (!companyId) return []
      const list = await tripRepo.listByCompany(companyId)
      return list.sort((a, b) => b.date.localeCompare(a.date))
    },
    [companyId],
    [],
  )
}

export function useTrip(id?: string) {
  return useLiveQuery(async () => (id ? tripRepo.get(id) : undefined), [id])
}

// `stopRepo.listByTrip` ordina già per `seq`: un secondo sort qui sarebbe ridondante.
export function useStops(tripId?: string) {
  return useLiveQuery(async () => (tripId ? stopRepo.listByTrip(tripId) : []), [tripId], [])
}

export function useRoutes(tripId?: string) {
  return useLiveQuery(async () => (tripId ? routeRepo.listByTrip(tripId) : []), [tripId], [])
}

/**
 * Tutti i percorsi della company, usati dai riepiloghi e dai grafici.
 *
 * **Da oggi passa da un indice**, e non è un dettaglio di prestazioni: fino alla `version(2)` qui
 * si leggeva `db.routes.toArray()` — la tabella **intera di tutte le aziende** — per poi filtrare
 * in JavaScript, e su `routes` ogni riga si trascina dietro la geometria completa del percorso.
 * `companyId` sulla riga esiste esattamente per togliere questa lettura.
 */
export function useCompanyRoutes(companyId?: string) {
  return useLiveQuery(
    async () => (companyId ? routeRepo.listByCompany(companyId) : []),
    [companyId],
    [],
  )
}

/** Tutte le tappe della company. Vedi `useCompanyRoutes`: stessa lettura, stesso motivo. */
export function useCompanyStops(companyId?: string) {
  return useLiveQuery(
    async () => (companyId ? stopRepo.listByCompany(companyId) : []),
    [companyId],
    [],
  )
}

/**
 * I vettori dell'azienda — Step 19. Vedi `useVehicles`: gli archiviati restano fuori se non li si
 * chiede, e chi conta chiede `includeArchived: true` — [D32](../../docs/work-plan/00-decisioni-tecniche.md).
 *
 * **Il filtro su `companyId` sta fuori dalla query, ed è la lezione del blocco 9 bis.**
 * `useLiveQuery` restituisce il risultato precedente finché la query nuova non risponde: cambiando
 * azienda, per un istante arriverebbero i vettori dell'altra. Filtrando il risultato, l'istante
 * stantio diventa un elenco vuoto invece di un elenco sbagliato. Un garage riceve sempre `[]`:
 * `carrierRepo.create` non gli lascia scrivere un vettore.
 */
export function useCarriers(companyId?: string, options?: { includeArchived?: boolean }) {
  const includeArchived = options?.includeArchived ?? false
  const rows = useLiveQuery(
    async () => {
      if (!companyId) return []
      const list = await carrierRepo.listByCompany(companyId)
      const visible = includeArchived ? list : list.filter((c) => c.archivedAt === null)
      return visible.sort((a, b) => a.name.localeCompare(b.name))
    },
    [companyId, includeArchived],
    [],
  )
  return useMemo(() => rows.filter((carrier) => carrier.companyId === companyId), [rows, companyId])
}

/**
 * I listini di un vettore, tutti: quello in vigore lo sceglie `rateCardAt`, come `priceAt`.
 *
 * **`undefined` finché la lettura non risponde**, e non `[]`: passato a `carrierCost`, un elenco
 * vuoto direbbe per un istante «nessun listino» a chi ce l'ha — uno stato sbagliato, non provvisorio.
 * È la stessa trappola che `useSetupProgress` documenta.
 */
export function useCarrierRateCards(carrierId?: string) {
  const rows = useLiveQuery(
    async () => (carrierId ? carrierRepo.listRateCards(carrierId) : []),
    [carrierId],
  )
  return useMemo(() => rows?.filter((card) => card.carrierId === carrierId), [rows, carrierId])
}

/*
 * **Gli hook della rubrica e del registro sono usciti in `maintenanceData.ts`**, e da qui si
 * riesportano: questo file aveva raggiunto le 350 righe di H3 col blocco 9. È la stessa uscita che
 * `repositories.ts` ha già fatto cinque volte, con la stessa regola — **il percorso di import resta
 * uno solo**, `@/app/data`, perché è quello che le convenzioni dichiarano e perché due strade per
 * la stessa cosa diventano due stili nel giro di un blocco.
 */
export {
  useAllSchedules,
  useAllSubjects,
  useDriver,
  useDrivers,
  useMaintenanceRecords,
  useMaintenanceSchedules,
  useSubjectRecords,
  useSubjectSchedules,
} from './maintenanceData'

/** Stessa uscita, stessa regola: l'avanzamento del primo avvio si legge da `@/app/data`. */
export { setupComplete, useSetupProgress, type SetupProgress } from './setupData'

/**
 * La chiave di OpenRouteService, così com'è scritta. Chi deve usarla per una chiamata la passa
 * prima da `apiKeyForRequests`, che la ripulisce e distingue «vuota» da «assente».
 */
export function useOrsApiKey(): string {
  return useSyncExternalStore(subscribeOrsApiKey, getOrsApiKey, getOrsApiKey)
}

/** Data dell'ultima esportazione riuscita, o `null` se non ne è mai stata fatta una. */
export function useLastBackupAt(): string | null {
  return useSyncExternalStore(subscribeLastBackup, getLastBackupAt, getLastBackupAt)
}

/**
 * La preferenza di sistema «riduci il movimento». Non è un dato dell'archivio, ma sta qui per lo
 * stesso motivo delle due letture sopra: è qui che l'interfaccia va a chiedere le cose.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, prefersReducedMotion)
}
