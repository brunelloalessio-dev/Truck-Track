import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import {
  depotRepo,
  maintenanceRecordRepo,
  maintenanceScheduleRepo,
  placeRepo,
  routeRepo,
  stopRepo,
  tripRepo,
  vehicleRepo,
} from './repositories'
import type { Depot, Place, Trip, Vehicle } from '@/entities/types'

/**
 * I repository su Dexie **vero**, sopra `fake-indexeddb`: fino a questa fase i 17 file di test del
 * progetto collaudavano solo funzioni pure su oggetti JSON, mai una scrittura reale.
 *
 * **Isolamento fra i test.** `db` è un singolo istante importato una volta per file — Vitest isola
 * i moduli fra file di test, non fra `it()` dello stesso file — quindi lo stato di IndexedDB
 * sopravvive da un test al successivo se nessuno lo ripulisce. La strategia più semplice che
 * funziona è un `beforeEach` che svuota le tabelle toccate qui: niente ID univoci da inventare, e
 * verificata eseguendo la suite più volte di fila senza un solo test che diventi rosso a
 * intermittenza.
 */

const COMPANY_ID = 'co_test'

function depotInput(overrides: Partial<Omit<Depot, 'id' | 'archivedAt'>> = {}) {
  return {
    companyId: COMPANY_ID,
    name: 'Sede Vicenza',
    address: 'Viale della Scienza 12, Vicenza',
    lng: 11.5416,
    lat: 45.5455,
    isDefault: true,
    ...overrides,
  }
}

function placeInput(overrides: Partial<Omit<Place, 'id' | 'archivedAt' | 'createdAt'>> = {}) {
  return {
    companyId: COMPANY_ID,
    label: 'Verona Quadrante',
    address: 'Via Sommacampagna 61, Verona',
    lng: 10.939,
    lat: 45.416,
    defaultServiceMinutes: 25,
    ...overrides,
  }
}

function vehicleInput(
  overrides: Partial<Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt' | 'archivedAt'>> = {},
) {
  return {
    companyId: COMPANY_ID,
    name: 'Furgone 1',
    plate: 'GK 421 TR',
    typeId: 'van' as const,
    brand: 'Mercedes-Benz',
    model: 'Sprinter 317',
    year: 2022,
    status: 'active' as const,
    lengthM: 6,
    widthM: 2.05,
    heightM: 2.6,
    grossWeightT: 3.5,
    axles: 2,
    hazmat: false,
    capacityKg: 1400,
    capacityM3: 13,
    powertrain: 'combustion' as const,
    fuelType: 'diesel' as const,
    consumptionKmPerL: 10.2,
    tankLiters: 90,
    costPerKmExtra: 0.09,
    fixedCostPerTrip: 20,
    driverCostPerHour: 22,
    odometerKm: 184000,
    ...overrides,
  }
}

function tripInput(overrides: Partial<Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>> = {}) {
  return {
    companyId: COMPANY_ID,
    name: 'Distribuzione Veneto',
    date: '2026-08-20',
    status: 'draft' as const,
    depotId: 'dep_placeholder',
    vehicleIds: [] as string[],
    returnToDepot: true,
    ...overrides,
  }
}

beforeEach(async () => {
  await Promise.all([
    db.depots.clear(),
    db.places.clear(),
    db.vehicles.clear(),
    db.trips.clear(),
    db.stops.clear(),
    db.routes.clear(),
    db.maintenanceRecords.clear(),
    db.maintenanceSchedules.clear(),
  ])
})

