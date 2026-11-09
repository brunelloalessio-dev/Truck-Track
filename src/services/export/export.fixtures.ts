import {
  sampleCompanySettings,
  sampleDepot,
  sampleStop,
  sampleTrip,
  sampleVehicle,
} from '@/entities/schemas.fixtures'
import type { CostBreakdown } from '@/entities/pricing'
import type { Stop, VehicleRoute } from '@/entities/types'
import type { TripExportInput, TripExportPart } from './types'

/**
 * Un viaggio di prova per i test dell'esportazione: **dati inventati**, scelti per mettere sotto
 * stress i formati.
 *
 * - Due mezzi, un percorso «vero» e uno in stima in linea d'aria, due tappe senza un giro (una
 *   mai assegnata, una rimasta su un mezzo che non c'è più).
 * - Indirizzi e note con ciò che rompe un file: accenti, `& < > " '`, il `;` e l'a capo del CSV, e
 *   le quattro aperture di una formula di Excel (`=`, `+`, `-`, `@`).
 * - Coordinate del Veneto per il caso comune. **Per provare l'ordine lon/lat** i test usano
 *   `SYDNEY`: con una longitudine sotto i 90 e una latitudine sopra i 45, uno scambio fra le due
 *   darebbe comunque numeri plausibili, e nessun confronto a occhio lo vedrebbe.
 *
 * Orari, a mano: partenza 08:00. Furgone 1 — sede → Pasticceria 30 min (arrivo 08:30, sosta 25,
 * riparte 08:55) → Caffè 15 min (arrivo 09:10, sosta 10, riparte 09:20) → sede 60 min (rientro
 * 10:20).
 */

export const SYDNEY = { lng: 151.2093, lat: -33.8688 } as const

const COMPANY_ID = 'co_t1'
const TRIP_ID = 'trip_t1'

export function fixtureStop(overrides: Partial<Stop> & Pick<Stop, 'id' | 'seq'>): Stop {
  return {
    ...sampleStop(),
    companyId: COMPANY_ID,
    tripId: TRIP_ID,
    placeId: undefined,
    assignedVehicleId: undefined,
    ...overrides,
  }
}

const DEPOT = {
  ...sampleDepot(),
  id: 'dep_t1',
  companyId: COMPANY_ID,
  name: 'Sede Vicenza',
  address: 'Viale della Scienza 12, Vicenza',
  lng: 11.5416,
  lat: 45.5455,
}

/** Le cinque voci con un totale che è davvero la loro somma, come vuole `CostBreakdown`. */
export function fixtureCost(parts: {
  distanceM: number
  durationS: number
  fuelLiters: number
  fuelCost: number
  kmCost: number
  tollCost: number
  driverCost: number
  fixedCost: number
}): CostBreakdown {
  const total = parts.fuelCost + parts.kmCost + parts.tollCost + parts.driverCost + parts.fixedCost
  return { ...parts, energyKwh: 0, total, co2Kg: parts.fuelLiters * 2.64 }
}

export function fixtureStops(): { all: Stop[]; loose: Stop[] } {
  const pasticceria = fixtureStop({
    id: 'st_1',
    seq: 0,
    label: "Pasticceria L'Angolo & C.",
    address: 'Piazza dell\'Unità <1> "centro", Verona',
    lng: 10.9916,
    lat: 45.4384,
    serviceMinutes: 25,
    demandKg: 620,
    demandM3: 4.2,
    demandPallets: 3,
    timeWindow: { fromMinutes: 480, toMinutes: 720 },
    notes: '=SOMMA(A1:A9)',
    // Cita la rubrica, che nel file di un viaggio non c'è: un riferimento in uscita, non un errore.
    placeId: 'pl_t1',
    assignedVehicleId: 'veh_t1',
  })
  const caffe = fixtureStop({
    id: 'st_2',
    seq: 1,
    label: 'Caffè Perché',
    address: 'Via Città di Mestre 3, Padova',
    lng: 11.8768,
    lat: 45.4064,
    serviceMinutes: 10,
    demandKg: 150,
    demandM3: 1,
    timeWindow: { fromMinutes: 840, toMinutes: 1440 },
    notes: 'Consegna "urgente"; chiedere di Luca\nsecondo piano',
    assignedVehicleId: 'veh_t1',
  })
  const ristorante = fixtureStop({
    id: 'st_3',
    seq: 2,
    label: 'Ristorante Da Ugo',
    address: 'Strada Statale 16 km 7, Rovigo',
    lng: 11.7903,
    lat: 45.0698,
    serviceMinutes: 20,
    demandKg: 300,
    demandM3: 2.5,
    notes: '+39 0444 123456 citofono',
    assignedVehicleId: 'veh_t2',
  })
  const bar = fixtureStop({
    id: 'st_4',
    seq: 3,
    label: 'Bar Sport',
    address: 'Riva Vena 12, Chioggia',
    lng: 12.2777,
    lat: 45.2188,
    serviceMinutes: 15,
    demandKg: 80,
    demandM3: 0.5,
    notes: '- porta sul retro',
    assignedVehicleId: 'veh_t2',
  })
  const magazzino = fixtureStop({
    id: 'st_5',
    seq: 4,
    label: 'Magazzino Nord',
    address: 'Via Roma 1, Trento',
    lng: 11.1217,
    lat: 46.0679,
    serviceMinutes: 30,
    demandKg: 900,
    demandM3: 6,
  })
  const orfana = fixtureStop({
    id: 'st_6',
    seq: 5,
    label: 'Edicola Centrale',
    address: 'Via Garibaldi 5, Treviso',
    lng: 12.2431,
    lat: 45.6669,
    serviceMinutes: 5,
    demandKg: 20,
    demandM3: 0.1,
    // Il mezzo non è più nel viaggio: la tappa non ha un giro, ma ne porta ancora il riferimento.
    assignedVehicleId: 'veh_gone',
  })
  return {
    all: [pasticceria, caffe, ristorante, bar, magazzino, orfana],
    loose: [magazzino, orfana],
  }
}

