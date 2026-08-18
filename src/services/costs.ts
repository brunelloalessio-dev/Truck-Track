import type { CostBreakdown, Settings, Vehicle } from '@/entities/types'

/** Chilogrammi di CO₂ per litro bruciato. */
const CO2_PER_LITER: Record<string, number> = {
  diesel: 2.64,
  petrol: 2.31,
  lpg: 1.61,
  cng: 2.75,
  electric: 0.0,
}

export interface CostInput {
  vehicle: Vehicle
  settings: Settings
  distanceM: number
  durationS: number
  serviceMinutes?: number
}

/**
 * Da chilometri e ore a euro.
 *
 * Funzione pura: nessuna dipendenza dal database o dall'interfaccia, così è
 * verificabile con test e riutilizzabile nell'ottimizzatore dentro il Web Worker.
 */
export function computeCost({
  vehicle,
  settings,
  distanceM,
  durationS,
  serviceMinutes = 0,
}: CostInput): CostBreakdown {
  const distanceKm = distanceM / 1000
  const consumption = vehicle.consumptionKmPerL > 0 ? vehicle.consumptionKmPerL : 1
  const fuelLiters = distanceKm / consumption
  const fuelPrice = settings.fuelPrices[vehicle.fuelType] ?? 0
  const fuelCost = fuelLiters * fuelPrice

  const kmCost = distanceKm * vehicle.costPerKmExtra
  const fixedCost = vehicle.fixedCostPerTrip

  const hourlyRate = vehicle.driverCostPerHour || settings.defaultDriverCostPerHour
  const workedHours = durationS / 3600 + serviceMinutes / 60
  const driverCost = workedHours * hourlyRate

  const tollCost = settings.avoidTolls ? 0 : distanceKm * settings.tollPerKm

  const co2Kg = fuelLiters * (CO2_PER_LITER[vehicle.fuelType] ?? 0)

  return {
    distanceM,
    durationS,
    fuelLiters,
    fuelCost,
    kmCost,
    fixedCost,
    driverCost,
    tollCost,
    total: fuelCost + kmCost + fixedCost + driverCost + tollCost,
    co2Kg,
  }
}

export function emptyCost(): CostBreakdown {
  return {
    distanceM: 0,
    durationS: 0,
    fuelLiters: 0,
    fuelCost: 0,
    kmCost: 0,
    fixedCost: 0,
    driverCost: 0,
    tollCost: 0,
    total: 0,
    co2Kg: 0,
  }
}

export function sumCosts(items: CostBreakdown[]): CostBreakdown {
  return items.reduce(
    (acc, item) => ({
      distanceM: acc.distanceM + item.distanceM,
      durationS: acc.durationS + item.durationS,
      fuelLiters: acc.fuelLiters + item.fuelLiters,
      fuelCost: acc.fuelCost + item.fuelCost,
      kmCost: acc.kmCost + item.kmCost,
      fixedCost: acc.fixedCost + item.fixedCost,
      driverCost: acc.driverCost + item.driverCost,
      tollCost: acc.tollCost + item.tollCost,
      total: acc.total + item.total,
      co2Kg: acc.co2Kg + item.co2Kg,
    }),
    emptyCost(),
  )
}
