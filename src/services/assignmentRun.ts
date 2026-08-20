import { computeCost } from './costs'
import { sumServiceMinutes } from './vehicleCosts'
import { estimatedDurationS } from './travelEstimate'
import { vehicleType } from '@/entities/vehicleTypes'
import { DETOUR_FACTOR, haversine, pathLengthM, type LngLat } from '@/lib/geo'
import type { CompanySettings, CostBreakdown, FuelPrice } from '@/entities/pricing'
import type { IsoDate, Stop, Vehicle } from '@/entities/types'

/**
 * **Il giro di un mezzo mentre lo si costruisce: che forma ha, e quanto costa.**
 *
 * Sta in un file suo perché lo leggono in due — la costruzione della ripartizione e il
 * miglioramento fra i giri — e perché insieme all'algoritmo avrebbe portato `assignment.ts` oltre
 * le 350 righe di H3. Qui non si decide niente: si misura soltanto, e le misure che contano sono
 * due — i metri di un percorso e gli euro che quel percorso costa a quel mezzo.
 */

/** Ciò che serve a valorizzare un giro: le tariffe, i prezzi, la data e il punto di partenza. */
/**
 * **`RunContext` non porta le voci attive, e vale sempre il caso aziendale.**
 *
 * Non è una dimenticanza del blocco 9: la ripartizione fra più mezzi è un'operazione **aziendale**,
 * e un viaggio di un garage personale non può raggiungerla — `TripPlannerHeader` lo esclude per
 * costruzione, non per convenzione. Se un domani un garage potesse ripartire un viaggio fra due
 * mezzi, questo contesto è il punto in cui `activeItems` deve entrare, e `breakdownOfRun` quello in
 * cui va passato a `computeCost`: senza, il garage si vedrebbe attribuire un costo fisso e un costo
 * autista che non paga, e il numero che l'utente accetta sarebbe sbagliato in eccesso.
 */
export interface RunContext {
  /** Le tariffe operative **dell'azienda del viaggio**. */
  rates: CompanySettings
  fuelPrices: readonly FuelPrice[]
  /** La data del viaggio: è a quella che si paga il carburante — [D33]. */
  date: IsoDate
  depot: LngLat
  returnToDepot: boolean
}

/** Lo stato di un mezzo mentre le tappe gli si accumulano addosso. */
export interface Run {
  vehicle: Vehicle
  stops: Stop[]
  loadKg: number
  loadM3: number
  loadPallets: number
  /** Il giro come è adesso: servono a misurare quanto costerebbe una tappa in più. */
  distanceM: number
  serviceMinutes: number
  /** Il costo in euro del giro attuale. Zero quando il mezzo non è ancora partito. */
  cost: number
}

/** Distanza in metri fra due punti, con la stessa maggiorazione del ripiego in linea d'aria. */
function span(a: LngLat, b: LngLat): number {
  return haversine(a, b) * DETOUR_FACTOR
}

const pointOf = (stop: Stop): LngLat => [stop.lng, stop.lat]

/** Il posto migliore dove infilare una tappa in un giro, e quanti metri costa metterla lì. */
export interface Insertion {
  deltaM: number
  /** Posizione nell'elenco delle tappe del mezzo, non nel percorso: il deposito non è una tappa. */
  index: number
}

/**
 * Dove conviene infilare questa tappa nel giro di questo mezzo.
 *
 * **La posizione serve quanto la distanza**, ed è il motivo per cui questa funzione ne restituisce
 * due: la tappa si inserisce lì dove è stata misurata, così i metri accumulati sul mezzo
 * corrispondono davvero al percorso che il suo elenco descrive. Accodarla e basta li farebbe
 * divergere, e il miglioramento fra i giri — che confronta il costo di un mezzo con e senza una
 * tappa — comincerebbe a leggere due numeri incoerenti.
 */
export function bestInsertion(run: Run, stop: Stop, ctx: RunContext): Insertion {
  const point = pointOf(stop)
  const path: LngLat[] = [ctx.depot, ...run.stops.map(pointOf)]
  if (ctx.returnToDepot) path.push(ctx.depot)

  // Il giro aperto si può allungare in coda, e nessuna coppia di punti lo descrive: va considerato
  // a parte, o l'ultima posizione non verrebbe mai valutata.
  let best: Insertion = ctx.returnToDepot
    ? { deltaM: Infinity, index: run.stops.length }
    : { deltaM: span(path[path.length - 1], point), index: run.stops.length }
  for (let i = 1; i < path.length; i++) {
    const deltaM = span(path[i - 1], point) + span(point, path[i]) - span(path[i - 1], path[i])
    if (deltaM < best.deltaM) best = { deltaM, index: i - 1 }
  }
  return best
}

/** La lunghezza del giro che questo elenco di tappe descrive, sede compresa. */
export function runDistance(stops: Stop[], ctx: RunContext): number {
  if (stops.length === 0) return 0
  const path: LngLat[] = [ctx.depot, ...stops.map(pointOf)]
  if (ctx.returnToDepot) path.push(ctx.depot)
  return pathLengthM(path)
}

