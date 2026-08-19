import { useSyncExternalStore } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  companyRepo,
  companySettingsRepo,
  DEFAULT_COMPANY_SETTINGS,
  DEFAULT_SETTINGS,
  depotRepo,
  driverRepo,
  fuelPriceRepo,
  maintenanceRecordRepo,
  maintenanceScheduleRepo,
  placeRepo,
  routeRepo,
  settingsRepo,
  stopRepo,
  tripRepo,
  vehicleRepo,
} from '@/db/repositories'
import type { MaintenanceSubjectKind } from '@/entities/maintenance'
import { getOrsApiKey, subscribeOrsApiKey } from '@/services/apiKey'
import { getLastBackupAt, subscribeLastBackup } from '@/services/backupJournal'
import { prefersReducedMotion, subscribeReducedMotion } from '@/lib/reducedMotion'
import type { CompanySettings, FuelPrice } from '@/entities/pricing'
import type { Settings } from '@/entities/types'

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

export function useActiveCompanyId(): string | undefined {
  const settings = useSettings()
  const companies = useCompanies()
  if (settings.activeCompanyId && companies.some((c) => c.id === settings.activeCompanyId)) {
    return settings.activeCompanyId
  }
  return companies[0]?.id
}

export function useActiveCompany() {
  const id = useActiveCompanyId()
  return useLiveQuery(async () => (id ? companyRepo.get(id) : undefined), [id])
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

// ----------------------------------------------- Rubrica e registro (blocco 4)

/** Le persone della rubrica. Le archiviate restano fuori se non le si chiede — vedi `useVehicles`. */
export function useDrivers(companyId?: string, options?: { includeArchived?: boolean }) {
  const includeArchived = options?.includeArchived ?? false
  return useLiveQuery(
    async () => {
      if (!companyId) return []
      const list = await driverRepo.listByCompany(companyId)
      const visible = includeArchived ? list : list.filter((d) => d.archivedAt === null)
      return visible.sort((a, b) => a.name.localeCompare(b.name))
    },
    [companyId, includeArchived],
    [],
  )
}

/**
 * Una persona, archiviata o no.
 *
 * Non filtra: si arriva qui da un collegamento, e chi apre la scheda di chi ha lasciato l'azienda
 * deve trovarcela — nasconderla darebbe «persona non trovata» per un mezzo che ancora la cita
 * nello storico.
 */
export function useDriver(id?: string) {
  return useLiveQuery(async () => (id ? driverRepo.get(id) : undefined), [id])
}

export function useMaintenanceRecords(companyId?: string) {
  return useLiveQuery(
    async () => {
      if (!companyId) return []
      const list = await maintenanceRecordRepo.listByCompany(companyId)
      // La più recente in cima: è l'ordine in cui un registro si legge.
      return list.sort((a, b) => b.date.localeCompare(a.date))
    },
    [companyId],
    [],
  )
}

export function useMaintenanceSchedules(companyId?: string) {
  return useLiveQuery(
    async () => (companyId ? maintenanceScheduleRepo.listByCompany(companyId) : []),
    [companyId],
    [],
  )
}

/**
 * Le scadenze di **tutte** le aziende.
 *
 * È l'unica lettura del progetto che ignora l'azienda attiva, e lo fa apposta: una scadenza
 * invisibile perché si stava guardando un'altra azienda è una scadenza che si scopre in ritardo,
 * ed è esattamente il caso che il riquadro delle incombenze esiste per evitare.
 */
export function useAllSchedules() {
  return useLiveQuery(() => maintenanceScheduleRepo.listAll(), [], [])
}

/**
 * Mezzi e persone di **tutte** le aziende, archiviati compresi.
 *
 * Serve al riquadro delle incombenze, che legge le scadenze di tutte le aziende e deve saper dire
 * di chi è ciascuna: un mezzo archiviato non va assegnato a un viaggio, ma la sua targa serve
 * comunque a leggere una riga che lo cita.
 *
 * Sta qui e non dentro il componente perché è dove l'interfaccia va a chiedere i dati — la
 * convenzione vale anche quando la query è composta invece che diretta.
 */
export function useAllSubjects(companyIds: string[]) {
  // La chiave è la stringa e non l'array: `useLiveQuery` confronta le dipendenze per identità, e
  // un array ricostruito a ogni render rieseguirebbe la query a ogni render.
  const key = companyIds.join(',')
  return useLiveQuery(
    async () => {
      const ids = key === '' ? [] : key.split(',')
      const [vehicles, drivers] = await Promise.all([
        Promise.all(ids.map((id) => vehicleRepo.listByCompany(id))),
        Promise.all(ids.map((id) => driverRepo.listByCompany(id))),
      ])
      return { vehicles: vehicles.flat(), drivers: drivers.flat() }
    },
    [key],
    { vehicles: [], drivers: [] },
  )
}

/** Le voci di registro di un intestatario: è ciò che alimenta la vista per mezzo e per persona. */
export function useSubjectRecords(kind?: MaintenanceSubjectKind, id?: string) {
  return useLiveQuery(
    async () => {
      if (!kind || !id) return []
      const list = await maintenanceRecordRepo.listBySubject({ kind, id })
      return list.sort((a, b) => b.date.localeCompare(a.date))
    },
    [kind, id],
    [],
  )
}

export function useSubjectSchedules(kind?: MaintenanceSubjectKind, id?: string) {
  return useLiveQuery(
    async () => (kind && id ? maintenanceScheduleRepo.listBySubject({ kind, id }) : []),
    [kind, id],
    [],
  )
}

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
