import { describe, expect, it } from 'vitest'
import {
  fleetConsumptionAnomalies,
  isoWeekOf,
  lowFillFactorVehicles,
  repeatedRoutes,
  repeatedStopsInSameWeek,
  vehiclesWithoutMeasuredConsumption,
} from './optimizationSuggestions'
import {
  sampleCompanySettings,
  sampleFuelPrice,
  sampleRoute,
  sampleStop,
  sampleTrip,
  sampleVehicle,
} from '@/entities/schemas.fixtures'
import type { Stop, Trip, Vehicle, VehicleRoute } from '@/entities/types'

/**
 * I quattro suggerimenti dello Step 09. Fixture minime costruite a mano, uno scenario per
 * comportamento — stile `maintenanceCosts.test.ts`: happy path, caso limite, dato mancante.
 */

function trip(overrides: Partial<Trip>): Trip {
  return { ...sampleTrip(), ...overrides }
}

function stop(overrides: Partial<Stop>): Stop {
  return { ...sampleStop(), ...overrides }
}

function route(overrides: Partial<VehicleRoute>): VehicleRoute {
  return { ...sampleRoute(), ...overrides }
}

function vehicle(overrides: Partial<Vehicle>): Vehicle {
  return { ...sampleVehicle(), ...overrides }
}

describe('isoWeekOf', () => {
  it('assegna la settimana giusta a cavallo di un anno', () => {
    // 2016-01-01 è un venerdì: appartiene ancora alla settimana 53 del 2015.
    expect(isoWeekOf('2016-01-01')).toBe('2015-W53')
    // 2021-01-04 è un lunedì: apre la settimana 1 del 2021.
    expect(isoWeekOf('2021-01-04')).toBe('2021-W01')
  })

  it('ignora la parte oraria di un istante ISO completo', () => {
    expect(isoWeekOf('2026-08-20T05:30:00.000Z')).toBe(isoWeekOf('2026-08-20'))
  })
})

describe('repeatedStopsInSameWeek', () => {
  it('segnala la stessa tappa toccata in due viaggi diversi nella stessa settimana', () => {
    const trips = [
      trip({ id: 'trip_a', date: '2026-08-17' }),
      trip({ id: 'trip_b', date: '2026-08-19' }),
    ]
    const stops = [
      stop({ id: 'stop_a', tripId: 'trip_a', label: 'Verona Quadrante' }),
      stop({ id: 'stop_b', tripId: 'trip_b', label: 'Verona Quadrante' }),
    ]
    const result = repeatedStopsInSameWeek(stops, trips)

    expect(result).toHaveLength(1)
    expect(result[0].label).toBe('Verona Quadrante')
    expect(result[0].visits).toBe(2)
    expect(result[0].tripIds.sort()).toEqual(['trip_a', 'trip_b'])
  })

  it('non conta due tappe con lo stesso nome nello stesso viaggio', () => {
    const trips = [trip({ id: 'trip_a', date: '2026-08-17' })]
    const stops = [
      stop({ id: 'stop_a', tripId: 'trip_a', label: 'Verona Quadrante' }),
      stop({ id: 'stop_b', tripId: 'trip_a', label: 'Verona Quadrante' }),
    ]
    expect(repeatedStopsInSameWeek(stops, trips)).toHaveLength(0)
  })

  it('non conta due visite in settimane diverse', () => {
    const trips = [
      trip({ id: 'trip_a', date: '2026-08-10' }),
      trip({ id: 'trip_b', date: '2026-08-19' }),
    ]
    const stops = [
      stop({ id: 'stop_a', tripId: 'trip_a', label: 'Verona Quadrante' }),
      stop({ id: 'stop_b', tripId: 'trip_b', label: 'Verona Quadrante' }),
    ]
    expect(repeatedStopsInSameWeek(stops, trips)).toHaveLength(0)
  })

  it('scarta una tappa il cui viaggio non è nella lista letta', () => {
    const stops = [stop({ id: 'stop_a', tripId: 'trip_fantasma' })]
    expect(repeatedStopsInSameWeek(stops, [])).toHaveLength(0)
  })
})

