import { db } from './db'
import { DEFAULT_SETTINGS } from './repositories'
import { newId, nowIso } from '@/lib/id'
import { DETOUR_FACTOR, haversine, type LngLat } from '@/lib/geo'
import { vehicleType } from '@/entities/vehicleTypes'
import type {
  Company,
  Depot,
  Place,
  Stop,
  Trip,
  Vehicle,
  VehicleRoute,
  VehicleTypeId,
} from '@/entities/types'

/** Generatore pseudocasuale con seme: i dati dimostrativi sono sempre gli stessi. */
function makeRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

const CITIES: { label: string; address: string; lng: number; lat: number }[] = [
  { label: 'Milano Ovest', address: 'Via Gallarate 200, Milano', lng: 9.119, lat: 45.503 },
  { label: 'Torino Nord', address: 'Corso Vercelli 120, Torino', lng: 7.706, lat: 45.095 },
  {
    label: 'Bologna Interporto',
    address: 'Via Nino Bixio 11, Bentivoglio (BO)',
    lng: 11.341,
    lat: 44.635,
  },
  { label: 'Verona Quadrante', address: 'Via Sommacampagna 61, Verona', lng: 10.939, lat: 45.416 },
  { label: 'Padova Zona Industriale', address: 'Via Uruguay 25, Padova', lng: 11.936, lat: 45.418 },
  {
    label: 'Venezia Marghera',
    address: 'Via delle Industrie 19, Marghera (VE)',
    lng: 12.219,
    lat: 45.469,
  },
  {
    label: 'Firenze Osmannoro',
    address: 'Via Pratese 150, Sesto Fiorentino (FI)',
    lng: 11.194,
    lat: 43.812,
  },
  {
    label: 'Roma Fiumicino',
    address: 'Via Portuense 1500, Fiumicino (RM)',
    lng: 12.283,
    lat: 41.815,
  },
  { label: 'Napoli Est', address: 'Via Argine 310, Napoli', lng: 14.325, lat: 40.86 },
  { label: 'Bergamo Orio', address: 'Via Orio al Serio 40, Bergamo', lng: 9.7, lat: 45.667 },
  { label: 'Brescia Sud', address: 'Via Labirinto 165, Brescia', lng: 10.203, lat: 45.508 },
  { label: 'Trento Nord', address: 'Via Brennero 320, Trento', lng: 11.121, lat: 46.098 },
  { label: 'Udine Est', address: 'Via Cividale 380, Udine', lng: 13.257, lat: 46.07 },
  { label: 'Parma Logistica', address: 'Strada Baganzola 30, Parma', lng: 10.301, lat: 44.837 },
  { label: 'Modena Nord', address: 'Via Emilia Ovest 1200, Modena', lng: 10.87, lat: 44.66 },
  { label: 'Genova Porto', address: 'Via Milano 51, Genova', lng: 8.905, lat: 44.42 },
  { label: 'Trieste Scalo', address: 'Via Caboto 19, Trieste', lng: 13.766, lat: 45.63 },
  { label: 'Rimini Fiera', address: 'Via Emilia 155, Rimini', lng: 12.6, lat: 44.078 },
  { label: 'Ancona Baraccola', address: 'Via Primo Maggio 142, Ancona', lng: 13.487, lat: 43.556 },
  { label: 'Ravenna Porto', address: 'Via Baiona 174, Ravenna', lng: 12.239, lat: 44.446 },
]

interface VehicleSpec {
  name: string
  plate: string
  typeId: VehicleTypeId
  brand: string
  model: string
  year: number
  driverName: string
  consumption: number
}

const FLEET_A: VehicleSpec[] = [
  {
    name: 'Furgone 1',
    plate: 'GK 421 TR',
    typeId: 'van',
    brand: 'Mercedes-Benz',
    model: 'Sprinter 317',
    year: 2022,
    driverName: 'Marco Rossi',
    consumption: 10.2,
  },
  {
    name: 'Furgone 2',
    plate: 'GL 883 PA',
    typeId: 'van',
    brand: 'Ford',
    model: 'Transit 350',
    year: 2021,
    driverName: 'Luca Bianchi',
    consumption: 9.6,
  },
  {
    name: 'Camion 3 assi',
    plate: 'FT 209 XZ',
    typeId: 'truck',
    brand: 'Iveco',
    model: 'Eurocargo 180',
    year: 2020,
    driverName: 'Giovanni Conte',
    consumption: 4.1,
  },
  {
    name: 'Bilico A',
    plate: 'FR 774 KM',
    typeId: 'semi',
    brand: 'Scania',
    model: 'R450',
    year: 2023,
    driverName: 'Andrea Meli',
    consumption: 3.3,
  },
  {
    name: 'Frigo 1',
    plate: 'GA 118 VV',
    typeId: 'refrigerated',
    brand: 'Volvo',
    model: 'FL 280',
    year: 2021,
    driverName: 'Sara Ferro',
    consumption: 3.9,
  },
]

