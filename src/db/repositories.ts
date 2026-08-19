import { db, type ApiCacheEntry, type ApiUsageEntry } from './db'
import { newId, nowIso } from '@/lib/id'
import type {
  Company,
  Depot,
  ID,
  Place,
  Settings,
  Stop,
  Trip,
  Vehicle,
  VehicleRoute,
} from '@/entities/types'

/**
 * Livello di accesso ai dati. La UI parla solo con questi oggetti, mai con Dexie.
 * Quando arriverà il server centralizzato basterà una implementazione HTTP con le
 * stesse firme: l'interfaccia utente resta invariata.
 */

export const companyRepo = {
  list: () => db.companies.orderBy('name').toArray(),
  get: (id: ID) => db.companies.get(id),
  async create(data: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>): Promise<Company> {
    const company: Company = { ...data, id: newId('co'), createdAt: nowIso(), updatedAt: nowIso() }
    await db.companies.add(company)
    return company
  },
  update: (id: ID, patch: Partial<Company>) =>
    db.companies.update(id, { ...patch, updatedAt: nowIso() }),
  async remove(id: ID) {
    const trips = await db.trips.where('companyId').equals(id).toArray()
    const tripIds = trips.map((t) => t.id)
    await db.transaction(
      'rw',
      [db.companies, db.depots, db.vehicles, db.places, db.trips, db.stops, db.routes],
      async () => {
        await db.stops.where('tripId').anyOf(tripIds).delete()
        await db.routes.where('tripId').anyOf(tripIds).delete()
        await db.trips.where('companyId').equals(id).delete()
        await db.vehicles.where('companyId').equals(id).delete()
        await db.places.where('companyId').equals(id).delete()
        await db.depots.where('companyId').equals(id).delete()
        await db.companies.delete(id)
      },
    )
  },
}

export const depotRepo = {
  listByCompany: (companyId: ID) => db.depots.where('companyId').equals(companyId).toArray(),
  get: (id: ID) => db.depots.get(id),
  async create(data: Omit<Depot, 'id'>): Promise<Depot> {
    const depot: Depot = { ...data, id: newId('dep') }
    await db.depots.add(depot)
    return depot
  },
  update: (id: ID, patch: Partial<Depot>) => db.depots.update(id, patch),
  remove: (id: ID) => db.depots.delete(id),
}

export const vehicleRepo = {
  listByCompany: (companyId: ID) => db.vehicles.where('companyId').equals(companyId).toArray(),
  get: (id: ID) => db.vehicles.get(id),
  async create(data: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>): Promise<Vehicle> {
    const vehicle: Vehicle = { ...data, id: newId('veh'), createdAt: nowIso(), updatedAt: nowIso() }
    await db.vehicles.add(vehicle)
    return vehicle
  },
  update: (id: ID, patch: Partial<Vehicle>) =>
    db.vehicles.update(id, { ...patch, updatedAt: nowIso() }),
  remove: (id: ID) => db.vehicles.delete(id),
  async duplicate(id: ID): Promise<Vehicle | undefined> {
    const source = await db.vehicles.get(id)
    if (!source) return undefined
    const { id: _drop, createdAt: _c, updatedAt: _u, ...rest } = source
    return vehicleRepo.create({ ...rest, name: `${source.name} (copia)`, plate: '' })
  },
}

export const placeRepo = {
  listByCompany: (companyId: ID) => db.places.where('companyId').equals(companyId).toArray(),
  get: (id: ID) => db.places.get(id),
  async create(data: Omit<Place, 'id' | 'createdAt'>): Promise<Place> {
    const place: Place = { ...data, id: newId('pl'), createdAt: nowIso() }
    await db.places.add(place)
    return place
  },
  update: (id: ID, patch: Partial<Place>) => db.places.update(id, patch),
  remove: (id: ID) => db.places.delete(id),
}