function route(
  overrides: Pick<VehicleRoute, 'id' | 'vehicleId' | 'stopIds' | 'geometry' | 'provider'> &
    Partial<VehicleRoute>,
): VehicleRoute {
  return {
    tripId: TRIP_ID,
    companyId: COMPANY_ID,
    distanceM: 0,
    durationS: 0,
    computedAt: '2026-08-18T06:00:00.000Z',
    ...overrides,
  }
}

/** Il percorso di Furgone 1: strada vera, tre tratte (andata, tra le tappe, rientro). */
export function fixtureRealRoute(): VehicleRoute {
  return route({
    id: 'rt_1',
    vehicleId: 'veh_t1',
    stopIds: ['st_1', 'st_2'],
    provider: 'ors',
    geometry: [
      [11.5416, 45.5455],
      [11.2, 45.5],
      [10.9916, 45.4384],
      [11.4, 45.42],
      [11.8768, 45.4064],
      [11.5416, 45.5455],
    ],
    distanceM: 140_000,
    durationS: 6_300,
    legs: [
      { distanceM: 40_000, durationS: 1_800 },
      { distanceM: 30_000, durationS: 900 },
      { distanceM: 70_000, durationS: 3_600 },
    ],
  })
}

/** Il percorso di Camion 2: una stima in linea d'aria, la cui geometria è la poligonale delle tappe. */
export function fixtureEstimateRoute(): VehicleRoute {
  return route({
    id: 'rt_2',
    vehicleId: 'veh_t2',
    stopIds: ['st_3', 'st_4'],
    provider: 'estimate',
    fallbackReason: 'no_api_key',
    geometry: [
      [11.5416, 45.5455],
      [11.7903, 45.0698],
      [12.2777, 45.2188],
      [11.5416, 45.5455],
    ],
    distanceM: 90_000,
    durationS: 5_400,
    legs: [
      { distanceM: 30_000, durationS: 1_800 },
      { distanceM: 30_000, durationS: 1_800 },
      { distanceM: 30_000, durationS: 1_800 },
    ],
  })
}

export function fixtureParts(): TripExportPart[] {
  const { all } = fixtureStops()
  const byId = (id: string): Stop => {
    const stop = all.find((item) => item.id === id)
    if (stop === undefined) throw new Error(`fixture: la tappa ${id} non esiste`)
    return stop
  }
  return [
    {
      vehicle: {
        ...sampleVehicle(),
        id: 'veh_t1',
        companyId: COMPANY_ID,
        name: 'Furgone 1',
        plate: 'GK 421 TR',
        driverId: 'drv_t1',
      },
      driver: { id: 'drv_t1', name: 'Marco Bianchi' },
      stops: [byId('st_1'), byId('st_2')],
      route: fixtureRealRoute(),
      cost: fixtureCost({
        distanceM: 140_000,
        durationS: 6_300,
        fuelLiters: 13.7,
        fuelCost: 24.5,
        kmCost: 12.6,
        tollCost: 9,
        driverCost: 44,
        fixedCost: 20,
      }),
    },
    {
      vehicle: {
        ...sampleVehicle(),
        id: 'veh_t2',
        companyId: COMPANY_ID,
        name: 'Camion 2',
        plate: 'FX 118 AB',
        // Un autista e una sede base che nel file non ci sono: riferimenti in uscita, come `placeId`.
        driverId: 'drv_assente',
        depotId: 'dep_base',
      },
      stops: [byId('st_3'), byId('st_4')],
      route: fixtureEstimateRoute(),
      cost: fixtureCost({
        distanceM: 90_000,
        durationS: 5_400,
        fuelLiters: 9,
        fuelCost: 15.75,
        kmCost: 8.1,
        tollCost: 5,
        driverCost: 33,
        fixedCost: 20,
      }),
    },
  ]
}

/** L'input completo: due mezzi, partenza alle 08:00, rientro in sede, titolare aziendale. */
export function fixtureInput(overrides: Partial<TripExportInput> = {}): TripExportInput {
  return {
    company: { id: COMPANY_ID, name: 'Trasporti Ferrari & Figli S.r.l.', kind: 'business' },
    trip: {
      ...sampleTrip(),
      id: TRIP_ID,
      companyId: COMPANY_ID,
      name: 'Distribuzione Veneto / Nord-Est',
      date: '2026-08-20T00:00:00.000Z',
      depotId: 'dep_t1',
      vehicleIds: ['veh_t1', 'veh_t2'],
      returnToDepot: true,
      startTimeMinutes: 480,
    },
    depot: DEPOT,
    parts: fixtureParts(),
    unassignedStops: fixtureStops().loose,
    activeItems: { fixedCost: true, driverCost: true },
    generatedAt: '2026-11-09T10:15:00.000Z',
    ...overrides,
  }
}

/** Le tariffe di prova dell'azienda, per i test che passano da `computeCost`. */
export const fixtureRates = { ...sampleCompanySettings(), companyId: COMPANY_ID }