describe('depotRepo', () => {
  it('create nasce sempre attiva', async () => {
    const depot = await depotRepo.create(depotInput())
    expect(depot.archivedAt).toBeNull()
    expect(depot.id).toBeTruthy()
    expect(await depotRepo.get(depot.id)).toEqual(depot)
  })

  it('update riscrive solo i campi passati', async () => {
    const depot = await depotRepo.create(depotInput())
    await depotRepo.update(depot.id, { name: 'Sede Padova' })
    const updated = await depotRepo.get(depot.id)
    expect(updated?.name).toBe('Sede Padova')
    expect(updated?.address).toBe(depot.address)
  })

  it('una sola sede predefinita per azienda: create e update tolgono il flag alle altre', async () => {
    const a = await depotRepo.create(depotInput({ name: 'A' }))
    const b = await depotRepo.create(depotInput({ name: 'B' }))
    expect((await depotRepo.get(a.id))?.isDefault).toBe(false)
    expect((await depotRepo.get(b.id))?.isDefault).toBe(true)

    const c = await depotRepo.create(depotInput({ name: 'C', isDefault: false }))
    await depotRepo.update(c.id, { isDefault: true })
    const all = await depotRepo.listByCompany(COMPANY_ID)
    expect(all.filter((depot) => depot.isDefault).map((depot) => depot.name)).toEqual(['C'])
  })

  it("l'unicità conta le archiviate e non tocca le altre aziende", async () => {
    const archived = await depotRepo.create(depotInput({ name: 'Vecchia' }))
    await depotRepo.archive(archived.id)
    const other = await depotRepo.create(depotInput({ companyId: 'co_altra' }))
    const fresh = await depotRepo.create(depotInput({ name: 'Nuova' }))
    expect((await depotRepo.get(archived.id))?.isDefault).toBe(false)
    expect((await depotRepo.get(other.id))?.isDefault).toBe(true)
    expect((await depotRepo.get(fresh.id))?.isDefault).toBe(true)
    // Ripristinare una predefinita la rende l'unica.
    await depotRepo.update(archived.id, { isDefault: true })
    await depotRepo.unarchive(archived.id)
    expect((await depotRepo.get(fresh.id))?.isDefault).toBe(false)
    await depotRepo.remove(other.id)
  })

  it('un update senza isDefault non sposta la predefinita', async () => {
    const a = await depotRepo.create(depotInput({ name: 'A', isDefault: false }))
    const b = await depotRepo.create(depotInput({ name: 'B' }))
    await depotRepo.update(a.id, { name: 'A2' })
    expect((await depotRepo.get(b.id))?.isDefault).toBe(true)
  })

  it('archive e unarchive commutano archivedAt', async () => {
    const depot = await depotRepo.create(depotInput())
    await depotRepo.archive(depot.id)
    expect((await depotRepo.get(depot.id))?.archivedAt).not.toBeNull()
    await depotRepo.unarchive(depot.id)
    expect((await depotRepo.get(depot.id))?.archivedAt).toBeNull()
  })

  it('dependents conta i viaggi che la citano, non altro', async () => {
    const depot = await depotRepo.create(depotInput())
    expect((await depotRepo.dependents(depot.id)).total).toBe(0)

    await tripRepo.create(tripInput({ depotId: depot.id }))
    const dependents = await depotRepo.dependents(depot.id)
    expect(dependents.total).toBe(1)
    expect(dependents.byTable).toEqual({ trips: 1 })
  })

  it('remove cancella la riga', async () => {
    const depot = await depotRepo.create(depotInput())
    await depotRepo.remove(depot.id)
    expect(await depotRepo.get(depot.id)).toBeUndefined()
  })
})

describe('placeRepo', () => {
  it('create nasce sempre attivo', async () => {
    const place = await placeRepo.create(placeInput())
    expect(place.archivedAt).toBeNull()
    expect(await placeRepo.get(place.id)).toEqual(place)
  })

  it('update riscrive solo i campi passati', async () => {
    const place = await placeRepo.create(placeInput())
    await placeRepo.update(place.id, { label: 'Verona Sud' })
    const updated = await placeRepo.get(place.id)
    expect(updated?.label).toBe('Verona Sud')
    expect(updated?.address).toBe(place.address)
  })

  it('archive e unarchive commutano archivedAt', async () => {
    const place = await placeRepo.create(placeInput())
    await placeRepo.archive(place.id)
    expect((await placeRepo.get(place.id))?.archivedAt).not.toBeNull()
    await placeRepo.unarchive(place.id)
    expect((await placeRepo.get(place.id))?.archivedAt).toBeNull()
  })

  it('dependents conta le tappe che lo citano', async () => {
    const place = await placeRepo.create(placeInput())
    const depot = await depotRepo.create(depotInput())
    const trip = await tripRepo.create(tripInput({ depotId: depot.id }))
    expect((await placeRepo.dependents(place.id)).total).toBe(0)

    await stopRepo.create({
      tripId: trip.id,
      seq: 0,
      label: place.label,
      address: place.address,
      lng: place.lng,
      lat: place.lat,
      placeId: place.id,
      demandKg: 620,
      demandM3: 4.2,
      serviceMinutes: 25,
    })
    const dependents = await placeRepo.dependents(place.id)
    expect(dependents.total).toBe(1)
    expect(dependents.byTable).toEqual({ stops: 1 })
  })

  it('remove cancella la riga', async () => {
    const place = await placeRepo.create(placeInput())
    await placeRepo.remove(place.id)
    expect(await placeRepo.get(place.id)).toBeUndefined()
  })
})

