import { useMemo } from 'react'
import { useCompanyRoutes, useCompanySettings, useFuelPrices, useTrips } from '@/app/data'
import { computeCost } from '@/services/costs'
import type { Vehicle } from '@/entities/types'

export interface VehicleStats {
  trips: number
  km: number
  hours: number
  fuelCost: number
  totalCost: number
  costPerKm: number
  kmThisMonth: number
  costThisMonth: number
  history: { tripId: string; date: string; name: string; km: number; cost: number }[]
}

/** Aggregati di un singolo mezzo, calcolati dai percorsi già salvati. */
export function useVehicleStats(vehicle?: Vehicle): VehicleStats {
  const trips = useTrips(vehicle?.companyId)
  const routes = useCompanyRoutes(vehicle?.companyId)
  const rates = useCompanySettings(vehicle?.companyId)
  const fuelPrices = useFuelPrices(vehicle?.companyId)

  return useMemo(() => {
    const empty: VehicleStats = {
      trips: 0,
      km: 0,
      hours: 0,
      fuelCost: 0,
      totalCost: 0,
      costPerKm: 0,
      kmThisMonth: 0,
      costThisMonth: 0,
      history: [],
    }
    if (!vehicle) return empty

    const tripById = new Map(trips.map((trip) => [trip.id, trip]))
    const currentMonth = new Date().toISOString().slice(0, 7)
    const stats = { ...empty, history: [] as VehicleStats['history'] }

    for (const route of routes) {
      if (route.vehicleId !== vehicle.id) continue
      const trip = tripById.get(route.tripId)
      if (!trip) continue

      // Ogni viaggio si valorizza alla propria data: è quel che rende confrontabili le righe dello
      // storico qui sotto, che altrimenti mostrerebbero tutte il prezzo del carburante di oggi.
      const cost = computeCost({
        vehicle,
        rates,
        fuelPrices,
        date: trip.date,
        distanceM: route.distanceM,
        durationS: route.durationS,
      })
      const km = route.distanceM / 1000

      stats.trips += 1
      stats.km += km
      stats.hours += route.durationS / 3600
      stats.fuelCost += cost.fuelCost
      stats.totalCost += cost.total
      if (trip.date.slice(0, 7) === currentMonth) {
        stats.kmThisMonth += km
        stats.costThisMonth += cost.total
      }
      stats.history.push({
        tripId: trip.id,
        date: trip.date,
        name: trip.name,
        km,
        cost: cost.total,
      })
    }

    stats.costPerKm = stats.km > 0 ? stats.totalCost / stats.km : 0
    stats.history.sort((a, b) => b.date.localeCompare(a.date))
    return stats
  }, [vehicle, trips, routes, rates, fuelPrices])
}
