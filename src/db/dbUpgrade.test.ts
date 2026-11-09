import Dexie from 'dexie'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { TruckTrackDb } from './db'
import backupV1 from './backup-v1.fixture.json'

/**
 * `upgradeToV2`, `upgradeToV3` e `upgradeToV4`, collaudate su un vero archivio Dexie sopra
 * `fake-indexeddb` invece che a mano nel browser. Le funzioni non sono esportate — girano dentro il
 * `constructor` di `TruckTrackDb` — quindi qui non le si chiama direttamente: si semina un archivio
 * nella **forma della versione 1**, poi si apre la vera `TruckTrackDb`, che dichiara tutte le
 * versioni e fa scattare le tre migrazioni nell'ordine reale, più la `version(5)` che aggiunge
 * solo tabelle.
 *
 * Il campione è `backup-v1.fixture.json`: lo stesso file che collauda la catena del backup, perché
 * descrive esattamente la forma che i mezzi, le sedi e le impostazioni avevano prima del blocco 4 —
 * `driverName` e le due scadenze sul mezzo, nessun `archivedAt`, nessun `companyId` su tappe e
 * percorsi, i prezzi ancora dentro `settings`, e **nessuna specie sui titolari**.
 */

const DB_NAME = 'truck-track'

/**
 * Lo schema della versione 1, **identico** a `version(1).stores(...)` di `db.ts`: serve solo a
 * seminare l'archivio nella forma di partenza, e se i due schemi divergessero questo test
 * collauderebbe una migrazione diversa da quella vera. Non dichiara nessuna versione successiva.
 */
class TruckTrackDbV1 extends Dexie {
  constructor() {
    super(DB_NAME)
    this.version(1).stores({
      companies: 'id, name',
      depots: 'id, companyId',
      vehicles: 'id, companyId, typeId, status, plate',
      places: 'id, companyId, label',
      trips: 'id, companyId, date, status',
      stops: 'id, tripId, seq, assignedVehicleId',
      routes: 'id, tripId, vehicleId, [tripId+vehicleId]',
      settings: 'id',
      apiCache: 'key, kind, expiresAt',
      apiUsage: 'day',
    })
  }
}

type FixtureData = Record<string, Record<string, unknown>[]>

let migrated: TruckTrackDb

beforeAll(async () => {
  const data = backupV1.data as FixtureData

  const raw = new TruckTrackDbV1()
  for (const [table, rows] of Object.entries(data)) {
    await raw.table(table).bulkAdd(rows)
  }
  raw.close()

  // Stessa fisica database, riaperta con lo schema vero: Dexie la trova alla versione 1 e fa
  // scattare `upgradeToV2` e poi `upgradeToV3`, dentro un'unica apertura, come in un browser reale.
  migrated = new TruckTrackDb()
  await migrated.open()
})

afterAll(() => {
  migrated?.close()
})

