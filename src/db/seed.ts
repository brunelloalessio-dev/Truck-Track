import { db } from './db'
import { DEFAULT_COMPANY_SETTINGS, DEFAULT_SETTINGS } from './repositories'
import { newId, nowIso } from '@/lib/id'
import { DETOUR_FACTOR, haversine, type LngLat } from '@/lib/geo'
import {
  buildDrivers,
  buildVehicle,
  CITIES,
  demoFuelPrices,
  FLEET_A,
  FLEET_B,
  makeRandom,
  TRIP_NAMES,
} from './seedCatalog'
import { buildMaintenance } from './seedMaintenance'
import { vehicleType } from '@/entities/vehicleTypes'
import type { Driver } from '@/entities/maintenance'
import type { Depot, Place, Stop, Trip, Vehicle, VehicleRoute } from '@/entities/types'
import type { Company } from '@/entities/company'
/** Popola il database con una flotta, una rubrica luoghi e otto mesi di viaggi storici. */
export async function seedDemoData(): Promise<void> {
  const random = makeRandom(20250818)

  const companies: Company[] = [
    {
      id: newId('co'),
      name: 'Brunello Logistica',
      kind: 'business',
      vat: 'IT02345670248',
      address: 'Viale della Scienza 12, Vicenza',
      phone: '+39 0444 123456',
      email: 'logistica@brunello.example',
      createdAt: nowIso(),
      updatedAt: nowIso(),
    },
    {
      id: newId('co'),
      name: 'Adriatica Trasporti',
      kind: 'business',
      vat: 'IT03998770409',
      address: 'Via Emilia 210, Rimini',
      phone: '+39 0541 987654',
      email: 'info@adriatica.example',
      createdAt: nowIso(),
      updatedAt: nowIso(),
    },
  ]

  const depots: Depot[] = [
    {
      id: newId('dep'),
      companyId: companies[0].id,
      name: 'Sede Vicenza',
      address: 'Viale della Scienza 12, Vicenza',
      lng: 11.5416,
      lat: 45.5455,
      isDefault: true,
      archivedAt: null,
    },
    {
      id: newId('dep'),
      companyId: companies[0].id,
      name: 'Magazzino Verona',
      address: 'Via Torricelli 40, Verona',
      lng: 10.9916,
      lat: 45.4384,
      isDefault: false,
      archivedAt: null,
    },
    {
      id: newId('dep'),
      companyId: companies[1].id,
      name: 'Sede Rimini',
      address: 'Via Emilia 210, Rimini',
      lng: 12.5695,
      lat: 44.0678,
      isDefault: true,
      archivedAt: null,
    },
  ]

  /*
   * La rubrica nasce **prima** dei mezzi, perché è ciò a cui i mezzi si agganciano: `driverName`
   * non è più una stringa sul mezzo ma un riferimento a una persona — D25. Gli otto autisti sono
   * tutti diversi, quindi la deduplicazione non ha casi qui: ce li ha la migrazione, ed è là che
   * il test la verifica.
   */
  const drivers: Driver[] = [
    ...buildDrivers(companies[0].id, FLEET_A, nowIso()),
    ...buildDrivers(companies[1].id, FLEET_B, nowIso()),
  ]
  const driverIdByName = new Map(drivers.map((driver) => [driver.name, driver.id]))

  const vehicles: Vehicle[] = [
    ...FLEET_A.map((spec) =>
      buildVehicle(companies[0].id, spec, random, driverIdByName.get(spec.driverName)),
    ),
    ...FLEET_B.map((spec) =>
      buildVehicle(companies[1].id, spec, random, driverIdByName.get(spec.driverName)),
    ),
  ]

  const places: Place[] = companies.flatMap((company) =>
    CITIES.map((city) => ({
      id: newId('pl'),
      companyId: company.id,
      label: city.label,
      address: city.address,
      lng: city.lng,
      lat: city.lat,
      category: 'Cliente',
      defaultServiceMinutes: 20 + Math.round(random() * 25),
      archivedAt: null,
      createdAt: nowIso(),
    })),
  )

  /*
   * **I prezzi e le tariffe nascono con le aziende, anche qui.** Il seme scrive le righe in blocco
   * senza passare da `companyRepo.create`, quindi la promessa «un'azienda nasce con i propri
   * prezzi» va mantenuta due volte o non è mantenuta: senza queste righe i dati dimostrativi
   * mostrerebbero otto mesi di viaggi a costo carburante **zero**, cioè il contrario di ciò che
   * servono a dimostrare.
   *
   * I prezzi hanno una **storia** e non un valore solo: il perché sta su `demoFuelPrices`.
   */
  const fuelPrices = companies.flatMap((company) => demoFuelPrices(company.id, nowIso()))
  const companySettings = companies.map((company) => ({
    ...DEFAULT_COMPANY_SETTINGS,
    companyId: company.id,
  }))

  const trips: Trip[] = []
  const stops: Stop[] = []
  const routes: VehicleRoute[] = []

  for (const company of companies) {
    const companyVehicles = vehicles.filter((v) => v.companyId === company.id)
    const companyDepot = depots.find((d) => d.companyId === company.id && d.isDefault)!
    const companyPlaces = places.filter((p) => p.companyId === company.id)

    for (let monthsAgo = 7; monthsAgo >= 0; monthsAgo--) {
      const tripsThisMonth = 4 + Math.floor(random() * 5)
      for (let t = 0; t < tripsThisMonth; t++) {
        const date = new Date()
        date.setMonth(date.getMonth() - monthsAgo)
        date.setDate(1 + Math.floor(random() * 27))
        date.setHours(7, 30, 0, 0)

        const vehicle = companyVehicles[Math.floor(random() * companyVehicles.length)]
        const stopCount = 2 + Math.floor(random() * 5)
        const chosen: Place[] = []
        const pool = [...companyPlaces]
        for (let s = 0; s < stopCount && pool.length > 0; s++) {
          // Le città vicine alla sede vengono scelte più spesso: il carico di lavoro reale
          // di una flotta è concentrato sul proprio territorio.
          const bias =
            random() < 0.55 ? Math.floor(random() * 6) : Math.floor(random() * pool.length)
          chosen.push(pool.splice(Math.min(bias, pool.length - 1), 1)[0])
        }

        const trip: Trip = {
          id: newId('trip'),
          companyId: company.id,
          name: TRIP_NAMES[Math.floor(random() * TRIP_NAMES.length)],
          date: date.toISOString(),
          status: monthsAgo === 0 && random() < 0.4 ? 'planned' : 'done',
          depotId: companyDepot.id,
          vehicleIds: [vehicle.id],
          returnToDepot: true,
          createdAt: date.toISOString(),
          updatedAt: date.toISOString(),
        }
        trips.push(trip)

        /*
         * I tre campi facoltativi della tappa compaiono **su una parte delle tappe soltanto**, e
         * la parte è scelta apposta.
         *
         * I bancali li dichiara solo la flotta che li conta, perché il vincolo di
         * [D24](../../docs/work-plan/00-decisioni-tecniche.md) si applica quando li hanno
         * entrambi i lati: dati dimostrativi che li mettessero ovunque nasconderebbero proprio la
         * regola che li governa. Finestra oraria e priorità compaiono su una minoranza per la
         * ragione gemella — sono vincoli, e un vincolo che c'è sempre non si distingue da una
         * proprietà del modello.
         */
        const countsPallets = vehicle.capacityPallets !== undefined

        /*
         * **Il carico di una tappa è una quota della capacità del mezzo che la porta**, e non un
         * numero a caso. Prima lo era — 100-1900 kg qualunque fosse il mezzo — e la conseguenza si
         * è vista solo quando il blocco 6 ha messo i vincoli sotto gli occhi: un viaggio
         * dimostrativo caricava **3.660 kg su un furgone da 1.400**, cioè mostrava come «normale»
         * un'assegnazione che nessun magazzino accetterebbe. La ripartizione automatica, che quei
         * vincoli li rispetta, ne usciva più cara di quella a mano — e sembrava un difetto suo.
         *
         * Ogni tappa prende fra il 35% e il 95% della propria quota, quindi la somma sta sempre
         * sotto la capacità e i giri restano diversi l'uno dall'altro.
         */
        const shareKg = vehicle.capacityKg / stopCount
        const shareM3 = vehicle.capacityM3 / stopCount
        const sharePallets = (vehicle.capacityPallets ?? 0) / stopCount

        const tripStops: Stop[] = chosen.map((place, index) => {
          const demandKg = Math.max(10, Math.round((shareKg * (0.35 + random() * 0.6)) / 10) * 10)
          // La finestra parte fra le 8 e le 12 e dura da due a quattro ore: sono gli orari di
          // ricevimento merci di un magazzino, non un intervallo qualsiasi.
          const openingMinutes = (8 + Math.floor(random() * 5)) * 60
          const hasWindow = random() < 0.3

          return {
            id: newId('stop'),
            tripId: trip.id,
            companyId: company.id,
            seq: index,
            label: place.label,
            address: place.address,
            lng: place.lng,
            lat: place.lat,
            placeId: place.id,
            demandKg,
            demandM3: Math.round(shareM3 * (0.35 + random() * 0.6) * 10) / 10,
            // Anche i bancali sono una quota dei posti del mezzo, con il minimo di uno: restano un
            // numero indipendente dal peso, com'è nel modello, e non una sua conversione.
            demandPallets: countsPallets
              ? Math.max(1, Math.round(sharePallets * (0.35 + random() * 0.6)))
              : undefined,
            serviceMinutes: place.defaultServiceMinutes,
            timeWindow: hasWindow
              ? {
                  fromMinutes: openingMinutes,
                  toMinutes: openingMinutes + (2 + Math.floor(random() * 3)) * 60,
                }
              : undefined,
            priority: random() < 0.15 ? 'high' : undefined,
            assignedVehicleId: vehicle.id,
          }
        })
        stops.push(...tripStops)

        const path: LngLat[] = [
          [companyDepot.lng, companyDepot.lat],
          ...tripStops.map((s) => [s.lng, s.lat] as LngLat),
          [companyDepot.lng, companyDepot.lat],
        ]
        let distanceM = 0
        for (let i = 0; i < path.length - 1; i++) {
          distanceM += haversine(path[i], path[i + 1]) * DETOUR_FACTOR
        }
        const speed = vehicleType(vehicle.typeId).routingProfile === 'driving-hgv' ? 62 : 78

        routes.push({
          id: newId('rt'),
          tripId: trip.id,
          companyId: company.id,
          vehicleId: vehicle.id,
          stopIds: tripStops.map((s) => s.id),
          geometry: path,
          distanceM,
          durationS: (distanceM / 1000 / speed) * 3600,
          provider: 'estimate',
          computedAt: date.toISOString(),
        })
      }
    }
  }

  const { records, schedules } = buildMaintenance({ companies, vehicles, drivers, random })

  await db.transaction(
    'rw',
    [
      db.companies,
      db.depots,
      db.vehicles,
      db.places,
      db.trips,
      db.stops,
      db.routes,
      db.settings,
      db.fuelPrices,
      db.companySettings,
      db.drivers,
      db.maintenanceRecords,
      db.maintenanceSchedules,
    ],
    async () => {
      await db.companies.bulkAdd(companies)
      await db.fuelPrices.bulkAdd(fuelPrices)
      await db.companySettings.bulkAdd(companySettings)
      await db.depots.bulkAdd(depots)
      await db.drivers.bulkAdd(drivers)
      await db.vehicles.bulkAdd(vehicles)
      await db.places.bulkAdd(places)
      await db.trips.bulkAdd(trips)
      await db.stops.bulkAdd(stops)
      await db.routes.bulkAdd(routes)
      await db.maintenanceRecords.bulkAdd(records)
      await db.maintenanceSchedules.bulkAdd(schedules)
      await db.settings.put({ ...DEFAULT_SETTINGS, activeCompanyId: companies[0].id })
    },
  )
}

export async function resetDatabase(): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.companies,
      db.depots,
      db.vehicles,
      db.places,
      db.trips,
      db.stops,
      db.routes,
      db.settings,
      db.fuelPrices,
      db.companySettings,
      db.drivers,
      db.maintenanceRecords,
      db.maintenanceSchedules,
      db.apiCache,
      db.apiUsage,
    ],
    async () => {
      await Promise.all([
        db.companies.clear(),
        db.depots.clear(),
        db.vehicles.clear(),
        db.places.clear(),
        db.trips.clear(),
        db.stops.clear(),
        db.routes.clear(),
        db.settings.clear(),
        db.fuelPrices.clear(),
        db.companySettings.clear(),
        db.drivers.clear(),
        db.maintenanceRecords.clear(),
        db.maintenanceSchedules.clear(),
      ])
    },
  )
}
