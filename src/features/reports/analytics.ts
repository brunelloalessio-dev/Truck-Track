import { computeCost, emptyCost, sumCosts } from '@/services/costs'
import type { CompanySettings, CostBreakdown, FuelPrice } from '@/entities/pricing'
import type { Stop, Trip, Vehicle, VehicleRoute } from '@/entities/types'

/**
 * Le tariffe e i prezzi con cui si valorizza: viaggiano insieme perché insieme descrivono **che
 * cosa paga questa azienda**, e perché passarli come due argomenti in fila lungo quattro funzioni
 * li avrebbe fatti scambiare di posto prima o poi.
 */
export interface PricingContext {
  rates: CompanySettings
  fuelPrices: readonly FuelPrice[]
}

export interface TripSummary {
  trip: Trip
  vehicles: Vehicle[]
  distanceM: number
  durationS: number
  stopCount: number
  cost: CostBreakdown
}

/**
 * Il riepilogo di un viaggio, **valorizzato alla propria data**.
 *
 * `trip.date` è ciò che il blocco 5 aggiunge, ed è tutta la differenza: fino a ieri il carburante
 * di un viaggio di marzo si pagava al prezzo di oggi, quindi le serie mensili qui sotto
 * rivalutavano all'indietro mesi di consuntivo a ogni rincaro alla pompa.
 */
export function summarizeTrip(
  trip: Trip,
  routes: VehicleRoute[],
  vehicles: Vehicle[],
  stops: Stop[],
  pricing: PricingContext,
): TripSummary {
  const tripRoutes = routes.filter((r) => r.tripId === trip.id)
  const byId = new Map(vehicles.map((v) => [v.id, v]))
  const usedVehicles: Vehicle[] = []

  const costs = tripRoutes.map((route) => {
    const vehicle = byId.get(route.vehicleId)
    if (!vehicle) return emptyCost()
    usedVehicles.push(vehicle)
    const serviceMinutes = stops
      .filter((s) => route.stopIds.includes(s.id))
      .reduce((sum, s) => sum + s.serviceMinutes, 0)
    return computeCost({
      vehicle,
      rates: pricing.rates,
      fuelPrices: pricing.fuelPrices,
      date: trip.date,
      distanceM: route.distanceM,
      durationS: route.durationS,
      serviceMinutes,
    })
  })

  const cost = costs.length > 0 ? sumCosts(costs) : emptyCost()

  return {
    trip,
    vehicles: usedVehicles,
    distanceM: cost.distanceM,
    durationS: cost.durationS,
    stopCount: stops.filter((s) => s.tripId === trip.id).length,
    cost,
  }
}

export interface MonthlyPoint {
  month: string
  costo: number
  carburante: number
  pedaggi: number
  autista: number
  altro: number
  km: number
  viaggi: number
}

export function monthlySeries(summaries: TripSummary[], months = 8): MonthlyPoint[] {
  const buckets = new Map<string, MonthlyPoint>()
  const now = new Date()

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    buckets.set(key, {
      month: key,
      costo: 0,
      carburante: 0,
      pedaggi: 0,
      autista: 0,
      altro: 0,
      km: 0,
      viaggi: 0,
    })
  }

  for (const summary of summaries) {
    const key = summary.trip.date.slice(0, 7)
    const bucket = buckets.get(key)
    if (!bucket) continue
    bucket.costo += summary.cost.total
    bucket.carburante += summary.cost.fuelCost
    bucket.pedaggi += summary.cost.tollCost
    bucket.autista += summary.cost.driverCost
    bucket.altro += summary.cost.kmCost + summary.cost.fixedCost
    bucket.km += summary.distanceM / 1000
    bucket.viaggi += 1
  }

  return [...buckets.values()].map((bucket) => ({
    ...bucket,
    costo: round(bucket.costo),
    carburante: round(bucket.carburante),
    pedaggi: round(bucket.pedaggi),
    autista: round(bucket.autista),
    altro: round(bucket.altro),
    km: round(bucket.km),
  }))
}

