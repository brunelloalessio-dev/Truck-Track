import { useSyncExternalStore } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db/db'
import { DEFAULT_SETTINGS, settingsRepo } from '@/db/repositories'
import { getOrsApiKey, subscribeOrsApiKey } from '@/services/apiKey'
import { getLastBackupAt, subscribeLastBackup } from '@/services/backupJournal'
import { prefersReducedMotion, subscribeReducedMotion } from '@/lib/reducedMotion'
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

export function useCompanies() {
  return useLiveQuery(() => db.companies.orderBy('name').toArray(), [], [])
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
  return useLiveQuery(async () => (id ? db.companies.get(id) : undefined), [id])
}

export function useVehicles(companyId?: string) {
  return useLiveQuery(
    async () => {
      if (!companyId) return []
      const list = await db.vehicles.where('companyId').equals(companyId).toArray()
      return list.sort((a, b) => a.name.localeCompare(b.name))
    },
    [companyId],
    [],
  )
}

export function useVehicle(id?: string) {
  return useLiveQuery(async () => (id ? db.vehicles.get(id) : undefined), [id])
}

export function useDepots(companyId?: string) {
  return useLiveQuery(
    async () => (companyId ? db.depots.where('companyId').equals(companyId).toArray() : []),
    [companyId],
    [],
  )
}

export function usePlaces(companyId?: string) {
  return useLiveQuery(
    async () => {
      if (!companyId) return []
      const list = await db.places.where('companyId').equals(companyId).toArray()
      return list.sort((a, b) => a.label.localeCompare(b.label))
    },
    [companyId],
    [],
  )
}

export function useTrips(companyId?: string) {
  return useLiveQuery(
    async () => {
      if (!companyId) return []
      const list = await db.trips.where('companyId').equals(companyId).toArray()
      return list.sort((a, b) => b.date.localeCompare(a.date))
    },
    [companyId],
    [],
  )
}

export function useTrip(id?: string) {
  return useLiveQuery(async () => (id ? db.trips.get(id) : undefined), [id])
}

export function useStops(tripId?: string) {
  return useLiveQuery(
    async () => {
      if (!tripId) return []
      const list = await db.stops.where('tripId').equals(tripId).toArray()
      return list.sort((a, b) => a.seq - b.seq)
    },
    [tripId],
    [],
  )
}

export function useRoutes(tripId?: string) {
  return useLiveQuery(
    async () => (tripId ? db.routes.where('tripId').equals(tripId).toArray() : []),
    [tripId],
    [],
  )
}

/** Tutti i percorsi della company, usati dai riepiloghi e dai grafici. */
export function useCompanyRoutes(companyId?: string) {
  return useLiveQuery(
    async () => {
      if (!companyId) return []
      const trips = await db.trips.where('companyId').equals(companyId).toArray()
      const tripIds = new Set(trips.map((t) => t.id))
      const routes = await db.routes.toArray()
      return routes.filter((r) => tripIds.has(r.tripId))
    },
    [companyId],
    [],
  )
}

/** Tutte le tappe della company, usate dai riepiloghi e dai grafici. */
export function useCompanyStops(companyId?: string) {
  return useLiveQuery(
    async () => {
      if (!companyId) return []
      const trips = await db.trips.where('companyId').equals(companyId).toArray()
      const tripIds = new Set(trips.map((trip) => trip.id))
      const stops = await db.stops.toArray()
      return stops.filter((stop) => tripIds.has(stop.tripId))
    },
    [companyId],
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
