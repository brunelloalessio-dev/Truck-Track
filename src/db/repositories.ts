import { db } from './db'
import { newId, nowIso } from '@/lib/id'
import type { Depot, ID, Place, Stop, Trip, Vehicle, VehicleRoute } from '@/entities/types'
/*
 * I repository della manutenzione e della rubrica vivono in `maintenanceRepositories.ts`, e da qui
 * si riesportano: questo file era già a 290 righe e aggiungerne tre lo avrebbe portato oltre le 350
 * di H3. **Il percorso di import resta uno solo** — `@/db/repositories` — perché è quello che le
 * convenzioni dichiarano e perché due strade per la stessa cosa diventano due stili nel giro di un
 * blocco.
 */
export {
  driverRepo,
  maintenanceRecordRepo,
  maintenanceScheduleRepo,
} from './maintenanceRepositories'

/*
 * Cache e conteggio delle chiamate a quota limitata sono usciti in `apiRepositories.ts`, e la
 * divisione è caduta dove il commento la dichiarava già: non sono dati di dominio, sono
 * l'infrastruttura che fa rispettare H5. Anche qui il percorso di import resta questo.
 */
export { apiCacheRepo, apiUsageRepo } from './apiRepositories'

/*
 * Le impostazioni sono uscite in `settingsRepository.ts`: sono una riga sola con una manutenzione
 * propria — la vecchia chiave di OpenRouteService da togliere di mezzo — e non condividono niente
 * con le entità che stanno qui. Terza e ultima uscita, e sempre per H3.
 */
export { DEFAULT_SETTINGS, settingsRepo } from './settingsRepository'

/*
 * I prezzi dei carburanti e le tariffe operative sono usciti in `pricingRepositories.ts` col
 * blocco 5: sono ciò che `Settings` ha ceduto quando ha smesso di essere una riga sola per tutte
 * le aziende — [D33](../../docs/work-plan/00-decisioni-tecniche.md). Quarta uscita, sempre per H3.
 */
export { companySettingsRepo, fuelPriceRepo, initialPricing } from './pricingRepositories'
export { DEFAULT_COMPANY_SETTINGS, DEFAULT_FUEL_PRICES, FUEL_TYPES } from './pricingMigration'

/*
 * L'applicazione di una ripartizione è uscita in `assignmentRepository.ts` col blocco 6: riscrive
 * tappe, viaggio e percorsi in una transazione sola, e qui non ci sarebbe stata senza sfondare le
 * 350 righe di H3. Quinta uscita, e anche per lei il percorso di import resta questo.
 */
export { assignmentRepo, type AssignmentToApply } from './assignmentRepository'

/**
 * Quante righe citano ciò che si vorrebbe cancellare.
 *
 * **La cancellazione fisica resta, ma solo dove non rompe niente** —
 * [D26](../../docs/work-plan/00-decisioni-tecniche.md). Il conteggio costa poco perché gli indici
 * per farlo esistono già, ed è ciò che permette all'interfaccia di offrire il gesto giusto invece
 * di offrirne uno solo: si cancella un mezzo appena creato per sbaglio, si archivia quello venduto
 * il cui costo sta dentro mesi di consuntivo.
 */
export interface DependentCount {
  total: number
  byTable: Record<string, number>
}

function summarize(byTable: Record<string, number>): DependentCount {
  return { total: Object.values(byTable).reduce((sum, n) => sum + n, 0), byTable }
}

/*
 * Il titolare dei mezzi è uscito in `companyRepository.ts` col blocco 9: questo file era a **350
 * righe esatte**, cioè al limite di H3, e il contrassegno di specie non ci sarebbe entrato. Sesta
 * uscita, stesso schema delle cinque qui sopra — e anche per lei il percorso di import resta
 * `@/db/repositories`.
 */
export { companyRepo } from './companyRepository'

/* Il vettore e i suoi listini (Step 19): settima uscita, stessa regola delle sei qui sopra. */
export { carrierRepo } from './carrierRepositories'

/**
 * Livello di accesso ai dati. La UI parla solo con questi oggetti, mai con Dexie.
 * Quando arriverà il server centralizzato basterà una implementazione HTTP con le
 * stesse firme: l'interfaccia utente resta invariata.
 */

/**
 * **Una sola sede predefinita per azienda**: l'invariante sta qui e non in chi scrive. Prima la
 * mantenevano a mano `DepotFormDialog` e il passo del percorso guidato, con una pulizia non
 * transazionale, e un terzo scrittore di `isDefault` l'avrebbe rotta in silenzio. Si chiama
 * **dentro** una transazione su `db.depots`. Le archiviate contano: una sede archiviata conserva
 * il proprio flag, e ripristinandola sarebbero due.
 */
