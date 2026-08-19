import { computeCost } from './costs'
import { estimatedMatrix, type LngLat } from '@/lib/geo'
import type { CompanySettings, FuelPrice } from '@/entities/pricing'
import type { IsoDate, Vehicle } from '@/entities/types'

/**
 * **L'ordine in cui un mezzo tocca le sue tappe**, e il costo con cui si sceglie fra due mezzi.
 *
 * La ripartizione fra mezzi diversi non sta più qui: è in `assignment.ts`, e il blocco 6 l'ha
 * spostata quando ha smesso di essere codice morto. Sono due lavori diversi — ordinare un giro e
 * dividere un carico — e tenerli insieme avrebbe portato questo file oltre le 350 righe di H3.
 *
 * Costruzione con nearest neighbour più miglioramento 2-opt. Il relocate fra percorsi diversi che
 * [D05](../../docs/work-plan/00-decisioni-tecniche.md) promette c'è, ma sta in `assignment.ts`,
 * dov'è la ripartizione; Clarke-Wright, Or-opt e lo scambio di due tappe fra mezzi diversi sono
 * ancora aperti nello Step 07.
 *
 * Tutto gira su una matrice stimata localmente: nessuna chiamata di rete, nessuna quota consumata
 * durante le prove di ottimizzazione.
 */

function routeLength(order: number[], matrix: number[][], closed: boolean): number {
  let total = 0
  for (let i = 0; i < order.length - 1; i++) total += matrix[order[i]][order[i + 1]]
  if (closed && order.length > 1) total += matrix[order[order.length - 1]][order[0]]
  return total
}

/** Costruzione iniziale: dal punto corrente si va sempre al più vicino non ancora visitato. */
function nearestNeighbour(matrix: number[][], start = 0): number[] {
  const n = matrix.length
  const visited = new Set<number>([start])
  const order = [start]
  let current = start
  while (visited.size < n) {
    let best = -1
    let bestDistance = Infinity
    for (let i = 0; i < n; i++) {
      if (visited.has(i)) continue
      if (matrix[current][i] < bestDistance) {
        bestDistance = matrix[current][i]
        best = i
      }
    }
    if (best < 0) break
    visited.add(best)
    order.push(best)
    current = best
  }
  return order
}

/** Miglioramento locale: inverte i segmenti che si incrociano finché non ci sono più guadagni. */
function twoOpt(order: number[], matrix: number[][], closed: boolean, maxPasses = 60): number[] {
  const best = [...order]
  let improved = true
  let passes = 0

  while (improved && passes < maxPasses) {
    improved = false
    passes++
    for (let i = 1; i < best.length - 1; i++) {
      for (let j = i + 1; j < best.length; j++) {
        const candidate = [
          ...best.slice(0, i),
          ...best.slice(i, j + 1).reverse(),
          ...best.slice(j + 1),
        ]
        if (routeLength(candidate, matrix, closed) + 1e-6 < routeLength(best, matrix, closed)) {
          best.splice(0, best.length, ...candidate)
          improved = true
        }
      }
    }
  }
  return best
}

export interface OrderResult {
  order: number[]
  beforeM: number
  afterM: number
  savedM: number
}

/**
 * Ordina i punti partendo dal deposito (indice 0, che resta fisso in prima posizione).
 * `points[0]` deve essere il deposito.
 */
export function optimizeOrder(points: LngLat[], returnToDepot: boolean): OrderResult {
  if (points.length < 3) {
    const order = points.map((_, index) => index)
    return { order, beforeM: 0, afterM: 0, savedM: 0 }
  }
  const matrix = estimatedMatrix(points)
  const initial = points.map((_, index) => index)
  const beforeM = routeLength(initial, matrix, returnToDepot)
  const constructed = nearestNeighbour(matrix, 0)
  const order = twoOpt(constructed, matrix, returnToDepot)
  const afterM = routeLength(order, matrix, returnToDepot)
  return { order, beforeM, afterM, savedM: Math.max(0, beforeM - afterM) }
}

/**
 * La distanza su cui si misura il costo chilometrico di confronto.
 *
 * **Serve solo al plug-in, ed è il motivo per cui è dichiarata invece che scelta.** Per ogni altra
 * motorizzazione il costo di un chilometro non dipende da quanti se ne fanno, quindi qualunque
 * distanza darebbe lo stesso numero. Un plug-in no: i suoi primi chilometri costano corrente e i
 * successivi carburante, quindi misurato su un chilometro solo sembrerebbe il mezzo più economico
 * della flotta e vincerebbe **ogni** confronto, per un motivo che sulla strada non esiste. Cento
 * chilometri sono un giro plausibile, e su quella distanza il rapporto fra i due tratti è quello
 * che si vede davvero.
 */
const COMPARISON_DISTANCE_M = 100_000

/**
 * Costo indicativo al chilometro di un mezzo, usato per scegliere a chi assegnare una tappa.
 *
 * **Non ha più una formula propria**, ed era il rilievo dello Step 08: fin qui ricalcolava
 * carburante e pedaggi per conto suo, quindi l'ottimizzatore assegnava le tappe a costi diversi da
 * quelli che il rendiconto avrebbe poi mostrato. Ora la formula è una sola, in `computeCost`.
 *
 * **Costo fisso e costo dell'autista restano fuori, e la scelta non è cambiata.** Il fisso è per
 * viaggio e non per chilometro: dividerlo per una distanza inventata farebbe dipendere il
 * confronto fra due mezzi da quella distanza. L'autista si paga a tempo, e qui il tempo non si
 * conosce — `assignStopsToVehicles` lavora sulle tappe prima che esista un percorso. Erano
 * entrambi esclusi anche prima: il criterio con cui si sceglie un mezzo non cambia con questo
 * blocco, cambia solo il fatto che il numero venga da un posto solo.
 */
export function costPerKm(
  vehicle: Vehicle,
  rates: CompanySettings,
  fuelPrices: readonly FuelPrice[],
  date: IsoDate,
): number {
  const cost = computeCost({
    vehicle,
    rates,
    fuelPrices,
    date,
    distanceM: COMPARISON_DISTANCE_M,
    durationS: 0,
  })
  return (cost.fuelCost + cost.kmCost + cost.tollCost) / (COMPARISON_DISTANCE_M / 1000)
}