describe('vehicleRepo', () => {
  it('create nasce attivo, con createdAt e updatedAt', async () => {
    const vehicle = await vehicleRepo.create(vehicleInput())
    expect(vehicle.archivedAt).toBeNull()
    expect(vehicle.createdAt).toBeTruthy()
    expect(vehicle.updatedAt).toBeTruthy()
    expect(await vehicleRepo.get(vehicle.id)).toEqual(vehicle)
  })

  it('duplicate copia i dati e resetta identità, nome, targa', async () => {
    const source = await vehicleRepo.create(vehicleInput())
    const copy = await vehicleRepo.duplicate(source.id)
    expect(copy?.id).not.toBe(source.id)
    expect(copy?.name).toBe(`${source.name} (copia)`)
    expect(copy?.plate).toBe('')
    expect(copy?.brand).toBe(source.brand)
    expect(copy?.model).toBe(source.model)
  })

  it('duplicate nasce sempre attivo, anche da un originale archiviato', async () => {
    const source = await vehicleRepo.create(vehicleInput())
    await vehicleRepo.archive(source.id)
    const copy = await vehicleRepo.duplicate(source.id)
    expect(copy?.archivedAt).toBeNull()
  })

  it('duplicate su un id inesistente non scrive nulla', async () => {
    const copy = await vehicleRepo.duplicate('veh_non_esiste')
    expect(copy).toBeUndefined()
  })

  it('archive e unarchive commutano archivedAt', async () => {
    const vehicle = await vehicleRepo.create(vehicleInput())
    await vehicleRepo.archive(vehicle.id)
    const archived = await vehicleRepo.get(vehicle.id)
    expect(archived?.archivedAt).not.toBeNull()
    await vehicleRepo.unarchive(vehicle.id)
    expect((await vehicleRepo.get(vehicle.id))?.archivedAt).toBeNull()
  })

  it('dependents conta ogni tabella che cita il mezzo, per nome', async () => {
    const vehicle = await vehicleRepo.create(vehicleInput())
    const depot = await depotRepo.create(depotInput())
    expect((await vehicleRepo.dependents(vehicle.id)).total).toBe(0)

    const trip = await tripRepo.create(tripInput({ depotId: depot.id, vehicleIds: [vehicle.id] }))
    const stop = await stopRepo.create({
      tripId: trip.id,
      seq: 0,
      label: 'Mantova centro',
      address: 'Viale Piave 4, Mantova',
      lng: 10.7913,
      lat: 45.1564,
      demandKg: 0,
      demandM3: 0,
      serviceMinutes: 20,
      assignedVehicleId: vehicle.id,
    })
    await routeRepo.save({
      tripId: trip.id,
      vehicleId: vehicle.id,
      stopIds: [stop.id],
      geometry: [],
      distanceM: 1000,
      durationS: 600,
      provider: 'estimate',
    })
    await maintenanceRecordRepo.create({
      companyId: COMPANY_ID,
      subjectKind: 'vehicle',
      subjectId: vehicle.id,
      typeId: 'revision',
      date: '2026-01-01',
    })
    await maintenanceScheduleRepo.create({
      companyId: COMPANY_ID,
      subjectKind: 'vehicle',
      subjectId: vehicle.id,
      typeId: 'insurance',
      dueDate: '2027-01-01',
    })

    const dependents = await vehicleRepo.dependents(vehicle.id)
    expect(dependents.byTable).toEqual({ trips: 1, stops: 1, routes: 1, records: 1, schedules: 1 })
    expect(dependents.total).toBe(5)
  })

  it('remove cancella la riga', async () => {
    const vehicle = await vehicleRepo.create(vehicleInput())
    await vehicleRepo.remove(vehicle.id)
    expect(await vehicleRepo.get(vehicle.id)).toBeUndefined()
  })
})
