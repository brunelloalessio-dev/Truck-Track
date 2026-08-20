import { useMemo } from 'react'
import {
  useCompanyRoutes,
  useActiveCostItems,
  useCompanySettings,
  useCompanyStops,
  useFuelPrices,
  useTrips,
} from '@/app/data'
import { computeCost } from '@/services/costs'
import { sumServiceMinutes } from '@/services/vehicleCosts'
import { todayIso } from '@/lib/day'
import type { Vehicle } from '@/entities/types'

export interface VehicleStatsHistoryRow {
  tripId: string
  date: string
  name: string
  km: number
  cost: number
  /** Solo il carburante di questo viaggio: alimenta `VehicleFuelTrend`, che lo raggruppa per mese. */
  fuelCost: number
  stops: number
  durationS: number
}

export interface VehicleStats {
  trips: number
  /** Viaggi con `status === 'done'`, distinto da `trips` che conta a prescindere dallo stato. */
  completedTrips: number
  km: number
  hours: number
  fuelCost: number
  /** Litri bruciati in totale: alimenta `consumptionAnomaly`, insieme a `km`. */
  fuelLiters: number
  kmCost: number
  tollCost: number
  driverCost: number
  totalCost: number
  costPerKm: number
  kmThisMonth: number
  costThisMonth: number
  fuelCostThisMonth: number
  history: VehicleStatsHistoryRow[]
}

/** Aggregati di un singolo mezzo, calcolati dai percorsi già salvati. */
export function useVehicleStats(vehicle?: Vehicle): VehicleStats {
  const trips = useTrips(vehicle?.companyId)
  const routes = useCompanyRoutes(vehicle?.companyId)
  const stops = useCompanyStops(vehicle?.companyId)
  const rates = useCompanySettings(vehicle?.companyId)
  const fuelPrices = useFuelPrices(vehicle?.companyId)
  const activeItems = useActiveCostItems(vehicle?.companyId)

  return useMemo(() => {
    const empty: VehicleStats = {
      trips: 0,
      completedTrips: 0,
      km: 0,
      hours: 0,
      fuelCost: 0,
      fuelLiters: 0,
      kmCost: 0,
      tollCost: 0,
      driverCost: 0,
      totalCost: 0,
      costPerKm: 0,
      kmThisMonth: 0,
      costThisMonth: 0,
      fuelCostThisMonth: 0,
      history: [],
    }
    if (!vehicle) return empty

    const tripById = new Map(trips.map((trip) => [trip.id, trip]))
    // `todayIso()` e non `toISOString()`: quest'ultimo converte in UTC e vicino a mezzanotte in
    // Italia sposterebbe l'ultimo giorno del mese nel mese successivo — vedi `src/lib/day.ts`.
    const currentMonth = todayIso().slice(0, 7)
    const stats = { ...empty, history: [] as VehicleStats['history'] }

    for (const route of routes) {
      if (route.vehicleId !== vehicle.id) continue
      const trip = tripById.get(route.tripId)
      if (!trip) continue

      // Ogni viaggio si valorizza alla propria data: è quel che rende confrontabili le righe dello
      // storico qui sotto, che altrimenti mostrerebbero tutte il prezzo del carburante di oggi.
      // I minuti di sosta delle tappe di questo percorso contano come ore pagate all'autista, come
      // in `vehicleUsage` di analytics.ts: ometterli è il motivo per cui la scheda del mezzo e la
      // tabella dei report mostravano due totali diversi per lo stesso mezzo.
      const serviceMinutes = sumServiceMinutes(stops.filter((s) => route.stopIds.includes(s.id)))
      const cost = computeCost({
        vehicle,
        rates,
        fuelPrices,
        activeItems,
        date: trip.date,
        distanceM: route.distanceM,
        durationS: route.durationS,
        serviceMinutes,
      })
      const km = route.distanceM / 1000

      stats.trips += 1
      if (trip.status === 'done') stats.completedTrips += 1
      stats.km += km
      stats.hours += route.durationS / 3600
      stats.fuelCost += cost.fuelCost
      stats.fuelLiters += cost.fuelLiters
      stats.kmCost += cost.kmCost
      stats.tollCost += cost.tollCost
      stats.driverCost += cost.driverCost
      stats.totalCost += cost.total
      if (trip.date.slice(0, 7) === currentMonth) {
        stats.kmThisMonth += km
        stats.costThisMonth += cost.total
        stats.fuelCostThisMonth += cost.fuelCost
      }
      stats.history.push({
        tripId: trip.id,
        date: trip.date,
        name: trip.name,
        km,
        cost: cost.total,
        fuelCost: cost.fuelCost,
        stops: route.stopIds.length,
        durationS: route.durationS,
      })
    }

    stats.costPerKm = stats.km > 0 ? stats.totalCost / stats.km : 0
    stats.history.sort((a, b) => b.date.localeCompare(a.date))
    return stats
  }, [vehicle, trips, routes, stops, rates, fuelPrices, activeItems])
}
