import { computeCost } from './costs'
import { consumptionAnomaly, type ConsumptionAnomaly } from './consumptionAnomaly'
import { sumServiceMinutes } from './vehicleCosts'
import type { CompanySettings, FuelPrice } from '@/entities/pricing'
import type { ID, Stop, Trip, Vehicle, VehicleRoute } from '@/entities/types'

/**
 * Quattro funzioni pure per lo Step 09 — "Suggerimenti di ottimizzazione". Nessuna parla con React
 * o Dexie: ricevono le liste già lette dagli hook e restituiscono poche righe, mai un elenco lungo
 * — è la nota esplicita dello step: «un cruscotto che segnala venti opportunità generiche viene
 * ignorato dopo due giorni».
 */

/** Quante volte massimo una categoria di suggerimento riporta un risultato. */
const MAX_SUGGESTIONS_PER_CATEGORY = 5

// ----------------------------------------------- a) Tappe ripetute nella stessa settimana

/**
 * La settimana ISO 8601 di una data, come `"2026-W34"`.
 *
 * Algoritmo standard: si sposta la data al giovedì della propria settimana (il giovedì decide
 * sempre a quale anno ISO la settimana appartiene, anche a cavallo di dicembre/gennaio) e si conta
 * quanti giovedì la separano dal primo giovedì dell'anno. Calcolato in UTC per essere indipendente
 * dal fuso del browser che lo esegue: la data del viaggio è già un giorno di calendario, non un
 * istante da cui dedurne uno diverso a seconda di dove gira il codice.
 */
export function isoWeekOf(dateIso: string): string {
  const day = dateIso.slice(0, 10)
  const date = new Date(`${day}T00:00:00Z`)
  const isoDayNum = (date.getUTCDay() + 6) % 7 // lunedì = 0 ... domenica = 6
  date.setUTCDate(date.getUTCDate() - isoDayNum + 3) // giovedì della stessa settimana ISO

  const firstThursday = new Date(Date.UTC(date.getUTCFullYear(), 0, 4))
  const firstThursdayDayNum = (firstThursday.getUTCDay() + 6) % 7
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstThursdayDayNum + 3)

  const weekNumber =
    1 + Math.round((date.getTime() - firstThursday.getTime()) / (7 * 24 * 3600 * 1000))
  return `${date.getUTCFullYear()}-W${String(weekNumber).padStart(2, '0')}`
}

export interface RepeatedStopSuggestion {
  label: string
  /** Settimana ISO 8601, es. `"2026-W34"` — vedi `isoWeekOf`. */
  isoWeek: string
  /** Viaggi distinti che hanno toccato questa tappa nella stessa settimana. */
  tripIds: ID[]
  visits: number
}

/**
 * Tappe (stesso `label`) visitate più volte nella stessa settimana ISO, in viaggi diversi.
 *
 * Raggruppa per (label, settimana) e tiene solo i gruppi con almeno due viaggi **distinti** — la
 * stessa tappa toccata due volte nello stesso viaggio non è una ripetizione da segnalare, è un
 * giro con due soste. Ordinato per numero di visite decrescente, limitato ai primi cinque.
 */