async function clearOtherDefaults(companyId: ID, keepId: ID): Promise<void> {
  await db.depots
    .where('companyId')
    .equals(companyId)
    .filter((depot) => depot.id !== keepId && depot.isDefault)
    .modify({ isDefault: false })
}

export const depotRepo = {
  listByCompany: (companyId: ID) => db.depots.where('companyId').equals(companyId).toArray(),
  get: (id: ID) => db.depots.get(id),
  /**
   * `archivedAt` non è nella firma, e nessun chiamante lo passa: una sede **nasce attiva**, e
   * lasciarlo decidere a chi crea vorrebbe dire ammettere che una nasca già archiviata.
   * Se nasce predefinita, le altre dell'azienda smettono di esserlo, nella stessa transazione.
   */
  async create(data: Omit<Depot, 'id' | 'archivedAt'>): Promise<Depot> {
    const depot: Depot = { ...data, id: newId('dep'), archivedAt: null }
    await db.transaction('rw', db.depots, async () => {
      await db.depots.add(depot)
      if (depot.isDefault) await clearOtherDefaults(depot.companyId, depot.id)
    })
    return depot
  },
  /** Marcarla predefinita (`isDefault: true`) toglie il flag alle altre dell'azienda, atomicamente. */
  async update(id: ID, patch: Partial<Depot>): Promise<number> {
    return db.transaction('rw', db.depots, async () => {
      const updated = await db.depots.update(id, patch)
      if (updated > 0 && patch.isDefault === true) {
        const depot = await db.depots.get(id)
        if (depot) await clearOtherDefaults(depot.companyId, depot.id)
      }
      return updated
    })
  },
  archive: (id: ID) => db.depots.update(id, { archivedAt: nowIso() }),
  /** Ripristinare una sede predefinita la rende l'unica: le altre perdono il flag. */
  async unarchive(id: ID): Promise<number> {
    return db.transaction('rw', db.depots, async () => {
      const updated = await db.depots.update(id, { archivedAt: null })
      const depot = await db.depots.get(id)
      if (updated > 0 && depot?.isDefault) await clearOtherDefaults(depot.companyId, depot.id)
      return updated
    })
  },
  /**
   * Chi cita questa sede. Un viaggio ne porta il `depotId`, e cancellarla lo lascerebbe **senza
   * punto di partenza e non più pianificabile** — il caso peggiore dei tre di
   * [D26](../../docs/work-plan/00-decisioni-tecniche.md), perché il mezzo almeno si riassegna.
   */
  async dependents(id: ID): Promise<DependentCount> {
    return summarize({ trips: await db.trips.filter((trip) => trip.depotId === id).count() })
  },
  remove: (id: ID) => db.depots.delete(id),
}

