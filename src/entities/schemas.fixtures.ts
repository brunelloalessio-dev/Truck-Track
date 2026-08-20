import type { Depot, Place, Stop, Trip, Vehicle, VehicleRoute } from './types'
import type { Company, Settings } from './company'
import type { Driver, MaintenanceRecord, MaintenanceSchedule } from './maintenance'
import type { CompanySettings, FuelPrice } from './pricing'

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
    kind: 'business',
    vat: 'IT02345670248',
    address: 'Viale della Scienza 12, Vicenza',
    phone: '+39 0444 123456',
    email: 'logistica@brunello.example',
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
    archivedAt: null,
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
    driverId: 'drv_demo1',
    lengthM: 6,
    widthM: 2.05,
    heightM: 2.6,
    grossWeightT: 3.5,
    axles: 2,
    hazmat: false,
    capacityKg: 1400,
    capacityM3: 13,
    powertrain: 'combustion',
    fuelType: 'diesel',
    consumptionKmPerL: 10.2,
    tankLiters: 90,
    costPerKmExtra: 0.09,
    fixedCostPerTrip: 20,
    driverCostPerHour: 22,
    odometerKm: 184_000,
    // Le due scadenze non stanno più sul mezzo: sono due `MaintenanceSchedule` — D23.
    archivedAt: null,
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
    archivedAt: null,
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
    companyId: 'co_demo1',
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
    companyId: 'co_demo1',
    vehicleId: 'veh_demo1',
    stopIds: ['stop_demo1'],
    geometry: [
      [11.5416, 45.5455],
      [10.939, 45.416],
      [11.5416, 45.5455],
    ],
    distanceM: 118_400,
    durationS: 6_820,
    // Le tratte le restituisce già il client di routing: dal blocco 4 il modello ha dove tenerle.
    legs: [
      { distanceM: 59_200, durationS: 3_410 },
      { distanceM: 59_200, durationS: 3_410 },
    ],
    provider: 'estimate',
    computedAt: '2026-08-18T06:00:00.000Z',
  }
}

export function sampleSettings(): Settings {
  return {
    id: 'global',
    currency: 'EUR',
    theme: 'dark',
    activeCompanyId: 'co_demo1',
  }
}

export function sampleFuelPrice(): FuelPrice {
  return {
    id: 'fp_demo1',
    companyId: 'co_demo1',
    fuelType: 'diesel',
    price: 1.72,
    validFrom: '2026-01-01',
    createdAt: '2026-01-01T06:00:00.000Z',
  }
}

export function sampleCompanySettings(): CompanySettings {
  return {
    companyId: 'co_demo1',
    avoidTolls: false,
    tollPerKm: 0.09,
    defaultDriverCostPerHour: 22,
  }
}

export function sampleDriver(): Driver {
  return {
    id: 'drv_demo1',
    companyId: 'co_demo1',
    name: 'Marco Rossi',
    phone: '+39 333 1234567',
    licenceNumber: 'VI1234567X',
    archivedAt: null,
    createdAt: '2026-08-18T06:00:00.000Z',
    updatedAt: '2026-08-18T06:00:00.000Z',
  }
}

export function sampleMaintenanceRecord(): MaintenanceRecord {
  return {
    id: 'mrec_demo1',
    companyId: 'co_demo1',
    subjectKind: 'vehicle',
    subjectId: 'veh_demo1',
    typeId: 'service',
    date: '2026-06-14',
    description: 'Tagliando 180.000 km',
    amount: 420,
    supplier: 'Officina Zanella',
    odometerKm: 180_000,
    createdAt: '2026-06-14T09:00:00.000Z',
  }
}

/** Una scadenza **di una persona**: è la specie che il blocco 4 introduce, e che va collaudata. */
export function sampleMaintenanceSchedule(): MaintenanceSchedule {
  return {
    id: 'msch_demo1',
    companyId: 'co_demo1',
    subjectKind: 'driver',
    subjectId: 'drv_demo1',
    typeId: 'driving_licence',
    dueDate: '2029-04-30',
    recurrence: { months: 60 },
    createdAt: '2026-08-18T06:00:00.000Z',
    updatedAt: '2026-08-18T06:00:00.000Z',
  }
}