export function repeatedStopsInSameWeek(stops: Stop[], trips: Trip[]): RepeatedStopSuggestion[] {
  const tripById = new Map(trips.map((trip) => [trip.id, trip]))
  const groups = new Map<string, { label: string; isoWeek: string; tripIds: Set<ID> }>()

  for (const stop of stops) {
    const trip = tripById.get(stop.tripId)
    if (!trip) continue

    const isoWeek = isoWeekOf(trip.date)
    const key = JSON.stringify([stop.label, isoWeek])
    let group = groups.get(key)
    if (!group) {
      group = { label: stop.label, isoWeek, tripIds: new Set() }
      groups.set(key, group)
    }
    group.tripIds.add(trip.id)
  }

  return Array.from(groups.values())
    .filter((group) => group.tripIds.size >= 2)
    .map((group) => ({
      label: group.label,
      isoWeek: group.isoWeek,
      tripIds: Array.from(group.tripIds),
      visits: group.tripIds.size,
    }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, MAX_SUGGESTIONS_PER_CATEGORY)
}

// ----------------------------------------------- b) Mezzi con basso fattore di riempimento

export interface LowFillVehicleSuggestion {
  vehicleId: string
  vehicleName: string
  /** Frazione 0..1, media sui soli percorsi dove capacità e bancali richiesti sono entrambi noti. */
  avgFillRatio: number
  /** Quanti percorsi sono entrati nella media — il denominatore che rende il numero verificabile. */
  routesConsidered: number
}

/**
 * Somma dei bancali richiesti sulle tappe di un percorso, `null` se il dato non è utilizzabile.
 *
 * `null` e non `0` quando manca anche una sola tappa: sommare solo le tappe che hanno il campo
 * tratterebbe in silenzio quelle senza `demandPallets` come «zero bancali», che è la stessa bugia
 * che [D24](../../docs/work-plan/00-decisioni-tecniche.md) vieta di raccontare. Un percorso senza
 * tappe non ha nulla da riempire e non entra nel conto.
 */
function routePalletsDemand(route: VehicleRoute, stopById: Map<ID, Stop>): number | null {
  if (route.stopIds.length === 0) return null

  let total = 0
  for (const stopId of route.stopIds) {
    const stop = stopById.get(stopId)
    if (!stop || stop.demandPallets === undefined) return null
    total += stop.demandPallets
  }
  return total
}

/**
 * Mezzi il cui fattore di riempimento medio sta sotto `thresholdPercent`.
 *
 * Il vincolo bancali/capacità si applica solo dove **entrambi** i lati hanno il dato — D24. Un
 * mezzo senza `capacityPallets`, o senza un solo percorso con tappe interamente valorizzate, resta
 * fuori dal risultato: non è un mezzo pieno, è un mezzo di cui non si sa nulla, e le due cose non
 * si possono confondere in un rendiconto. Ordinato dal riempimento più basso.
 */
export function lowFillFactorVehicles(
  vehicles: Vehicle[],
  routes: VehicleRoute[],
  stops: Stop[],
  thresholdPercent = 50,
): LowFillVehicleSuggestion[] {
  const stopById = new Map(stops.map((stop) => [stop.id, stop]))
  const result: LowFillVehicleSuggestion[] = []

  for (const vehicle of vehicles) {
    if (vehicle.capacityPallets === undefined || vehicle.capacityPallets <= 0) continue

    const ratios: number[] = []
    for (const route of routes) {
      if (route.vehicleId !== vehicle.id) continue
      const demand = routePalletsDemand(route, stopById)
      if (demand === null) continue
      ratios.push(demand / vehicle.capacityPallets)
    }
    if (ratios.length === 0) continue

    const avgFillRatio = ratios.reduce((sum, ratio) => sum + ratio, 0) / ratios.length
    if (avgFillRatio * 100 >= thresholdPercent) continue

    result.push({
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      avgFillRatio,
      routesConsidered: ratios.length,
    })
  }

  return result
    .sort((a, b) => a.avgFillRatio - b.avgFillRatio)
    .slice(0, MAX_SUGGESTIONS_PER_CATEGORY)
}

// ----------------------------------------------- c) Percorsi ripetuti

export interface RepeatedRouteSuggestion {
  /** Firma stabile del gruppo — identifica la sequenza, non un percorso preciso. */
  signature: string
  /** Le tappe nell'ordine del percorso, come si mostrano. */
  labels: string[]
  tripIds: ID[]
  occurrences: number
}

/**
 * `VehicleRoute` di viaggi diversi con la stessa identica sequenza ordinata di `Stop.label`.
 *
 * `route.stopIds` è già l'ordine del percorso — non serve riordinare su `seq`. Un percorso con
 * meno di due tappe non ha una «sequenza» da ripetere e resta fuori a monte; un percorso che cita
 * una tappa non più risolvibile (dato incoerente) non entra nel raggruppamento invece di produrre
 * una firma parziale che potrebbe combaciare per un motivo sbagliato. `trips` filtra i percorsi
 * orfani di un viaggio che non esiste più nella lista letta.
 */
export function repeatedRoutes(
  trips: Trip[],
  routes: VehicleRoute[],
  stops: Stop[],
): RepeatedRouteSuggestion[] {
  const tripById = new Map(trips.map((trip) => [trip.id, trip]))
  const stopById = new Map(stops.map((stop) => [stop.id, stop]))
  const groups = new Map<string, { labels: string[]; tripIds: Set<ID> }>()

  for (const route of routes) {
    if (route.stopIds.length < 2) continue
    if (!tripById.has(route.tripId)) continue

    const labels: string[] = []
    let allResolved = true
    for (const stopId of route.stopIds) {
      const stop = stopById.get(stopId)
      if (!stop) {
        allResolved = false
        break
      }
      labels.push(stop.label)
    }
    if (!allResolved) continue

    const signature = JSON.stringify(labels)
    let group = groups.get(signature)
    if (!group) {
      group = { labels, tripIds: new Set() }
      groups.set(signature, group)
    }
    group.tripIds.add(route.tripId)
  }

  return Array.from(groups.entries())
    .filter(([, group]) => group.tripIds.size >= 2)
    .map(([signature, group]) => ({
      signature,
      labels: group.labels,
      tripIds: Array.from(group.tripIds),
      occurrences: group.tripIds.size,
    }))
    .sort((a, b) => b.occurrences - a.occurrences)
    .slice(0, MAX_SUGGESTIONS_PER_CATEGORY)
}

// ----------------------------------------------- d) Anomalie di consumo di flotta

export interface FleetConsumptionAnomaly {
  vehicleId: string
  vehicleName: string
  anomaly: ConsumptionAnomaly
}

/**
 * Mezzi non elettrici il cui consumo reale si scosta oltre soglia da quello dichiarato.
 *
 * **Deviazione dichiarata rispetto alla firma richiesta**: qui c'è un parametro `stops` che il
 * prompt del blocco non elencava. Senza le tappe di ogni percorso non si possono calcolare i
 * minuti di sosta che `computeCost` somma alle ore di guida — è lo stesso `serviceMinutes` che
 * `useVehicleStats.ts` calcola con `sumServiceMinutes`, e il prompt chiede esplicitamente di
 * seguirne il pattern. Ometterlo avrebbe significato o non compilare, o pagare le ore di sosta
 * come se fossero sempre zero: un numero plausibile e falso, esattamente ciò che questo file
 * evita altrove. Il parametro è stato aggiunto, non improvvisato: la lettura resta quella già
 * descritta, `computeCost` per ogni percorso del mezzo, sommando litri e chilometri, poi
 * `consumptionAnomaly` sul totale. Ordinato per scarto assoluto decrescente.
 *
 * **Un limite del modello, non di questa funzione, va conosciuto prima di leggere un risultato.**
 * Su un mezzo `combustion` (e su un `hybrid`, che in `costs.ts` segue lo stesso ramo) i litri che
 * `computeCost` calcola sono `distanza / vehicle.consumptionKmPerL` — cioè il consumo dichiarato
 * stesso, riletto all'indietro. Il "reale" ricostruito qui coincide quindi **sempre** col
 * dichiarato per quei mezzi, e uno scostamento può emergere solo su un `plugin_hybrid`, dove la
 * quota elettrica gratuita rompe la proporzionalità diretta. Non è un bug: manca un'entità di
 * rifornimento vero (litri comprati, non litri calcolati) che questo blocco non introduce — è la
 * stessa nota già scritta nei rilievi del 18 agosto in `09-report-grafici.md`.
 */
export function fleetConsumptionAnomalies(
  vehicles: Vehicle[],
  routes: VehicleRoute[],
  trips: Trip[],
  stops: Stop[],
  rates: CompanySettings,
  fuelPrices: FuelPrice[],
): FleetConsumptionAnomaly[] {
  const tripById = new Map(trips.map((trip) => [trip.id, trip]))
  const result: FleetConsumptionAnomaly[] = []

  for (const vehicle of vehicles) {
    if (vehicle.powertrain === 'electric') continue

    let totalFuelLiters = 0
    let totalKm = 0

    for (const route of routes) {
      if (route.vehicleId !== vehicle.id) continue
      const trip = tripById.get(route.tripId)
      if (!trip) continue

      const routeStops = stops.filter((stop) => route.stopIds.includes(stop.id))
      const serviceMinutes = sumServiceMinutes(routeStops)
      const cost = computeCost({
        vehicle,
        rates,
        fuelPrices,
        date: trip.date,
        distanceM: route.distanceM,
        durationS: route.durationS,
        serviceMinutes,
      })

      totalFuelLiters += cost.fuelLiters
      totalKm += route.distanceM / 1000
    }

    const anomaly = consumptionAnomaly(vehicle.consumptionKmPerL, totalFuelLiters, totalKm)
    if (!anomaly.anomalous) continue

    result.push({ vehicleId: vehicle.id, vehicleName: vehicle.name, anomaly })
  }

  return result
    .sort((a, b) => Math.abs(b.anomaly.deltaPercent ?? 0) - Math.abs(a.anomaly.deltaPercent ?? 0))
    .slice(0, MAX_SUGGESTIONS_PER_CATEGORY)
}

/**
 * **I mezzi per cui `fleetConsumptionAnomalies` non può dire niente.**
 *
 * Il confronto è fra il consumo **dichiarato** e quello **ricavato dai viaggi**, ma i litri dei viaggi li
 * calcola `computeCost` partendo dal consumo del mezzo: su un mezzo **senza consumo reale** il consumo
 * usato è lo stesso dichiarato, e lo scarto è zero per costruzione. L'elenco dei mezzi fuori soglia
 * resta vuoto, e un elenco vuoto si legge «va tutto bene» — mentre per questi mezzi vuol dire «niente
 * da confrontare». Questa funzione li nomina, perché il pannello lo dica. Gli elettrici restano fuori
 * come nel confronto: non hanno un consumo in km/l.
 */
export function vehiclesWithoutMeasuredConsumption(vehicles: Vehicle[]): Vehicle[] {
  return vehicles.filter(
    (vehicle) =>
      vehicle.powertrain !== 'electric' && typeof vehicle.actualConsumptionKmPerL !== 'number',
  )
}