export const vehicleRepo = {
  listByCompany: (companyId: ID) => db.vehicles.where('companyId').equals(companyId).toArray(),
  get: (id: ID) => db.vehicles.get(id),
  async create(data: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt' | 'archivedAt'>) {
    const vehicle: Vehicle = {
      ...data,
      id: newId('veh'),
      archivedAt: null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
    await db.vehicles.add(vehicle)
    return vehicle
  },
  update: (id: ID, patch: Partial<Vehicle>) =>
    db.vehicles.update(id, { ...patch, updatedAt: nowIso() }),
  archive: (id: ID) => db.vehicles.update(id, { archivedAt: nowIso(), updatedAt: nowIso() }),
  unarchive: (id: ID) => db.vehicles.update(id, { archivedAt: null, updatedAt: nowIso() }),
  /**
   * Chi cita questo mezzo.
   *
   * È il conteggio che decide fra archiviare e cancellare, e il difetto che chiude era peggio di
   * come sembrava: `summarizeTrip`, senza il mezzo, prende il ramo `emptyCost()` — che è zero su
   * **ogni** campo, distanza e durata comprese, non solo sugli euro. Vendere un camion riscriveva
   * mesi di consuntivo all'indietro mentre la conferma diceva il contrario.
   */
  async dependents(id: ID): Promise<DependentCount> {
    const [trips, stops, routes, records, schedules] = await Promise.all([
      db.trips.filter((trip) => trip.vehicleIds.includes(id)).count(),
      db.stops.where('assignedVehicleId').equals(id).count(),
      db.routes.where('vehicleId').equals(id).count(),
      db.maintenanceRecords.where('[subjectKind+subjectId]').equals(['vehicle', id]).count(),
      db.maintenanceSchedules.where('[subjectKind+subjectId]').equals(['vehicle', id]).count(),
    ])
    return summarize({ trips, stops, routes, records, schedules })
  },
  remove: (id: ID) => db.vehicles.delete(id),
  async duplicate(id: ID): Promise<Vehicle | undefined> {
    const source = await db.vehicles.get(id)
    if (!source) return undefined
    const { id: _drop, createdAt: _c, updatedAt: _u, archivedAt: _a, ...rest } = source
    // La copia nasce attiva anche quando l'originale è archiviato: si duplica un mezzo per
    // sostituirne uno che è uscito di flotta, ed è il caso più comune dei due.
    return vehicleRepo.create({ ...rest, name: `${source.name} (copia)`, plate: '' })
  },
}

export const placeRepo = {
  listByCompany: (companyId: ID) => db.places.where('companyId').equals(companyId).toArray(),
  get: (id: ID) => db.places.get(id),
  async create(data: Omit<Place, 'id' | 'createdAt' | 'archivedAt'>): Promise<Place> {
    const place: Place = { ...data, id: newId('pl'), archivedAt: null, createdAt: nowIso() }
    await db.places.add(place)
    return place
  },
  update: (id: ID, patch: Partial<Place>) => db.places.update(id, patch),
  archive: (id: ID) => db.places.update(id, { archivedAt: nowIso() }),
  unarchive: (id: ID) => db.places.update(id, { archivedAt: null }),
  /** Quante tappe già registrate lo citano: cancellarlo le lascerebbe con un `placeId` inesistente. */
  async dependents(id: ID): Promise<DependentCount> {
    return summarize({ stops: await db.stops.filter((stop) => stop.placeId === id).count() })
  },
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
  /** Tutte le tappe della company, non filtrate né ordinate: le usano i riepiloghi e i grafici. */
  listByCompany: (companyId: ID) => db.stops.where('companyId').equals(companyId).toArray(),
  /**
   * `companyId` **non è nella firma**, e non è una svista: lo scrive il repository risalendo al
   * viaggio, mai il chiamante. È una denormalizzazione, e una denormalizzazione che ogni chiamante
   * può scrivere per conto proprio è una denormalizzazione che prima o poi qualcuno sbaglia — e
   * sbagliarla qui vuol dire mettere la tappa di un'azienda dentro i conti di un'altra.
   *
   * Un viaggio che non esiste fa fallire la creazione invece di scrivere una tappa orfana: senza
   * viaggio quella tappa non comparirebbe da nessuna parte, e nessuno saprebbe di averla creata.
   */
  async create(data: Omit<Stop, 'id' | 'companyId'>): Promise<Stop> {
    const trip = await db.trips.get(data.tripId)
    if (!trip) throw new Error('Il viaggio a cui aggiungere la tappa non esiste più.')
    const stop: Stop = { ...data, companyId: trip.companyId, id: newId('stop') }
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
  /** Tutti i percorsi della company, dall'indice `companyId` e non dalla tabella intera. */
  listByCompany: (companyId: ID) => db.routes.where('companyId').equals(companyId).toArray(),
  /** Vedi `stopRepo.create`: `companyId` lo scrive il repository, risalendo al viaggio. */
  async save(route: Omit<VehicleRoute, 'id' | 'computedAt' | 'companyId'>): Promise<VehicleRoute> {
    const trip = await db.trips.get(route.tripId)
    if (!trip) throw new Error('Il viaggio di cui salvare il percorso non esiste più.')
    const existing = await db.routes
      .where('[tripId+vehicleId]')
      .equals([route.tripId, route.vehicleId])
      .first()
    const saved: VehicleRoute = {
      ...route,
      companyId: trip.companyId,
      id: existing?.id ?? newId('rt'),
      computedAt: nowIso(),
    }
    await db.routes.put(saved)
    return saved
  },
  removeByTrip: (tripId: ID) => db.routes.where('tripId').equals(tripId).delete(),
  /**
   * Il percorso di **un** mezzo dentro un viaggio.
   *
   * Serve da quando un viaggio ne ha più di uno: un mezzo che perde l'ultima tappa si terrebbe
   * altrimenti un percorso che descrive un giro che non fa più, e il pianificatore lo vedrebbe per
   * sempre «da ricalcolare» — con il ricalcolo automatico che riparte ogni mezzo secondo senza mai
   * arrivare da nessuna parte.
   */
  removeByVehicle: (tripId: ID, vehicleId: ID) =>
    db.routes.where('[tripId+vehicleId]').equals([tripId, vehicleId]).delete(),
}
