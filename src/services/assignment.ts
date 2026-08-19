import { emptyCost } from './costs'
import { blockerFor, unassignedReason, unverifiedFor } from './assignmentConstraints'
import {
  bestInsertion,
  breakdownOfRun,
  costOfStops,
  emptyRun,
  marginalCost,
  placeInRun,
  refreshRun,
  runDistance,
  runDurationS,
  type Insertion,
  type Run,
  type RunContext,
} from './assignmentRun'
import { optimizeOrder } from './optimizer'
import { sumServiceMinutes } from './vehicleCosts'
import type { LngLat } from '@/lib/geo'
import type { UnassignedStop, UnverifiedAssignment } from './assignmentConstraints'
import type { CostBreakdown } from '@/entities/pricing'
import type { ID, Stop, Vehicle } from '@/entities/types'

/**
 * **La ripartizione delle tappe fra i mezzi.**
 *
 * Stava in `optimizer.ts` e non aveva un solo chiamante dal primo giorno del progetto: il blocco 6
 * è il momento in cui entra in servizio, e con il chiamante arrivano le tre cose che le mancavano —
 * il vincolo dei bancali, il canale con cui segnalarlo, e una funzione obiettivo **in euro veri**.
 *
 * Il file è suo perché ordinare un giro e dividere un carico sono due lavori diversi, e perché
 * insieme avrebbero portato `optimizer.ts` oltre le 350 righe di H3.
 */

/** Che cosa fa un mezzo, se la ripartizione proposta viene accettata. */
export interface VehiclePlan {
  vehicleId: ID
  /** Le sue tappe, **già nell'ordine in cui le tocca**. */
  stopIds: ID[]
  loadKg: number
  loadM3: number
  /** Bancali dichiarati dalle sue tappe. Zero se nessuna li conta. */
  loadPallets: number
  /** Stimati sulla linea d'aria maggiorata: nessuna chiamata di rete, nessuna quota consumata. */
  distanceM: number
  durationS: number
  cost: CostBreakdown
}

/**
 * Il risultato, in **tre canali**.
 *
 * Erano due — le assegnazioni e le tappe non assegnabili — e il terzo è ciò che D24 pretende. Le
 * assegnazioni non sono più un `Record<mezzo, tappe[]>` ma un elenco di piani: il carico, i
 * chilometri e il costo di ciascun mezzo servono tutti alla schermata, e ricalcolarli fuori da qui
 * significherebbe rifare in un componente i conti che questa funzione ha già fatto per scegliere.
 */
export interface AssignmentResult {
  plans: VehiclePlan[]
  unassigned: UnassignedStop[]
  unverified: UnverifiedAssignment[]
}

/** Ciò che serve a valorizzare un piano: la flotta, più tutto ciò che serve a valorizzare un giro. */
export interface AssignmentContext extends RunContext {
  vehicles: Vehicle[]
}

export interface AssignmentInput extends AssignmentContext {
  stops: Stop[]
  /**
   * Le assegnazioni decise dall'utente, che l'algoritmo **deve rispettare**: tappa → mezzo.
   *
   * Si collocano per prime e non si spostano, e il loro carico conta per tutte le altre. Vivono
   * nella bozza della schermata e non in archivio: un blocco è un'istruzione data a questo calcolo,
   * non una proprietà della tappa — scriverlo in archivio vincolerebbe in silenzio ogni
   * ripartizione futura, e l'assegnazione accettata è già il documento di ciò che si è deciso.
   */
  pinned?: Record<ID, ID>
}

/**
 * Il piano di un mezzo, valorizzato **nell'ordine in cui le tappe gli sono state date**.
 *
 * Non riordina, ed è deliberato: serve tanto alla proposta — dove l'ordine l'ha già scelto
 * `optimizeOrder` — quanto alla ripartizione attuale, che va misurata com'è. Se riordinasse anche
 * quella, il confronto prima/dopo attribuirebbe alla ripartizione un risparmio che viene invece dal
 * riordino, cioè da un'altra funzionalità.
 */
const pointOf = (stop: Stop): LngLat => [stop.lng, stop.lat]