/** Quanto ci mette questo mezzo a percorrere questa distanza, alla velocità di ripiego del profilo. */
export function runDurationS(vehicle: Vehicle, distanceM: number): number {
  return estimatedDurationS(distanceM, vehicleType(vehicle.typeId).routingProfile)
}

/**
 * Il conto di un giro di questa lunghezza su questo mezzo, soste comprese, **voce per voce**.
 *
 * È l'unica formula: la usano la scelta del mezzo, che ne guarda il totale, e il piano mostrato a
 * schermo, che ne mostra le voci. Averne due significherebbe vedere un numero mentre si sceglie e
 * un altro dopo aver scelto — che è esattamente il difetto che il blocco 5 ha tolto ai costi.
 */
export function breakdownOfRun(
  vehicle: Vehicle,
  distanceM: number,
  serviceMinutes: number,
  ctx: RunContext,
): CostBreakdown {
  return computeCost({
    vehicle,
    rates: ctx.rates,
    fuelPrices: ctx.fuelPrices,
    date: ctx.date,
    distanceM,
    durationS: runDurationS(vehicle, distanceM),
    serviceMinutes,
  })
}

/** Il solo totale, per chi deve confrontare due giri e non mostrarli. */
export function costOfRun(
  vehicle: Vehicle,
  distanceM: number,
  serviceMinutes: number,
  ctx: RunContext,
): number {
  return breakdownOfRun(vehicle, distanceM, serviceMinutes, ctx).total
}

/**
 * **Quanti euro in più costa dare questa tappa a questo mezzo.**
 *
 * È la funzione obiettivo, ed è il costo **intero** — non il €/km. La differenza è stata misurata
 * nel browser, non dedotta: con il €/km la ripartizione di sei tappe su tre mezzi costava
 * **1.691 € contro i 989 €** dell'assegnazione manuale a un mezzo solo, e sembrava comunque
 * ragionevole a guardarla. Il motivo è che il €/km, per costruzione
 * ([D33](../../docs/work-plan/00-decisioni-tecniche.md)), **lascia fuori il costo fisso e il costo
 * dell'autista** — cioè esattamente le due voci che si pagano una volta per mezzo impiegato. Con
 * quelle fuori, aprire un giro nuovo sembrava gratis.
 *
 * Qui invece la differenza fra il costo del giro con la tappa e il costo del giro senza contiene
 * tutto: il carburante dei metri aggiunti, l'usura, il pedaggio, le ore di guida e di sosta
 * dell'autista, e — quando il mezzo era fermo — **il costo fisso della partenza**. Un mezzo in più
 * si apre solo quando conviene davvero.
 *
 * Il €/km resta quello che è sempre stato: un numero indicativo con cui **mostrare** quanto costa
 * un mezzo, ed è così che la schermata lo usa.
 */
export function marginalCost(run: Run, stop: Stop, ctx: RunContext, insertion?: Insertion): number {
  const distanceM = run.distanceM + (insertion ?? bestInsertion(run, stop, ctx)).deltaM
  const serviceMinutes = run.serviceMinutes + stop.serviceMinutes
  return costOfRun(run.vehicle, distanceM, serviceMinutes, ctx) - run.cost
}

/** Quanto costerebbe questo mezzo con **queste** tappe, nell'ordine dato. Zero se resta fermo. */
export function costOfStops(vehicle: Vehicle, stops: Stop[], ctx: RunContext): number {
  if (stops.length === 0) return 0
  const serviceMinutes = sumServiceMinutes(stops)
  return costOfRun(vehicle, runDistance(stops, ctx), serviceMinutes, ctx)
}

/** Rimette in riga i numeri di un mezzo dopo che il suo elenco di tappe è cambiato. */
export function refreshRun(run: Run, ctx: RunContext): void {
  run.loadKg = run.stops.reduce((sum, stop) => sum + stop.demandKg, 0)
  run.loadM3 = run.stops.reduce((sum, stop) => sum + stop.demandM3, 0)
  run.loadPallets = run.stops.reduce((sum, stop) => sum + (stop.demandPallets ?? 0), 0)
  run.serviceMinutes = sumServiceMinutes(run.stops)
  run.distanceM = runDistance(run.stops, ctx)
  run.cost = costOfStops(run.vehicle, run.stops, ctx)
}

/** Un mezzo che non è ancora partito. */
export function emptyRun(vehicle: Vehicle): Run {
  return {
    vehicle,
    stops: [],
    loadKg: 0,
    loadM3: 0,
    loadPallets: 0,
    distanceM: 0,
    serviceMinutes: 0,
    cost: 0,
  }
}

/**
 * Mette una tappa nel giro di un mezzo, **dove è stata misurata**.
 *
 * Non in coda: è ciò che tiene i metri accumulati uguali al percorso che l'elenco descrive, e senza
 * quella corrispondenza il miglioramento fra i giri — che confronta il costo di un mezzo con e
 * senza una tappa — leggerebbe due numeri incoerenti.
 */
export function placeInRun(run: Run, stop: Stop, ctx: RunContext, insertion?: Insertion): void {
  const where = insertion ?? bestInsertion(run, stop, ctx)
  run.stops.splice(where.index, 0, stop)
  refreshRun(run, ctx)
}
