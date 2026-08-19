import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  useCompanySettings,
  useDepots,
  useFuelPrices,
  useOrsApiKey,
  useRoutes,
  useStops,
  useTrip,
  useVehicles,
} from '@/app/data'
import { routeRepo, stopRepo, tripRepo } from '@/db/repositories'
import { apiKeyForRequests } from '@/services/apiKey'
import { calculateRoute } from '@/services/routing'
import { computeCost, emptyCost } from '@/services/costs'
import { optimizeOrder } from '@/services/optimizer'
import type { LngLat } from '@/lib/geo'
import type { CostBreakdown } from '@/entities/pricing'
import type { Stop, Vehicle } from '@/entities/types'

export interface TripPlannerState {
  trip: ReturnType<typeof useTrip>
  stops: Stop[]
  depot: ReturnType<typeof useDepots>[number] | undefined
  vehicles: Vehicle[]
  vehicle: Vehicle | undefined
  route: ReturnType<typeof useRoutes>[number] | undefined
  cost: CostBreakdown
  isStale: boolean
  calculating: boolean
  error: string | null
  calculate: () => Promise<void>
  optimize: () => Promise<void>
  setVehicle: (vehicleId: string) => Promise<void>
  savedMeters: number | null
}

/** Orchestrazione della pianificazione: tappe, itinerario, costi. */
export function useTripPlanner(tripId?: string): TripPlannerState {
  const trip = useTrip(tripId)
  const stops = useStops(tripId)
  const depots = useDepots(trip?.companyId)
  /*
   * **Archiviati compresi**, e per la stessa regola dei report: qui il mezzo non si sceglie — lo
   * sceglie `TripFormDialog`, che infatti filtra — qui si legge quello che il viaggio ha già.
   * Senza, aprendo un viaggio dell'anno scorso il cui mezzo è stato venduto, `vehicle` sarebbe
   * `undefined` e con lui sparirebbero percorso, distanza, durata e costo. [D26]
   */
  const vehicles = useVehicles(trip?.companyId, { includeArchived: true })
  const routes = useRoutes(tripId)
  // Le tariffe sono dell'azienda del viaggio, non dell'azienda attiva: si arriva qui da un
  // collegamento, e le due cose possono non coincidere.
  const rates = useCompanySettings(trip?.companyId)
  const fuelPrices = useFuelPrices(trip?.companyId)
  const orsApiKey = apiKeyForRequests(useOrsApiKey())

  const [calculating, setCalculating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedMeters, setSavedMeters] = useState<number | null>(null)

  const depot = depots.find((item) => item.id === trip?.depotId) ?? depots[0]
  const vehicle = vehicles.find((item) => item.id === trip?.vehicleIds[0])
  const route = routes.find((item) => item.vehicleId === vehicle?.id)

  const stopIds = useMemo(() => stops.map((stop) => stop.id), [stops])

  // Il percorso salvato non è più valido se le tappe sono cambiate o sono state riordinate.
  const isStale = useMemo(() => {
    if (!route) return stops.length > 0
    if (route.stopIds.length !== stopIds.length) return true
    return route.stopIds.some((id, index) => id !== stopIds[index])
  }, [route, stopIds, stops.length])

  const coordinates = useMemo<LngLat[]>(() => {
    if (!depot) return []
    const points: LngLat[] = [[depot.lng, depot.lat]]
    for (const stop of stops) points.push([stop.lng, stop.lat])
    if (trip?.returnToDepot) points.push([depot.lng, depot.lat])
    return points
  }, [depot, stops, trip?.returnToDepot])

  const calculate = useCallback(async () => {
    if (!trip || !vehicle || coordinates.length < 2) return
    setCalculating(true)
    setError(null)
    try {
      const result = await calculateRoute(
        coordinates,
        vehicle,
        { avoidTolls: rates.avoidTolls },
        orsApiKey,
      )
      await routeRepo.save({
        tripId: trip.id,
        vehicleId: vehicle.id,
        stopIds,
        geometry: result.geometry,
        distanceM: result.distanceM,
        durationS: result.durationS,
        // Le tratte le calcola già `calculateRoute`, in **entrambi** i rami — reale e di ripiego —
        // e fino a oggi `routeRepo.save` non aveva dove metterle: ogni percorso le perdeva, e
        // riottenerle costa una chiamata di rete a quota limitata. Il consumatore arriva con il
        // riepilogo per tratta dello Step 06; il produttore c'era già.
        legs: result.legs,
        provider: result.provider,
      })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Calcolo non riuscito')
    } finally {
      setCalculating(false)
    }
  }, [trip, vehicle, coordinates, rates.avoidTolls, orsApiKey, stopIds])

  // Senza chiave API il calcolo è locale e gratuito: si può aggiornare da solo.
  // Con la chiave configurata ogni ricalcolo consuma quota, quindi resta manuale.
  useEffect(() => {
    if (orsApiKey) return
    if (!isStale || calculating) return
    const timer = setTimeout(() => void calculate(), 500)
    return () => clearTimeout(timer)
  }, [isStale, calculating, calculate, orsApiKey])

  const optimize = useCallback(async () => {
    if (!depot || stops.length < 2 || !trip) return
    const points: LngLat[] = [[depot.lng, depot.lat], ...stops.map((s) => [s.lng, s.lat] as LngLat)]
    const result = optimizeOrder(points, Boolean(trip.returnToDepot))
    // L'indice 0 è il deposito: si scarta e si rimappano le tappe sul nuovo ordine.
    const ordered = result.order.filter((index) => index > 0).map((index) => stops[index - 1].id)
    await stopRepo.reorder(trip.id, ordered)
    setSavedMeters(result.savedM)
  }, [depot, stops, trip])

  const setVehicle = useCallback(
    async (vehicleId: string) => {
      if (!trip) return
      await tripRepo.update(trip.id, { vehicleIds: vehicleId ? [vehicleId] : [] })
      await routeRepo.removeByTrip(trip.id)
    },
    [trip],
  )

  const cost = useMemo(() => {
    if (!vehicle || !trip || !route) return emptyCost()
    const serviceMinutes = stops.reduce((sum, stop) => sum + stop.serviceMinutes, 0)
    return computeCost({
      vehicle,
      rates,
      fuelPrices,
      // Un viaggio ancora da fare ha comunque la sua data, e si valorizza a quella: se è nel
      // futuro `priceAt` restituisce il prezzo più recente conosciuto, che è la miglior previsione
      // disponibile e non un'invenzione.
      date: trip.date,
      distanceM: route.distanceM,
      durationS: route.durationS,
      serviceMinutes,
    })
  }, [vehicle, trip, route, stops, rates, fuelPrices])

  return {
    trip,
    stops,
    depot,
    vehicles,
    vehicle,
    route,
    cost,
    isStale,
    calculating,
    error,
    calculate,
    optimize,
    setVehicle,
    savedMeters,
  }
}