export function evaluatePlan(vehicle: Vehicle, stops: Stop[], ctx: AssignmentContext): VehiclePlan {
  const empty = {
    vehicleId: vehicle.id,
    stopIds: stops.map((stop) => stop.id),
    loadKg: stops.reduce((sum, stop) => sum + stop.demandKg, 0),
    loadM3: stops.reduce((sum, stop) => sum + stop.demandM3, 0),
    loadPallets: stops.reduce((sum, stop) => sum + (stop.demandPallets ?? 0), 0),
  }

  /*
   * **Un mezzo senza tappe non costa, nemmeno il fisso.** `computeCost` somma sempre
   * `fixedCostPerTrip`, perché è nato per valorizzare un viaggio che c'è: chiamarlo su zero
   * chilometri farebbe pagare la partenza a un mezzo che resta in cortile, e il confronto
   * prima/dopo peggiorerebbe di quel tanto ogni volta che la ripartizione ne lascia uno fermo.
   */
  if (stops.length === 0) {
    return { ...empty, distanceM: 0, durationS: 0, cost: emptyCost() }
  }

  // Distanza, durata e costo passano dalle stesse funzioni che la ripartizione usa per scegliere:
  // il numero che si vede a schermo e quello su cui si è deciso devono essere lo stesso.
  const distanceM = runDistance(stops, ctx)
  const serviceMinutes = sumServiceMinutes(stops)

  return {
    ...empty,
    distanceM,
    durationS: runDurationS(vehicle, distanceM),
    cost: breakdownOfRun(vehicle, distanceM, serviceMinutes, ctx),
  }
}

/**
 * **Miglioramento fra i giri: una tappa cambia mezzo se il totale scende.**
 *
 * È la casella «relocate fra mezzi diversi» dello Step 07, e serve per un motivo misurato:
 * l'euristica di costruzione è **miope**, perché la prima tappa apre il mezzo con il costo
 * marginale più basso e tutte le altre ereditano quella scelta. Su un viaggio dimostrativo di sei
 * tappe la ripartizione costruita costava **2.199 €**, e la stessa flotta con le stesse tappe ne
 * costava **1.749** appena una tappa veniva spostata a mano — cioè il 20% se ne andava in una
 * decisione presa alla prima riga.
 *
 * Il confronto è fra costi interi: quanto risparmia il mezzo che la cede e quanto spende quello che
 * la prende. Le tappe bloccate non si toccano, i vincoli si ricontrollano su chi la riceve, e le
 * passate sono poche e limitate — a ogni passata senza miglioramenti si esce, perché insistere su
 * un ottimo locale costa tempo e non trova niente.
 */
function improveBetweenRuns(
  runs: Map<ID, Run>,
  pinned: Record<ID, ID>,
  ctx: AssignmentContext,
  maxPasses = 4,
): void {
  for (let pass = 0; pass < maxPasses; pass++) {
    let improved = false

    for (const from of runs.values()) {
      // Si scorre l'elenco direttamente, e la copia difensiva che stava qui non serviva: quando una
      // tappa se ne va, `from.stops` viene **riassegnato** a un elenco nuovo e non tagliato sul
      // posto, quindi l'iteratore continua a camminare sull'elenco di partenza. Chi un giorno
      // sostituisse quella riassegnazione con uno `splice` deve rimettere la copia, o si salterebbe
      // una tappa a ogni spostamento riuscito.
      for (const stop of from.stops) {
        if (pinned[stop.id]) continue
        const without = from.stops.filter((item) => item.id !== stop.id)
        const saving = from.cost - costOfStops(from.vehicle, without, ctx)

        for (const to of runs.values()) {
          if (to === from) continue
          if (blockerFor(stop, to.vehicle, to) !== null) continue
          const where = bestInsertion(to, stop, ctx)
          // Un centesimo di soglia: senza, due stime che si equivalgono si rincorrerebbero da un
          // mezzo all'altro a ogni passata senza che il totale scenda di niente.
          if (marginalCost(to, stop, ctx, where) >= saving - 0.01) continue

          from.stops = without
          refreshRun(from, ctx)
          placeInRun(to, stop, ctx, where)
          improved = true
          break
        }
      }
    }

    if (!improved) return
  }
}

/** Rimette in fila le tappe di un mezzo partendo dal deposito, con nearest neighbour più 2-opt. */
function ordered(stops: Stop[], ctx: AssignmentContext): Stop[] {
  if (stops.length < 2) return stops
  const points: LngLat[] = [ctx.depot, ...stops.map(pointOf)]
  const result = optimizeOrder(points, ctx.returnToDepot)
  // L'indice 0 è il deposito e resta in testa: si scarta e si rimappano le tappe.
  return result.order.filter((index) => index > 0).map((index) => stops[index - 1])
}