export const tripRepo = {
  listByCompany: (companyId: ID) => db.trips.where('companyId').equals(companyId).toArray(),
  get: (id: ID) => db.trips.get(id),
  async create(data: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>): Promise<Trip> {
    const trip: Trip = { ...data, id: newId('trip'), createdAt: nowIso(), updatedAt: nowIso() }
    await db.trips.add(trip)
    return trip
  },
  update: (id: ID, patch: Partial<Trip>) => db.trips.update(id, { ...patch, updatedAt: nowIso() }),
  async remove(id: ID) {
    await db.transaction('rw', [db.trips, db.stops, db.routes], async () => {
      await db.stops.where('tripId').equals(id).delete()
      await db.routes.where('tripId').equals(id).delete()
      await db.trips.delete(id)
    })
  },
  /**
   * Copia un viaggio con le sue tappe: le consegne ricorrenti sono la norma.
   *
   * Il percorso calcolato **non** si copia, ed è coerente con il resto: dipende dal mezzo, che qui
   * viene azzerato, e verrebbe comunque ricalcolato alla prima apertura.
   *
   * Le due scritture stanno in una transazione, e da oggi non è cerimonia: fino al blocco 3 questa
   * funzione non aveva un solo chiamante, quindi un fallimento a metà non lo vedeva nessuno. Ora ha
   * un pulsante, e un viaggio creato senza le proprie tappe sarebbe un guscio vuoto che l'utente
   * dovrebbe accorgersi di cancellare.
   */
  async duplicate(id: ID): Promise<Trip | undefined> {
    const source = await db.trips.get(id)
    if (!source) return undefined
    const stops = await stopRepo.listByTrip(id)
    const { id: _drop, createdAt: _c, updatedAt: _u, ...rest } = source
    return db.transaction('rw', [db.trips, db.stops], async () => {
      const trip = await tripRepo.create({
        ...rest,
        name: `${source.name} (copia)`,
        status: 'draft',
      })
      // Lo spread porta con sé tutto ciò che descrive la tappa — carico, bancali, finestra
      // oraria, priorità, note — perché è esattamente ciò che si vuole riavere in un giro che si
      // ripete. Cambiano solo l'identità, il viaggio di appartenenza e il mezzo assegnato, che
      // sulla copia va deciso da capo.
      await db.stops.bulkAdd(
        stops.map((s) => ({
          ...s,
          id: newId('stop'),
          tripId: trip.id,
          assignedVehicleId: undefined,
        })),
      )
      return trip
    })
  },
}

export const stopRepo = {
  async listByTrip(tripId: ID): Promise<Stop[]> {
    const stops = await db.stops.where('tripId').equals(tripId).toArray()
    return stops.sort((a, b) => a.seq - b.seq)
  },
  async create(data: Omit<Stop, 'id'>): Promise<Stop> {
    const stop: Stop = { ...data, id: newId('stop') }
    await db.stops.add(stop)
    return stop
  },
  update: (id: ID, patch: Partial<Stop>) => db.stops.update(id, patch),
  remove: (id: ID) => db.stops.delete(id),
  async reorder(tripId: ID, orderedIds: ID[]) {
    await db.transaction('rw', db.stops, async () => {
      await Promise.all(orderedIds.map((id, index) => db.stops.update(id, { seq: index })))
    })
    return stopRepo.listByTrip(tripId)
  },
}

export const routeRepo = {
  listByTrip: (tripId: ID) => db.routes.where('tripId').equals(tripId).toArray(),
  async save(route: Omit<VehicleRoute, 'id' | 'computedAt'>): Promise<VehicleRoute> {
    const existing = await db.routes
      .where('[tripId+vehicleId]')
      .equals([route.tripId, route.vehicleId])
      .first()
    const saved: VehicleRoute = {
      ...route,
      id: existing?.id ?? newId('rt'),
      computedAt: nowIso(),
    }
    await db.routes.put(saved)
    return saved
  },
  removeByTrip: (tripId: ID) => db.routes.where('tripId').equals(tripId).delete(),
}

export const DEFAULT_SETTINGS: Settings = {
  id: 'global',
  fuelPrices: { diesel: 1.75, petrol: 1.82, lpg: 0.72, cng: 1.35, electric: 0.28 },
  currency: 'EUR',
  avoidTolls: false,
  tollPerKm: 0.08,
  defaultDriverCostPerHour: 22,
  theme: 'dark',
}

