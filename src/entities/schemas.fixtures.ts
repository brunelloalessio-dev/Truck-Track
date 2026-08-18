import type {
  Company,
  Depot,
  Place,
  Settings,
  Stop,
  Trip,
  Vehicle,
  VehicleRoute,
} from './types'

/**
 * Entità valide per i test, ricalcate sui dati dimostrativi di `src/db/seed.ts`.
 *
 * Sono funzioni e non costanti perché ogni test ne altera una copia: una costante condivisa
 * si sporcherebbe fra un caso e l'altro. Il tipo di ritorno è quello di dominio, così un
 * cambio in `types.ts` rompe le fixture in compilazione invece che i test a runtime.
 */

export function sampleCompany(): Company {
  return {
    id: 'co_demo1',
    name: 'Brunello Logistica',
    vat: 'IT02345670248',
    address: 'Viale della Scienza 12, Vicenza',
    phone: '+39 0444 123456',
    email: 'logistica@brunello.example',
    color: '#18181b',
    createdAt: '2026-08-18T06:00:00.000Z',
    updatedAt: '2026-08-18T06:00:00.000Z',
  }
}

export function sampleDepot(): Depot {
  return {
    id: 'dep_demo1',
    companyId: 'co_demo1',
    name: 'Sede Vicenza',
    address: 'Viale della Scienza 12, Vicenza',
    lng: 11.5416,
    lat: 45.5455,
    isDefault: true,
  }
}

export function sampleVehicle(): Vehicle {
  return {
    id: 'veh_demo1',
    companyId: 'co_demo1',
    name: 'Furgone 1',
    plate: 'GK 421 TR',
    typeId: 'van',
    brand: 'Mercedes-Benz',
    model: 'Sprinter 317',
    year: 2022,
    status: 'active',
    driverName: 'Marco Rossi',
    lengthM: 6,
    widthM: 2.05,
    heightM: 2.6,
    grossWeightT: 3.5,
    axles: 2,
    hazmat: false,
    capacityKg: 1400,
    capacityM3: 13,
    fuelType: 'diesel',
    consumptionKmPerL: 10.2,
    tankLiters: 90,
    costPerKmExtra: 0.09,
    fixedCostPerTrip: 20,
    driverCostPerHour: 22,
    odometerKm: 184_000,
    // Le scadenze arrivano dal seed come giorno solo, senza parte oraria.
    revisionDue: '2027-02-28',
    insuranceDue: '2027-05-31',
    createdAt: '2026-08-18T06:00:00.000Z',
    updatedAt: '2026-08-18T06:00:00.000Z',
  }
}

export function samplePlace(): Place {
  return {
    id: 'pl_demo1',
    companyId: 'co_demo1',
    label: 'Verona Quadrante',
    address: 'Via Sommacampagna 61, Verona',
    lng: 10.939,
    lat: 45.416,
    category: 'Cliente',
    defaultServiceMinutes: 25,
    createdAt: '2026-08-18T06:00:00.000Z',
  }
}

export function sampleTrip(): Trip {
  return {
    id: 'trip_demo1',
    companyId: 'co_demo1',
    name: 'Distribuzione Veneto',
    date: '2026-08-20T05:30:00.000Z',
    status: 'planned',
    depotId: 'dep_demo1',
    vehicleIds: ['veh_demo1'],
    returnToDepot: true,
    createdAt: '2026-08-18T06:00:00.000Z',
    updatedAt: '2026-08-18T06:00:00.000Z',
  }
}

export function sampleStop(): Stop {
  return {
    id: 'stop_demo1',
    tripId: 'trip_demo1',
    seq: 0,
    label: 'Verona Quadrante',
    address: 'Via Sommacampagna 61, Verona',
    lng: 10.939,
    lat: 45.416,
    placeId: 'pl_demo1',
    demandKg: 620,
    demandM3: 4.2,
    serviceMinutes: 25,
    assignedVehicleId: 'veh_demo1',
  }
}

export function sampleRoute(): VehicleRoute {
  return {
    id: 'rt_demo1',
    tripId: 'trip_demo1',
    vehicleId: 'veh_demo1',
    stopIds: ['stop_demo1'],
    geometry: [
      [11.5416, 45.5455],
      [10.939, 45.416],
      [11.5416, 45.5455],
    ],
    distanceM: 118_400,
    durationS: 6_820,
    provider: 'estimate',
    computedAt: '2026-08-18T06:00:00.000Z',
  }
}

export function sampleSettings(): Settings {
  return {
    id: 'global',
    fuelPrices: { diesel: 1.72, petrol: 1.81, lpg: 0.79, cng: 1.35, electric: 0.28 },
    currency: 'EUR',
    orsApiKey: '',
    avoidTolls: false,
    tollPerKm: 0.09,
    defaultDriverCostPerHour: 22,
    theme: 'dark',
    activeCompanyId: 'co_demo1',
  }
}
