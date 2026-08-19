import { sampleCompanySettings, sampleStop, sampleVehicle } from '@/entities/schemas.fixtures'
import type { AssignmentContext, AssignmentResult, VehiclePlan } from './assignment'
import type { FuelPrice } from '@/entities/pricing'
import type { LngLat } from '@/lib/geo'
import type { Stop, Vehicle } from '@/entities/types'

/**
 * Il banco di prova della ripartizione: una sede, due punti lontani, e i mezzi e le tappe da cui
 * partono tutti i casi.
 *
 * Sta in un file suo perché i casi sono due file — i vincoli e l'obiettivo — e perché il limite di
 * 350 righe di H3 vale anche per i test. È la stessa scelta di `entities/schemas.fixtures.ts`.
 */

export const DEPOT: LngLat = [11.5416, 45.5455] // Vicenza
export const EAST: LngLat = [13.2345, 45.6495] // Trieste, un'ora e mezza a est
export const WEST: LngLat = [9.19, 45.4642] // Milano, due ore a ovest

export function prices(): FuelPrice[] {
  return (['diesel', 'petrol', 'lpg', 'cng', 'electric'] as const).map((fuelType, index) => ({
    id: `fp_${index}`,
    companyId: 'co_demo1',
    fuelType,
    price: fuelType === 'electric' ? 0.28 : 1.75,
    validFrom: '2026-01-01',
    createdAt: '2026-01-01T06:00:00.000Z',
  }))
}

export function ctx(vehicles: Vehicle[], returnToDepot = true): AssignmentContext {
  return {
    vehicles,
    rates: sampleCompanySettings(),
    fuelPrices: prices(),
    date: '2026-06-15',
    depot: DEPOT,
    returnToDepot,
  }
}

export function vehicle(id: string, overrides: Partial<Vehicle> = {}): Vehicle {
  return { ...sampleVehicle(), id, name: id, ...overrides }
}

export function stop(id: string, at: LngLat, overrides: Partial<Stop> = {}): Stop {
  return {
    ...sampleStop(),
    id,
    label: id,
    lng: at[0],
    lat: at[1],
    demandKg: 100,
    demandM3: 1,
    demandPallets: undefined,
    assignedVehicleId: undefined,
    ...overrides,
  }
}

/** Il piano di un mezzo, per identificativo: la funzione ne restituisce uno per ogni mezzo. */
export function planOf(result: AssignmentResult, vehicleId: string): VehiclePlan {
  const found = result.plans.find((plan) => plan.vehicleId === vehicleId)
  if (!found) throw new Error(`nessun piano per ${vehicleId}`)
  return found
}

/** Il mezzo che porta questo piano, per leggerne la capacità nelle asserzioni. */
export function carrierOf(vehicles: Vehicle[], plan: VehiclePlan): Vehicle {
  const found = vehicles.find((item) => item.id === plan.vehicleId)
  if (!found) throw new Error(`nessun mezzo ${plan.vehicleId}`)
  return found
}
