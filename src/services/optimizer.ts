import type { Stop, Vehicle, Settings } from '@/entities/types'
import type { LngLat } from '@/lib/geo'
import { estimatedMatrix } from './routing'

/**
 * Ottimizzazione dei percorsi.
 *
 * Versione di base: ordinamento con nearest neighbour più miglioramento 2-opt, e
 * assegnazione greedy delle tappe ai mezzi con vincoli di capacità e tipologia.
 * La versione completa (Clarke-Wright, Or-opt, scambi tra percorsi, finestre orarie)
 * è pianificata nello Step 07 del work plan.
 *
 * Tutto gira su una matrice stimata localmente: nessuna chiamata di rete, nessuna
 * quota consumata durante le prove di ottimizzazione.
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

/** Costo indicativo al chilometro di un mezzo, usato per scegliere a chi assegnare una tappa. */
export function costPerKm(vehicle: Vehicle, settings: Settings): number {
  const consumption = vehicle.consumptionKmPerL > 0 ? vehicle.consumptionKmPerL : 1
  const fuel = (settings.fuelPrices[vehicle.fuelType] ?? 0) / consumption
  const toll = settings.avoidTolls ? 0 : settings.tollPerKm
  return fuel + vehicle.costPerKmExtra + toll
}

export interface AssignmentResult {
  assignments: Record<string, string[]>
  unassigned: { stopId: string; reason: string }[]
}

/**
 * Ripartizione delle tappe tra i mezzi disponibili.
 *
 * Vincoli rigidi rispettati: capacità in kg, capacità in m³, tipologia di mezzo
 * eventualmente richiesta dalla singola tappa. A parità di fattibilità vince il mezzo
 * con il costo al chilometro più basso, perché l'obiettivo è il costo in euro e non
 * il chilometraggio.
 *
 * **La capacità si verifica sulla somma delle tappe, e non è un'approssimazione da correggere.**
 * Il committente ha deciso il 19 agosto 2026 che una tappa è sempre una consegna e mai un ritiro
 * ([D24](../../docs/work-plan/00-decisioni-tecniche.md)): il giro classico carica tutto alla sede,
 * scarica lungo la strada e rientra. Se il carico non fa che diminuire, il picco è alla partenza
 * ed è **esattamente la somma delle consegne** — cioè ciò che le due righe qui sotto controllano.
 * Il limite dichiarato è che «generalmente» non è «mai»: il giorno in cui comparisse un ritiro il
 * vincolo cambierebbe natura, e diventerebbe il massimo lungo la sequenza invece della somma
 * finale. Quel giorno sarebbe un cambiamento deciso, non la correzione di un difetto.
 *
 * **I bancali non sono qui, ed è voluto.** `Stop.demandPallets` e `Vehicle.capacityPallets`
 * esistono dal blocco 3, ma il vincolo che li confronta è dello Step 07: si applica solo quando
 * entrambi i lati hanno il dato, e quando ce l'ha solo la tappa la decisione del committente è
 * **assegnare e segnalare** — il che richiede un terzo canale in `AssignmentResult`, che oggi non
 * c'è. Aggiungere qui una riga senza quel canale trasformerebbe la segnalazione in un silenzio.
 */
export function assignStopsToVehicles(
  stops: Stop[],
  vehicles: Vehicle[],
  settings: Settings,
): AssignmentResult {
  const assignments: Record<string, string[]> = {}
  const unassigned: { stopId: string; reason: string }[] = []
  const loadKg: Record<string, number> = {}
  const loadM3: Record<string, number> = {}

  for (const vehicle of vehicles) {
    assignments[vehicle.id] = []
    loadKg[vehicle.id] = 0
    loadM3[vehicle.id] = 0
  }

  // Le tappe più pesanti si collocano per prime: lasciarle per ultime le rende non assegnabili.
  const ordered = [...stops].sort((a, b) => b.demandKg - a.demandKg)

  for (const stop of ordered) {
    const eligible = vehicles.filter((vehicle) => {
      if (stop.requiredTypeId && vehicle.typeId !== stop.requiredTypeId) return false
      // Somma cumulativa, e va bene così: vedi la nota su D24 nella documentazione qui sopra.
      if (loadKg[vehicle.id] + stop.demandKg > vehicle.capacityKg) return false
      if (loadM3[vehicle.id] + stop.demandM3 > vehicle.capacityM3) return false
      return true
    })

    if (eligible.length === 0) {
      const typeBlocked =
        stop.requiredTypeId && !vehicles.some((v) => v.typeId === stop.requiredTypeId)
      unassigned.push({
        stopId: stop.id,
        reason: typeBlocked
          ? 'Nessun mezzo della tipologia richiesta'
          : 'Capacità insufficiente su tutti i mezzi disponibili',
      })
      continue
    }

    // A parità di costo si preferisce il mezzo meno carico, per bilanciare i giri.
    eligible.sort((a, b) => {
      const delta = costPerKm(a, settings) - costPerKm(b, settings)
      if (Math.abs(delta) > 0.001) return delta
      return loadKg[a.id] / a.capacityKg - loadKg[b.id] / b.capacityKg
    })

    const chosen = eligible[0]
    assignments[chosen.id].push(stop.id)
    loadKg[chosen.id] += stop.demandKg
    loadM3[chosen.id] += stop.demandM3
  }

  return { assignments, unassigned }
}
