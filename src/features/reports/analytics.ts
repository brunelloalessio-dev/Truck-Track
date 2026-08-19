import { computeCost, emptyCost, sumCosts } from '@/services/costs'
import { sumServiceMinutes } from '@/services/vehicleCosts'
import { consumptionAnomaly, type ConsumptionAnomaly } from '@/services/consumptionAnomaly'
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
    const serviceMinutes = sumServiceMinutes(stops.filter((s) => route.stopIds.includes(s.id)))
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

export interface MonthRange {
  /** Primo mese incluso, `YYYY-MM`. */
  from: string
  /** Ultimo mese incluso, `YYYY-MM`. */
  to: string
}

/**
 * Gli ultimi `months` mesi fino a `todayIso` incluso, come intervallo esplicito.
 *
 * **Pura**: prende «oggi» da chi chiama invece di leggere `new Date()` al proprio interno, così è
 * verificabile senza dover fissare l'orologio di sistema. È il valore predefinito di
 * `useReportData` quando l'utente non ha ancora scelto un intervallo — lo stesso comportamento di
 * prima di [D38](../../docs/work-plan/00-decisioni-tecniche.md), solo reso esplicito.
 */
export function defaultMonthRange(months: number, todayIso: string): MonthRange {
  const [year, month] = todayIso.slice(0, 7).split('-').map(Number)
  const to = `${year}-${String(month).padStart(2, '0')}`
  const start = new Date(year, month - 1 - (months - 1), 1)
  const from = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`
  return { from, to }
}

/** L'ultimo giorno del mese `YYYY-MM`, come `YYYY-MM-DD`. */
export function lastDayOfMonth(ym: string): string {
  const [year, month] = ym.split('-').map(Number)
  const last = new Date(year, month, 0).getDate()
  return `${ym}-${String(last).padStart(2, '0')}`
}

/** Ogni mese `YYYY-MM` da `range.from` a `range.to`, incluso. */
function monthKeysInRange(range: MonthRange): string[] {
  const [fromYear, fromMonth] = range.from.split('-').map(Number)
  const [toYear, toMonth] = range.to.split('-').map(Number)
  const keys: string[] = []
  let year = fromYear
  let month = fromMonth
  while (year < toYear || (year === toYear && month <= toMonth)) {
    keys.push(`${year}-${String(month).padStart(2, '0')}`)
    month += 1
    if (month > 12) {
      month = 1
      year += 1
    }
  }
  return keys
}

export function monthlySeries(summaries: TripSummary[], range: MonthRange): MonthlyPoint[] {
  const buckets = new Map<string, MonthlyPoint>()

  for (const key of monthKeysInRange(range)) {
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
  /** Litri bruciati in totale sui viaggi contati qui: alimenta `consumption`. Zero su un elettrico. */
  fuelLiters: number
  /**
   * Il confronto fra il consumo dichiarato sul mezzo e quello che i viaggi raccontano — la stessa
   * funzione già usata dalla scheda del mezzo, non una seconda copia. Su un elettrico
   * `consumptionAnomaly` risponde `actualKmPerL: null` da sé, perché `fuelLiters` resta a zero: non
   * serve un ramo separato per quel caso.
   */
  consumption: ConsumptionAnomaly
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
  const rows = new Map<string, Omit<VehicleUsage, 'consumption'> & { consumption: null }>()

  for (const vehicle of vehicles) {
    rows.set(vehicle.id, {
      vehicle,
      trips: 0,
      km: 0,
      cost: 0,
      costPerKm: 0,
      hours: 0,
      fuelLiters: 0,
      consumption: null,
    })
  }

  for (const route of routes) {
    const date = dateByTripId.get(route.tripId)
    if (date === undefined) continue
    const row = rows.get(route.vehicleId)
    if (!row) continue
    const serviceMinutes = sumServiceMinutes(stops.filter((s) => route.stopIds.includes(s.id)))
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
    row.fuelLiters += cost.fuelLiters
  }

  return [...rows.values()]
    .map((row) => ({
      ...row,
      costPerKm: row.km > 0 ? row.cost / row.km : 0,
      consumption: consumptionAnomaly(row.vehicle.consumptionKmPerL, row.fuelLiters, row.km),
    }))
    .sort((a, b) => b.km - a.km)
}

export interface VehicleKmSeriesPoint {
  month: string
  [vehicleId: string]: number | string
}

/**
 * Chilometri mensili per mezzo, per il grafico «andamento mensile dei chilometri per mezzo».
 *
 * **Prende `vehicleIds` già decisi da chi chiama**, e non sceglie da sé quali mezzi mostrare: quante
 * serie stanno nel grafico è una politica di interfaccia (il massimo di quattro delle
 * _Regole grafiche_, o il sottoinsieme che l'utente ha scelto nel filtro), non un fatto del dominio.
 */
export function vehicleMonthlySeries(
  summaries: TripSummary[],
  routes: VehicleRoute[],
  vehicleIds: readonly string[],
  range: MonthRange,
): VehicleKmSeriesPoint[] {
  const dateByTripId = new Map(summaries.map((s) => [s.trip.id, s.trip.date]))
  const buckets = new Map<string, Record<string, number>>()

  for (const month of monthKeysInRange(range)) {
    buckets.set(month, Object.fromEntries(vehicleIds.map((id) => [id, 0])))
  }

  for (const route of routes) {
    if (!vehicleIds.includes(route.vehicleId)) continue
    const date = dateByTripId.get(route.tripId)
    if (date === undefined) continue
    const bucket = buckets.get(date.slice(0, 7))
    if (!bucket) continue
    bucket[route.vehicleId] += route.distanceM / 1000
  }

  return [...buckets.entries()].map(([month, values]) => ({
    month,
    ...Object.fromEntries(vehicleIds.map((id) => [id, round(values[id])])),
  }))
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
