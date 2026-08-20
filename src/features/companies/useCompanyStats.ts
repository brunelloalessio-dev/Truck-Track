import { useMemo } from 'react'
import {
  useCompanyRoutes,
  useActiveCostItems,
  useCompanySettings,
  useCompanyStops,
  useFuelPrices,
  useTrips,
  useVehicles,
} from '@/app/data'
import { computeCost } from '@/services/costs'
import { sumServiceMinutes } from '@/services/vehicleCosts'
import { todayIso } from '@/lib/day'

export interface CompanyStats {
  tripsThisMonth: number
  costThisMonth: number
}

/**
 * Viaggi e costo del mese corrente di un'azienda, aggregati su **tutti** i suoi mezzi — la
 * versione a livello di azienda di `useVehicleStats`, con la stessa valorizzazione alla data del
 * viaggio (`computeCost` riceve `date`, non «oggi» — [D33]).
 *
 * **Si conta per viaggio, non per percorso**: un viaggio può avere più di un mezzo, quindi più di
 * un `VehicleRoute`, e sommare le righe l'avrebbe contato due volte. Il costo invece si somma su
 * ogni percorso del viaggio, perché è quello — insieme — a valere il costo intero del viaggio.
 *
 * **Mezzi archiviati compresi**: è un conteggio di quanto l'azienda ha già speso questo mese, non
 * una scelta fra mezzi disponibili — si filtra dove un mezzo si sceglie, non dove si conta [D32].
 */
export function useCompanyStats(companyId?: string): CompanyStats {
  const trips = useTrips(companyId)
  const routes = useCompanyRoutes(companyId)
  const stops = useCompanyStops(companyId)
  const rates = useCompanySettings(companyId)
  const fuelPrices = useFuelPrices(companyId)
  const activeItems = useActiveCostItems(companyId)
  const vehicles = useVehicles(companyId, { includeArchived: true })

  return useMemo(() => {
    const empty: CompanyStats = { tripsThisMonth: 0, costThisMonth: 0 }
    if (!companyId) return empty

    const tripById = new Map(trips.map((trip) => [trip.id, trip]))
    const vehicleById = new Map(vehicles.map((vehicle) => [vehicle.id, vehicle]))
    // `todayIso()` e non `new Date().toISOString()`: la seconda converte in UTC, e l'ultimo
    // giorno del mese alle 23 italiane il «mese corrente» diventerebbe quello dopo. Terza
    // occorrenza dello stesso difetto nel progetto, dopo le due che il `critic` trovò nel blocco 7.
    const currentMonth = todayIso().slice(0, 7)
    const tripIdsThisMonth = new Set<string>()
    let costThisMonth = 0

    for (const route of routes) {
      const trip = tripById.get(route.tripId)
      if (!trip || trip.date.slice(0, 7) !== currentMonth) continue
      const vehicle = vehicleById.get(route.vehicleId)
      if (!vehicle) continue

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

      tripIdsThisMonth.add(trip.id)
      costThisMonth += cost.total
    }

    return { tripsThisMonth: tripIdsThisMonth.size, costThisMonth }
  }, [companyId, trips, routes, stops, vehicles, rates, fuelPrices, activeItems])
}