const FLEET_B: VehicleSpec[] = [
  {
    name: 'Leggero 1',
    plate: 'ET 556 QQ',
    typeId: 'small_truck',
    brand: 'MAN',
    model: 'TGL 8.190',
    year: 2019,
    driverName: 'Paolo Neri',
    consumption: 6.3,
  },
  {
    name: 'Cisterna 1',
    plate: 'EX 902 JD',
    typeId: 'tanker',
    brand: 'DAF',
    model: 'CF 340',
    year: 2018,
    driverName: 'Davide Longo',
    consumption: 3.4,
  },
  {
    name: 'Furgone Servizi',
    plate: 'GH 340 LM',
    typeId: 'van',
    brand: 'Fiat',
    model: 'Ducato Maxi',
    year: 2023,
    driverName: 'Elena Vitali',
    consumption: 10.8,
  },
]

function buildVehicle(companyId: string, spec: VehicleSpec, random: () => number): Vehicle {
  const type = vehicleType(spec.typeId)
  const d = type.defaults
  const monthsAhead = (offset: number) =>
    new Date(Date.now() + offset * 30 * 86400_000).toISOString().slice(0, 10)

  return {
    id: newId('veh'),
    companyId,
    name: spec.name,
    plate: spec.plate,
    typeId: spec.typeId,
    brand: spec.brand,
    model: spec.model,
    year: spec.year,
    status: 'active',
    driverName: spec.driverName,
    lengthM: d.lengthM,
    widthM: d.widthM,
    heightM: d.heightM,
    grossWeightT: d.grossWeightT,
    axles: d.axles,
    hazmat: spec.typeId === 'tanker',
    capacityKg: d.capacityKg,
    capacityM3: d.capacityM3,
    fuelType: d.fuelType,
    consumptionKmPerL: spec.consumption,
    tankLiters: d.tankLiters,
    costPerKmExtra: d.costPerKmExtra,
    fixedCostPerTrip: spec.typeId === 'semi' ? 45 : 20,
    driverCostPerHour: 22,
    odometerKm: Math.round(60_000 + random() * 400_000),
    revisionDue: monthsAhead(Math.round(random() * 14) - 1),
    insuranceDue: monthsAhead(Math.round(random() * 12)),
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }
}

const TRIP_NAMES = [
  'Consegne Nord-Ovest',
  'Giro Emilia',
  'Distribuzione Veneto',
  'Linea Adriatica',
  'Consegne Lombardia',
  'Ritiri Toscana',
  'Trasferta Centro-Sud',
  'Giro settimanale clienti',
  'Riassortimento punti vendita',
  'Consegna cantiere',
]

/** Popola il database con una flotta, una rubrica luoghi e otto mesi di viaggi storici. */
export async function seedDemoData(): Promise<void> {
  const random = makeRandom(20250818)

  const companies: Company[] = [
    {
      id: newId('co'),
      name: 'Brunello Logistica',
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
    },
    {
      id: newId('dep'),
      companyId: companies[0].id,
      name: 'Magazzino Verona',
      address: 'Via Torricelli 40, Verona',
      lng: 10.9916,
      lat: 45.4384,
      isDefault: false,
    },
    {
      id: newId('dep'),
      companyId: companies[1].id,
      name: 'Sede Rimini',
      address: 'Via Emilia 210, Rimini',
      lng: 12.5695,
      lat: 44.0678,
      isDefault: true,
    },
  ]

  const vehicles: Vehicle[] = [
    ...FLEET_A.map((spec) => buildVehicle(companies[0].id, spec, random)),
    ...FLEET_B.map((spec) => buildVehicle(companies[1].id, spec, random)),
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
      createdAt: nowIso(),
    })),
  )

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

        const tripStops: Stop[] = chosen.map((place, index) => ({
          id: newId('stop'),
          tripId: trip.id,
          seq: index,
          label: place.label,
          address: place.address,
          lng: place.lng,
          lat: place.lat,
          placeId: place.id,
          demandKg: Math.round((100 + random() * 1800) / 10) * 10,
          demandM3: Math.round(random() * 12 * 10) / 10,
          serviceMinutes: place.defaultServiceMinutes,
          assignedVehicleId: vehicle.id,
        }))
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

  await db.transaction(
    'rw',
    [db.companies, db.depots, db.vehicles, db.places, db.trips, db.stops, db.routes, db.settings],
    async () => {
      await db.companies.bulkAdd(companies)
      await db.depots.bulkAdd(depots)
      await db.vehicles.bulkAdd(vehicles)
      await db.places.bulkAdd(places)
      await db.trips.bulkAdd(trips)
      await db.stops.bulkAdd(stops)
      await db.routes.bulkAdd(routes)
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
      ])
    },
  )
}

/** Al primo avvio il database è vuoto: si popola con i dati dimostrativi. */
export async function ensureSeeded(): Promise<void> {
  const count = await db.companies.count()
  if (count === 0) await seedDemoData()
}