/**
 * Ripartizione delle tappe fra i mezzi disponibili.
 *
 * Vincoli rigidi rispettati: capacità in kg, capacità in m³, bancali quando entrambi i lati li
 * dichiarano, tipologia di mezzo eventualmente richiesta dalla tappa. Vince il mezzo su cui la
 * tappa costa meno **in euro**, e a parità quello meno carico, perché due giri sbilanciati sono
 * peggio di due pieni a metà.
 *
 * **Non ancora vincoli, e va detto dove si legge il risultato:** le finestre orarie e la durata del
 * turno sono vincoli morbidi con penalità, e questa versione non li considera. Sono le due caselle
 * dello Step 07 che restano aperte, non un'omissione.
 */
export function assignStopsToVehicles(input: AssignmentInput): AssignmentResult {
  const { stops, vehicles, pinned = {} } = input
  const unassigned: UnassignedStop[] = []

  const runs = new Map<ID, Run>(vehicles.map((vehicle) => [vehicle.id, emptyRun(vehicle)]))

  /*
   * **I blocchi vanno per primi, e il loro carico conta.** Se andassero dopo, l'algoritmo
   * riempirebbe i mezzi con le tappe libere e il blocco arriverebbe su un mezzo pieno: rispettarlo
   * comunque — che è ciò che «l'algoritmo deve rispettare» significa — sfonderebbe una capacità
   * senza che nessuna scelta sia stata sbagliata.
   *
   * Un blocco **non ricontrolla la capacità**: è una decisione dell'utente e vince sul calcolo. Il
   * mezzo che ne esce sovraccarico lo dice la riverifica di `assignmentCheck.ts`, che è l'unico
   * posto in cui i carichi si confrontano con le capacità dopo il fatto — averne due direbbe la
   * stessa cosa in due modi.
   */
  const free: Stop[] = []
  for (const stop of stops) {
    const run = runs.get(pinned[stop.id] ?? '')
    if (run) placeInRun(run, stop, input)
    else free.push(stop)
  }

  // Le tappe più pesanti si collocano per prime: lasciarle per ultime le rende non assegnabili.
  free.sort((a, b) => b.demandKg - a.demandKg)

  for (const stop of free) {
    let chosen: Run | null = null
    let chosenWhere: Insertion | null = null
    let bestCost = Infinity

    for (const run of runs.values()) {
      if (blockerFor(stop, run.vehicle, run) !== null) continue
      const where = bestInsertion(run, stop, input)
      const cost = marginalCost(run, stop, input, where)
      const fill = run.loadKg / Math.max(run.vehicle.capacityKg, 1)
      const bestFill = chosen ? chosen.loadKg / Math.max(chosen.vehicle.capacityKg, 1) : Infinity
      // A parità di costo — due mezzi identici, o due giri che passano di lì comunque — si preferisce
      // il meno carico: il pareggio è frequente proprio nel caso peggiore, la flotta omogenea.
      if (cost < bestCost - 0.001 || (Math.abs(cost - bestCost) <= 0.001 && fill < bestFill)) {
        chosen = run
        chosenWhere = where
        bestCost = Math.min(cost, bestCost)
      }
    }

    if (!chosen) {
      unassigned.push({ stopId: stop.id, reason: unassignedReason(stop, vehicles) })
      continue
    }
    placeInRun(chosen, stop, input, chosenWhere ?? undefined)
  }

  improveBetweenRuns(runs, pinned, input)

  const plans = vehicles.map((vehicle) => {
    const run = runs.get(vehicle.id)
    return evaluatePlan(vehicle, run ? ordered(run.stops, input) : [], input)
  })

  /*
   * **Le segnalazioni si raccolgono alla fine, sull'assegnazione definitiva.** Emetterle mentre le
   * tappe si collocano voleva dire tenersi quella di un mezzo che la tappa ha poi lasciato: dopo il
   * miglioramento fra i giri una tappa può essere passata due volte di mano, e il terzo canale
   * finirebbe per raccontare una storia invece di uno stato.
   */
  const unverified: UnverifiedAssignment[] = []
  for (const run of runs.values()) {
    for (const stop of run.stops) {
      const warning = unverifiedFor(stop, run.vehicle)
      if (warning) unverified.push(warning)
    }
  }

  return { plans, unassigned, unverified }
}