describe('lowFillFactorVehicles', () => {
  it('segnala un mezzo sotto soglia, mediando sui soli percorsi con il dato completo', () => {
    const veh = vehicle({ id: 'veh_1', name: 'Furgone 1', capacityPallets: 10 })
    const routes = [
      route({ id: 'rt_1', vehicleId: 'veh_1', stopIds: ['s1'] }),
      route({ id: 'rt_2', vehicleId: 'veh_1', stopIds: ['s2'] }),
    ]
    const stops = [
      stop({ id: 's1', demandPallets: 2 }), // 20%
      stop({ id: 's2', demandPallets: 4 }), // 40%
    ]
    const result = lowFillFactorVehicles([veh], routes, stops)

    expect(result).toHaveLength(1)
    expect(result[0].vehicleId).toBe('veh_1')
    expect(result[0].avgFillRatio).toBeCloseTo(0.3, 9)
    expect(result[0].routesConsidered).toBe(2)
  })

  it('esclude un mezzo senza capacityPallets', () => {
    const veh = vehicle({ id: 'veh_1', capacityPallets: undefined })
    const routes = [route({ vehicleId: 'veh_1', stopIds: ['s1'] })]
    const stops = [stop({ id: 's1', demandPallets: 1 })]
    expect(lowFillFactorVehicles([veh], routes, stops)).toHaveLength(0)
  })

  it('esclude un percorso con una tappa senza demandPallets invece di trattarla come zero', () => {
    const veh = vehicle({ id: 'veh_1', capacityPallets: 10 })
    const routes = [route({ id: 'rt_1', vehicleId: 'veh_1', stopIds: ['s1', 's2'] })]
    const stops = [
      stop({ id: 's1', demandPallets: 2 }),
      stop({ id: 's2', demandPallets: undefined }),
    ]
    // L'unico percorso del mezzo non ha il dato completo: il mezzo resta fuori, non entra con un
    // riempimento calcolato solo su metà tappe.
    expect(lowFillFactorVehicles([veh], routes, stops)).toHaveLength(0)
  })

  it('non segnala un mezzo sopra soglia', () => {
    const veh = vehicle({ id: 'veh_1', capacityPallets: 10 })
    const routes = [route({ id: 'rt_1', vehicleId: 'veh_1', stopIds: ['s1'] })]
    const stops = [stop({ id: 's1', demandPallets: 9 })] // 90%
    expect(lowFillFactorVehicles([veh], routes, stops)).toHaveLength(0)
  })
})

describe('repeatedRoutes', () => {
  it('segnala la stessa sequenza di tappe in due viaggi diversi', () => {
    const trips = [trip({ id: 'trip_a' }), trip({ id: 'trip_b' })]
    const routes = [
      route({ id: 'rt_a', tripId: 'trip_a', stopIds: ['s1', 's2'] }),
      route({ id: 'rt_b', tripId: 'trip_b', stopIds: ['s3', 's4'] }),
    ]
    const stops = [
      stop({ id: 's1', label: 'Verona' }),
      stop({ id: 's2', label: 'Padova' }),
      stop({ id: 's3', label: 'Verona' }),
      stop({ id: 's4', label: 'Padova' }),
    ]
    const result = repeatedRoutes(trips, routes, stops)

    expect(result).toHaveLength(1)
    expect(result[0].labels).toEqual(['Verona', 'Padova'])
    expect(result[0].occurrences).toBe(2)
  })

  it("distingue l'ordine: Verona→Padova non è uguale a Padova→Verona", () => {
    const trips = [trip({ id: 'trip_a' }), trip({ id: 'trip_b' })]
    const routes = [
      route({ id: 'rt_a', tripId: 'trip_a', stopIds: ['s1', 's2'] }),
      route({ id: 'rt_b', tripId: 'trip_b', stopIds: ['s3', 's4'] }),
    ]
    const stops = [
      stop({ id: 's1', label: 'Verona' }),
      stop({ id: 's2', label: 'Padova' }),
      stop({ id: 's3', label: 'Padova' }),
      stop({ id: 's4', label: 'Verona' }),
    ]
    expect(repeatedRoutes(trips, routes, stops)).toHaveLength(0)
  })

  it('un percorso con una sola tappa non è una sequenza da ripetere', () => {
    const trips = [trip({ id: 'trip_a' }), trip({ id: 'trip_b' })]
    const routes = [
      route({ id: 'rt_a', tripId: 'trip_a', stopIds: ['s1'] }),
      route({ id: 'rt_b', tripId: 'trip_b', stopIds: ['s2'] }),
    ]
    const stops = [stop({ id: 's1', label: 'Verona' }), stop({ id: 's2', label: 'Verona' })]
    expect(repeatedRoutes(trips, routes, stops)).toHaveLength(0)
  })

  it('scarta un percorso il cui viaggio non è nella lista letta', () => {
    const routes = [route({ id: 'rt_a', tripId: 'trip_fantasma', stopIds: ['s1', 's2'] })]
    const stops = [stop({ id: 's1' }), stop({ id: 's2' })]
    expect(repeatedRoutes([], routes, stops)).toHaveLength(0)
  })
})