describe('upgradeToV2', () => {
  it("l'autista con un nome diventa una persona della rubrica, e il mezzo la punta", async () => {
    const drivers = await migrated.drivers.toArray()
    expect(drivers).toHaveLength(1)
    expect(drivers[0]).toMatchObject({ name: 'Marco Rossi', companyId: 'co_v1a', archivedAt: null })

    const withDriver = await migrated.vehicles.get('veh_v1a')
    expect(withDriver?.driverId).toBe(drivers[0].id)
  })

  it('il mezzo senza autista non ne guadagna uno, e nessuno tiene driverName', async () => {
    const withoutDriver = await migrated.vehicles.get('veh_v1b')
    expect(withoutDriver).not.toHaveProperty('driverId')
    for (const vehicle of await migrated.vehicles.toArray()) {
      expect(vehicle).not.toHaveProperty('driverName')
    }
  })

  it('le due date di scadenza lasciano il mezzo e diventano scadenze vere', async () => {
    for (const vehicle of await migrated.vehicles.toArray()) {
      expect(vehicle).not.toHaveProperty('revisionDue')
      expect(vehicle).not.toHaveProperty('insuranceDue')
    }

    const schedules = await migrated.maintenanceSchedules.toArray()
    expect(schedules).toHaveLength(2)
    expect(schedules.map((s) => s.typeId).sort()).toEqual(['insurance', 'revision'])
    for (const schedule of schedules) {
      expect(schedule.subjectKind).toBe('vehicle')
      expect(schedule.subjectId).toBe('veh_v1a')
      expect(schedule.recurrence).toEqual({ months: 12 })
    }
    const revision = schedules.find((s) => s.typeId === 'revision')
    expect(revision?.dueDate).toBe('2027-02-28')
    const insurance = schedules.find((s) => s.typeId === 'insurance')
    expect(insurance?.dueDate).toBe('2027-05-31')
  })

  it('mezzi, sedi e luoghi nascono non archiviati', async () => {
    for (const vehicle of await migrated.vehicles.toArray()) expect(vehicle.archivedAt).toBeNull()
    for (const depot of await migrated.depots.toArray()) expect(depot.archivedAt).toBeNull()
    for (const place of await migrated.places.toArray()) expect(place.archivedAt).toBeNull()
  })

  it("tappe e percorsi ereditano l'azienda dal proprio viaggio", async () => {
    for (const stop of await migrated.stops.toArray()) expect(stop.companyId).toBe('co_v1a')
    for (const route of await migrated.routes.toArray()) expect(route.companyId).toBe('co_v1a')
  })
})

describe('upgradeToV3', () => {
  it("nascono i prezzi dell'azienda, uno per ogni carburante, dal listino di settings", async () => {
    const prices = await migrated.fuelPrices.toArray()
    const ofCompany = prices.filter((p) => p.companyId === 'co_v1a')
    expect(ofCompany).toHaveLength(5)
    expect(ofCompany.find((p) => p.fuelType === 'diesel')?.price).toBe(1.72)
    expect(ofCompany.find((p) => p.fuelType === 'electric')?.price).toBe(0.28)
  })

  it("nascono le tariffe operative dell'azienda", async () => {
    const settings = await migrated.companySettings.toArray()
    expect(settings).toEqual([
      { companyId: 'co_v1a', avoidTolls: false, tollPerKm: 0.09, defaultDriverCostPerHour: 22 },
    ])
  })

  it('la riga globale perde le quattro chiavi che ha ceduto', async () => {
    const globalSettings = await migrated.settings.get('global')
    expect(globalSettings).not.toHaveProperty('fuelPrices')
    expect(globalSettings).not.toHaveProperty('avoidTolls')
    expect(globalSettings).not.toHaveProperty('tollPerKm')
    expect(globalSettings).not.toHaveProperty('defaultDriverCostPerHour')
    expect(globalSettings?.theme).toBe('dark')
    expect(globalSettings?.activeCompanyId).toBe('co_v1a')
  })

  it('ogni mezzo dichiara la propria motorizzazione', async () => {
    for (const vehicle of await migrated.vehicles.toArray()) {
      expect(vehicle.powertrain).toBe('combustion')
    }
  })

  it('ogni titolare dichiara di che specie è', async () => {
    // La `version(4)` non ridichiara nessuno `stores()` — `kind` non è indicizzato — ma riscrive
    // ogni riga: è la prova che una versione senza indici nuovi migra comunque, che è la premessa
    // su cui poggia questo passo.
    const companies = await migrated.companies.toArray()
    expect(companies.length).toBeGreaterThan(0)
    for (const company of companies) {
      expect(company.kind).toBe('business')
    }
  })

  it('le due tabelle del vettore ci sono, e sono vuote', async () => {
    // La `version(5)` non ha `upgrade()`: dichiara due tabelle e non riscrive niente. Un archivio
    // aperto dopo il blocco 10 bis ha zero vettori, e non cambia comportamento per nessuno.
    expect(await migrated.carriers.count()).toBe(0)
    expect(await migrated.carrierRateCards.count()).toBe(0)
  })

  it("l'archivio è arrivato alla versione 5", async () => {
    // `verno` è la versione dichiarata a Dexie (IndexedDB nativo ne vede dieci volte tanto).
    // È il controllo che
    // distingue «la migrazione ha girato» da «lo schema era già così».
    expect(migrated.verno).toBe(5)
  })
})
