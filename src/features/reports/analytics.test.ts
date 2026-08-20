import { BUSINESS_COST_ITEMS } from '@/services/costs'
import type { ActiveCostItems } from '@/entities/pricing'
import { describe, expect, it } from 'vitest'
import {
  defaultMonthRange,
  lastDayOfMonth,
  monthlySeries,
  summarizeTrip,
  vehicleMonthlySeries,
  vehicleUsage,
  type PricingContext,
} from './analytics'
import {
  sampleCompanySettings,
  sampleFuelPrice,
  sampleRoute,
  sampleStop,
  sampleTrip,
  sampleVehicle,
} from '@/entities/schemas.fixtures'
import type { Stop, Trip, Vehicle, VehicleRoute } from '@/entities/types'
import type { FuelPrice } from '@/entities/pricing'

/**
 * `analytics.ts` non aveva una suite propria prima di questo blocco, nonostante fosse già il punto
 * in cui i costi si aggregano per i report — trovato dal `critic`. Qui si coprono le funzioni nuove
 * o cambiate: `defaultMonthRange`/`lastDayOfMonth` (il periodo esplicito che sostituisce `new
 * Date()`), `monthlySeries` con l'intervallo, `vehicleUsage` con `consumption`, e
 * `vehicleMonthlySeries`.
 */

function pricing(
  overrides?: Partial<{ fuelPrices: FuelPrice[]; activeItems: ActiveCostItems }>,
): PricingContext {
  return {
    rates: sampleCompanySettings(),
    fuelPrices: overrides?.fuelPrices ?? [sampleFuelPrice()],
    // Il caso aziendale è quello che questi test descrivono da sempre: le voci sono tutte attive,
    // e i numeri attesi qui sotto restano quelli di prima del blocco 9.
    activeItems: overrides?.activeItems ?? BUSINESS_COST_ITEMS,
  }
}

describe('defaultMonthRange', () => {
  it('copre gli ultimi N mesi fino a oggi incluso', () => {
    expect(defaultMonthRange(8, '2026-08-19')).toEqual({ from: '2026-01', to: '2026-08' })
  })

  it('attraversa il cambio di anno', () => {
    expect(defaultMonthRange(3, '2026-01-15')).toEqual({ from: '2025-11', to: '2026-01' })
  })

  it('un mese solo è oggi stesso, da entrambi i lati', () => {
    expect(defaultMonthRange(1, '2026-05-01')).toEqual({ from: '2026-05', to: '2026-05' })
  })
})

describe('lastDayOfMonth', () => {
  it('conosce i mesi da 30 e da 31 giorni', () => {
    expect(lastDayOfMonth('2026-04')).toBe('2026-04-30')
    expect(lastDayOfMonth('2026-01')).toBe('2026-01-31')
  })

  it('conosce febbraio, bisestile e no', () => {
    expect(lastDayOfMonth('2024-02')).toBe('2024-02-29')
    expect(lastDayOfMonth('2026-02')).toBe('2026-02-28')
  })
})

describe('monthlySeries', () => {
  it('genera un punto per ogni mese dell’intervallo, anche senza viaggi', () => {
    const points = monthlySeries([], { from: '2026-01', to: '2026-03' })
    expect(points.map((p) => p.month)).toEqual(['2026-01', '2026-02', '2026-03'])
    expect(points.every((p) => p.costo === 0)).toBe(true)
  })

  it('somma i costi di ogni viaggio nel proprio mese', () => {
    const vehicle = sampleVehicle()
    const trip: Trip = { ...sampleTrip(), date: '2026-02-10T08:00:00.000Z' }
    const route: VehicleRoute = sampleRoute()
    const stop: Stop = sampleStop()
    const summary = summarizeTrip(trip, [route], [vehicle], [stop], pricing())

    const points = monthlySeries([summary], { from: '2026-01', to: '2026-03' })
    const february = points.find((p) => p.month === '2026-02')
    expect(february?.viaggi).toBe(1)
    expect(february?.costo).toBeGreaterThan(0)
    expect(points.find((p) => p.month === '2026-01')?.costo).toBe(0)
  })

  it('un viaggio fuori intervallo non entra in nessun punto', () => {
    const vehicle = sampleVehicle()
    const trip: Trip = { ...sampleTrip(), date: '2026-12-01T08:00:00.000Z' }
    const summary = summarizeTrip(trip, [sampleRoute()], [vehicle], [sampleStop()], pricing())

    const points = monthlySeries([summary], { from: '2026-01', to: '2026-03' })
    expect(points.reduce((sum, p) => sum + p.viaggi, 0)).toBe(0)
  })
})

describe('vehicleUsage — consumption', () => {
  it('un mezzo a combustione mostra il consumo reale, sempre uguale al dichiarato', () => {
    const vehicle: Vehicle = { ...sampleVehicle(), consumptionKmPerL: 10 }
    const trip = sampleTrip()
    const route = sampleRoute()
    const stop = sampleStop()
    const summary = summarizeTrip(trip, [route], [vehicle], [stop], pricing())

    const [usage] = vehicleUsage([summary], [route], [vehicle], [stop], pricing())
    expect(usage.consumption.actualKmPerL).toBeCloseTo(10, 5)
    expect(usage.consumption.anomalous).toBe(false)
  })

  it('un mezzo elettrico non ha un consumo reale da confrontare (nessun litro bruciato)', () => {
    const vehicle: Vehicle = {
      ...sampleVehicle(),
      powertrain: 'electric',
      fuelType: 'electric',
      consumptionKwhPer100Km: 28,
    }
    const trip = sampleTrip()
    const route = sampleRoute()
    const stop = sampleStop()
    const summary = summarizeTrip(trip, [route], [vehicle], [stop], pricing())

    const [usage] = vehicleUsage([summary], [route], [vehicle], [stop], pricing())
    expect(usage.consumption.actualKmPerL).toBeNull()
  })

  it('un mezzo senza viaggi non genera una divisione per zero', () => {
    const vehicle = sampleVehicle()
    const [usage] = vehicleUsage([], [], [vehicle], [], pricing())
    expect(usage.km).toBe(0)
    expect(usage.consumption.actualKmPerL).toBeNull()
  })
})

describe('vehicleMonthlySeries', () => {
  it('somma i chilometri di ogni mezzo nel proprio mese, solo per i mezzi richiesti', () => {
    const vehicleA = { ...sampleVehicle(), id: 'veh_a' }
    const vehicleB = { ...sampleVehicle(), id: 'veh_b' }
    const trip: Trip = { ...sampleTrip(), date: '2026-02-10T08:00:00.000Z' }
    const routeA: VehicleRoute = {
      ...sampleRoute(),
      id: 'rt_a',
      vehicleId: 'veh_a',
      distanceM: 100_000,
    }
    const routeB: VehicleRoute = {
      ...sampleRoute(),
      id: 'rt_b',
      vehicleId: 'veh_b',
      distanceM: 50_000,
    }
    const summary = summarizeTrip(
      trip,
      [routeA, routeB],
      [vehicleA, vehicleB],
      [sampleStop()],
      pricing(),
    )

    const points = vehicleMonthlySeries([summary], [routeA, routeB], ['veh_a'], {
      from: '2026-01',
      to: '2026-02',
    })

    expect(points.find((p) => p.month === '2026-02')?.veh_a).toBe(100)
    // Il mezzo non richiesto non compare come chiave, anche se ha percorso chilometri veri.
    expect(points.find((p) => p.month === '2026-02')?.veh_b).toBeUndefined()
  })
})