export interface VehicleUsage {
  vehicle: Vehicle
  trips: number
  km: number
  cost: number
  costPerKm: number
  hours: number
}

export function vehicleUsage(
  summaries: TripSummary[],
  routes: VehicleRoute[],
  vehicles: Vehicle[],
  stops: Stop[],
  pricing: PricingContext,
): VehicleUsage[] {
  // La data serve a valorizzare, e la porta il viaggio: un percorso non ne ha una propria, e
  // `computedAt` direbbe quando è stato calcolato l'itinerario, non quando si è viaggiato.
  const dateByTripId = new Map(summaries.map((s) => [s.trip.id, s.trip.date]))
  const rows = new Map<string, VehicleUsage>()

  for (const vehicle of vehicles) {
    rows.set(vehicle.id, { vehicle, trips: 0, km: 0, cost: 0, costPerKm: 0, hours: 0 })
  }

  for (const route of routes) {
    const date = dateByTripId.get(route.tripId)
    if (date === undefined) continue
    const row = rows.get(route.vehicleId)
    if (!row) continue
    const serviceMinutes = stops
      .filter((s) => route.stopIds.includes(s.id))
      .reduce((sum, s) => sum + s.serviceMinutes, 0)
    const cost = computeCost({
      vehicle: row.vehicle,
      rates: pricing.rates,
      fuelPrices: pricing.fuelPrices,
      date,
      distanceM: route.distanceM,
      durationS: route.durationS,
      serviceMinutes,
    })
    row.trips += 1
    row.km += route.distanceM / 1000
    row.cost += cost.total
    row.hours += route.durationS / 3600
  }

  return [...rows.values()]
    .map((row) => ({ ...row, costPerKm: row.km > 0 ? row.cost / row.km : 0 }))
    .sort((a, b) => b.km - a.km)
}

export interface StopFrequency {
  label: string
  address: string
  visite: number
  costo: number
}

export function topStops(summaries: TripSummary[], stops: Stop[], limit = 8): StopFrequency[] {
  const tripCost = new Map(summaries.map((s) => [s.trip.id, s.cost.total]))
  const tripStopCount = new Map<string, number>()
  for (const stop of stops) {
    tripStopCount.set(stop.tripId, (tripStopCount.get(stop.tripId) ?? 0) + 1)
  }

  const rows = new Map<string, StopFrequency>()
  for (const stop of stops) {
    if (!tripCost.has(stop.tripId)) continue
    const current = rows.get(stop.label) ?? {
      label: stop.label,
      address: stop.address,
      visite: 0,
      costo: 0,
    }
    current.visite += 1
    // Il costo del viaggio è ripartito equamente tra le sue tappe.
    const share = (tripCost.get(stop.tripId) ?? 0) / (tripStopCount.get(stop.tripId) || 1)
    current.costo += share
    rows.set(stop.label, current)
  }

  return [...rows.values()]
    .map((row) => ({ ...row, costo: round(row.costo) }))
    .sort((a, b) => b.visite - a.visite)
    .slice(0, limit)
}

export interface WeekdayPoint {
  giorno: string
  viaggi: number
  km: number
}

const WEEKDAYS = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab']

export function weekdayDistribution(summaries: TripSummary[]): WeekdayPoint[] {
  const rows = WEEKDAYS.map((giorno) => ({ giorno, viaggi: 0, km: 0 }))
  for (const summary of summaries) {
    const index = new Date(summary.trip.date).getDay()
    rows[index].viaggi += 1
    rows[index].km += summary.distanceM / 1000
  }
  // La settimana lavorativa parte dal lunedì.
  const ordered = [...rows.slice(1), rows[0]]
  return ordered.map((row) => ({ ...row, km: round(row.km) }))
}

function round(value: number): number {
  return Math.round(value * 100) / 100
}