/**
 * La riga delle impostazioni com'era prima del blocco 2 bis, quando la chiave del servizio di
 * routing viveva ancora qui dentro — e quindi dentro il file di backup.
 *
 * Il tipo esiste solo per poter leggere quel campo senza fingere che sia ancora nel modello:
 * `Settings` non lo dichiara più, e va bene così.
 */
interface LegacySettingsRow extends Settings {
  orsApiKey?: string
}

export const settingsRepo = {
  /**
   * Prende la vecchia chiave e la toglie dalla riga, una volta sola.
   *
   * Senza questo passaggio la promessa «la chiave non è nel backup» sarebbe falsa proprio per chi
   * la chiave ce l'ha già: `exportAll()` legge le righe così come sono scritte, e un campo
   * dimenticato nell'archivio continuerebbe a viaggiare nel file. Chi non l'ha mai inserita non
   * paga niente — la lettura costa una riga.
   */
  async takeLegacyOrsApiKey(): Promise<string | undefined> {
    // La transazione non è cerimonia: questa manutenzione gira mentre l'interfaccia è già viva, e
    // legge-poi-riscrive l'intera riga. Senza, un cambio di tema arrivato nel frattempo verrebbe
    // sovrascritto da chi salva per ultimo, in silenzio. Dexie accoda le transazioni `rw` sulla
    // stessa tabella, quindi una `update` concorrente aspetta invece di perdersi.
    return db.transaction('rw', db.settings, async () => {
      const stored = (await db.settings.get('global')) as LegacySettingsRow | undefined
      if (!stored || typeof stored.orsApiKey !== 'string') return undefined
      const { orsApiKey, ...rest } = stored
      await db.settings.put(rest)
      return orsApiKey
    })
  },
  async get(): Promise<Settings> {
    const stored = await db.settings.get('global')
    return { ...DEFAULT_SETTINGS, ...stored, id: 'global' }
  },
  async update(patch: Partial<Settings>): Promise<Settings> {
    // Anche qui si legge e si riscrive la riga intera: due modifiche partite insieme — il tema da
    // un lato, un prezzo del carburante dall'altro — senza transazione ne perderebbero una.
    return db.transaction('rw', db.settings, async () => {
      const current = await settingsRepo.get()
      const next = { ...current, ...patch, id: 'global' as const }
      await db.settings.put(next)
      return next
    })
  },
}

/**
 * Cache e conteggio delle chiamate ai servizi esterni a quota limitata.
 *
 * Non sono dati di dominio: sono l'infrastruttura che fa rispettare H5. Vivono qui perché è
 * qui che sta Dexie, ma il modulo che li usa resta `src/services/cache.ts` — spostare *quello*
 * dentro `src/db/` ne farebbe un modulo di database che sa di HTTP, e H5 ne fa invece il punto
 * obbligato di ogni chiamata verso l'esterno.
 */
export const apiCacheRepo = {
  get: (key: string) => db.apiCache.get(key),
  put: (entry: ApiCacheEntry) => db.apiCache.put(entry),
  /**
   * Registra un accesso servito dalla cache: è il numero che dice quanta quota si è risparmiata.
   *
   * Il conteggio arriva già incrementato da chi chiama, quindi due richieste concorrenti sulla
   * stessa chiave possono leggere lo stesso valore e perdere un hit. È accettato: `hits` è un
   * indicatore di quota risparmiata mostrato nelle impostazioni, non un dato di dominio. Se un
   * domani dovesse diventare esatto, la forma giusta è `modify` di Dexie, che incrementa dentro
   * la transazione — e cambia questa firma.
   */
  countHit: (key: string, hits: number) => db.apiCache.update(key, { hits }),
  list: () => db.apiCache.toArray(),
  clear: () => db.apiCache.clear(),
  clearKind: (kind: ApiCacheEntry['kind']) => db.apiCache.where('kind').equals(kind).delete(),
  /** Rimuove le voci già scadute alla data indicata. */
  removeExpired: (now: number) => db.apiCache.where('expiresAt').below(now).delete(),
}

export const apiUsageRepo = {
  /** La chiave è composita — giorno e servizio insieme — non il solo giorno. */
  get: (key: string) => db.apiUsage.get(key),
  put: (entry: ApiUsageEntry) => db.apiUsage.put(entry),
  list: () => db.apiUsage.toArray(),
}