describe('fleetConsumptionAnomalies', () => {
  it('segnala un plug-in la cui quota elettrica rende il consumo reale molto migliore del dichiarato', () => {
    // Su un mezzo a sola combustione i litri di `computeCost` sono `distanceKm / consumptionKmPerL`:
    // il consumo «reale» ricostruito da qui coincide sempre con quello dichiarato, per costruzione
    // — non c'è un'entità di rifornimento indipendente, come nota la verifica dello Step 09. Il
    // plug-in è l'unico caso in cui i due possono divergere: una parte del viaggio non brucia
    // carburente affatto (l'autonomia elettrica), quindi lo stesso litraggio copre più chilometri.
    const veh = vehicle({
      id: 'veh_1',
      name: 'Furgone ibrido',
      powertrain: 'plugin_hybrid',
      consumptionKmPerL: 10,
      electricRangeKm: 80,
    })
    const trips = [trip({ id: 'trip_a', date: '2026-08-17' })]
    const routes = [
      route({ id: 'rt_1', tripId: 'trip_a', vehicleId: 'veh_1', stopIds: [], distanceM: 100_000 }),
    ]
    const result = fleetConsumptionAnomalies([veh], routes, trips, [], sampleCompanySettings(), [
      sampleFuelPrice(),
    ])

    expect(result).toHaveLength(1)
    expect(result[0].vehicleId).toBe('veh_1')
    expect(result[0].anomaly.anomalous).toBe(true)
  })

  it('esclude i mezzi elettrici', () => {
    const veh = vehicle({ id: 'veh_1', powertrain: 'electric', consumptionKmPerL: 1000 })
    const trips = [trip({ id: 'trip_a', date: '2026-08-17' })]
    const routes = [
      route({ id: 'rt_1', tripId: 'trip_a', vehicleId: 'veh_1', stopIds: [], distanceM: 100_000 }),
    ]
    const result = fleetConsumptionAnomalies([veh], routes, trips, [], sampleCompanySettings(), [
      sampleFuelPrice(),
    ])
    expect(result).toHaveLength(0)
  })

  it('non segnala un mezzo a combustione: il reale ricostruito da computeCost coincide sempre col dichiarato', () => {
    const veh = vehicle({
      id: 'veh_1',
      powertrain: 'combustion',
      consumptionKmPerL: 10,
    })
    const trips = [trip({ id: 'trip_a', date: '2026-08-17' })]
    const routes = [
      route({ id: 'rt_1', tripId: 'trip_a', vehicleId: 'veh_1', stopIds: [], distanceM: 100_000 }),
    ]
    const result = fleetConsumptionAnomalies([veh], routes, trips, [], sampleCompanySettings(), [
      sampleFuelPrice(),
    ])
    expect(result).toHaveLength(0)
  })

  it('senza viaggi non ha termine di paragone e non segnala nulla', () => {
    const veh = vehicle({ id: 'veh_1', powertrain: 'combustion' })
    const result = fleetConsumptionAnomalies([veh], [], [], [], sampleCompanySettings(), [
      sampleFuelPrice(),
    ])
    expect(result).toHaveLength(0)
  })
})

describe('vehiclesWithoutMeasuredConsumption', () => {
  it('nomina i mezzi senza consumo reale, e lascia fuori chi lo ha e gli elettrici', () => {
    const senza = vehicle({ id: 'a', actualConsumptionKmPerL: undefined })
    const con = vehicle({ id: 'b', actualConsumptionKmPerL: 9.5 })
    const elettrico = vehicle({
      id: 'c',
      powertrain: 'electric',
      actualConsumptionKmPerL: undefined,
    })
    expect(vehiclesWithoutMeasuredConsumption([senza, con, elettrico]).map((v) => v.id)).toEqual([
      'a',
    ])
  })
})
