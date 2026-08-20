import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  useActiveCostItems,
  useCompany,
  useCompanySettings,
  useDepots,
  useFuelPrices,
  useOrsApiKey,
  useRoutes,
  useStops,
  useTrip,
  useVehicles,
} from '@/app/data'
import { assignmentRepo, routeRepo, stopRepo } from '@/db/repositories'
import { apiKeyForRequests } from '@/services/apiKey'
import { calculateRoute } from '@/services/routing'
import { computeCost, emptyCost, sumCosts } from '@/services/costs'
import { sumServiceMinutes } from '@/services/vehicleCosts'
import { optimizeOrder } from '@/services/optimizer'
import { checkAssignment, groupStopsByVehicle } from '@/services/assignmentCheck'
import type { AssignmentCheck } from '@/services/assignmentCheck'
import type { LngLat } from '@/lib/geo'
import type { ActiveCostItems, CompanySettings, CostBreakdown, FuelPrice } from '@/entities/pricing'
import type { Stop, Vehicle, VehicleRoute } from '@/entities/types'

/**
 * Che cosa fa **un** mezzo dentro questo viaggio: le sue tappe, il suo itinerario, il suo costo.
 *
 * Prima del blocco 6 il pianificatore ne conosceva uno solo — `trip.vehicleIds[0]` — mentre il
 * modello ne ammetteva già un elenco. Il costo per singolo mezzo che lo Step 08 aveva lasciato
 * aperto nasce esattamente qui: non è un totale diviso, è il conto del giro che quel mezzo fa.
 */
export interface TripVehicle {
  vehicle: Vehicle
  stops: Stop[]
  route: VehicleRoute | undefined
  cost: CostBreakdown
  /** Il percorso salvato non descrive più le tappe di questo mezzo. */
  isStale: boolean
}

export interface TripPlannerState {
  trip: ReturnType<typeof useTrip>
  stops: Stop[]
  depot: ReturnType<typeof useDepots>[number] | undefined
  vehicles: Vehicle[]
  /** Un elemento per mezzo del viaggio, nell'ordine di `trip.vehicleIds`. */
  parts: TripVehicle[]
  /** Le tappe che nessun mezzo porta, e quelle rimaste su un mezzo uscito dal viaggio. */
  unassignedStops: Stop[]
  orphanStops: Stop[]
  /** La riverifica dell'assegnazione contro le tappe di adesso — vedi `assignmentCheck.ts`. */
  check: AssignmentCheck
  cost: CostBreakdown
  /** Le tariffe e i prezzi dell'azienda **del viaggio**: chi ne ha bisogno non li rilegge. */
  rates: CompanySettings
  fuelPrices: FuelPrice[]
  /** Le voci che il titolare del viaggio paga: su un garage, né fisso né autista. */
  activeItems: ActiveCostItems
  /**
   * Il viaggio è di un garage personale.
   *
   * Decide **che cosa la schermata chiede**, non che cosa il viaggio è: niente carico, niente
   * finestre orarie, niente autista, niente ripartizione — e al loro posto il confronto fra i
   * mezzi. Il modello sotto resta identico, ed è la ragione per cui lo storico personale si separa
   * da quello aziendale senza un filtro nuovo: ci pensa già `companyId`.
   */
  personal: boolean
  isStale: boolean
  calculating: boolean
  error: string | null
  calculate: () => Promise<void>
  optimize: () => Promise<void>
  setVehicle: (vehicleId: string) => Promise<void>
  savedMeters: number | null
}

/** Due elenchi di identificativi sono la stessa cosa solo se coincidono anche nell'ordine. */
function sameOrder(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index])
}

/** Orchestrazione della pianificazione: tappe, itinerari, costi — uno per mezzo. */
export function useTripPlanner(tripId?: string): TripPlannerState {
  const trip = useTrip(tripId)
  const stops = useStops(tripId)
  /*
   * **Archiviata compresa**, per lo stesso motivo del mezzo qui sotto: la sede non si sceglie qui —
   * la sceglie `TripFormDialog`, che infatti filtra — qui si legge quella che il viaggio ha già.
   * Senza, un viaggio la cui sede è stata archiviata nel frattempo perderebbe `depot` nel `.find`
   * qui sotto e ricadrebbe su `depots[0]`: **la sede sbagliata**, mostrata come fosse quella giusta,
   * invece di restare senza — il caso che [D32] tratta come lo stesso rischio dei mezzi.
   */
  const depots = useDepots(trip?.companyId, { includeArchived: true })
  /*
   * **Archiviati compresi**, e per la stessa regola dei report: qui il mezzo non si sceglie — lo
   * sceglie `TripFormDialog`, che infatti filtra — qui si legge quello che il viaggio ha già.
   * Senza, aprendo un viaggio dell'anno scorso il cui mezzo è stato venduto, il mezzo sarebbe
   * `undefined` e con lui sparirebbero percorso, distanza, durata e costo. [D26]
   */
  const vehicles = useVehicles(trip?.companyId, { includeArchived: true })
  const routes = useRoutes(tripId)
  // Le tariffe sono dell'azienda del viaggio, non dell'azienda attiva: si arriva qui da un
  // collegamento, e le due cose possono non coincidere.
  const rates = useCompanySettings(trip?.companyId)
  const fuelPrices = useFuelPrices(trip?.companyId)
  const activeItems = useActiveCostItems(trip?.companyId)
  /*
   * **La specie del titolare del viaggio**, non di quello attivo: vale la stessa nota delle tariffe
   * qui sopra. Da lei dipende che cosa la schermata chiede e che cosa nasconde — carico, finestre
   * orarie, autista, ripartizione — e non che cosa il viaggio *è*: un viaggio personale resta un
   * `Trip` con le stesse tabelle e gli stessi hook, ed è il motivo per cui lo storico si separa da
   * solo senza un filtro nuovo.
   */
  const company = useCompany(trip?.companyId)
  const personal = company?.kind === 'personal'
  const orsApiKey = apiKeyForRequests(useOrsApiKey())

  const [calculating, setCalculating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedMeters, setSavedMeters] = useState<number | null>(null)

  const depot = depots.find((item) => item.id === trip?.depotId) ?? depots[0]
  const vehicleIds = useMemo(() => trip?.vehicleIds ?? [], [trip?.vehicleIds])

  const groups = useMemo(() => groupStopsByVehicle(stops, { vehicleIds }), [stops, vehicleIds])

  const parts = useMemo<TripVehicle[]>(() => {
    return vehicleIds
      .map((id) => vehicles.find((vehicle) => vehicle.id === id))
      .filter((vehicle): vehicle is Vehicle => vehicle !== undefined)
      .map((vehicle) => {
        const own = groups.byVehicle.get(vehicle.id) ?? []
        const route = routes.find((item) => item.vehicleId === vehicle.id)
        const ids = own.map((stop) => stop.id)
        const isStale = route ? !sameOrder(route.stopIds, ids) : own.length > 0
        const serviceMinutes = sumServiceMinutes(own)
        return {
          vehicle,
          stops: own,
          route,
          isStale,
          cost:
            route && trip
              ? computeCost({
                  vehicle,
                  rates,
                  fuelPrices,
                  activeItems,
                  // Un viaggio ancora da fare ha comunque la sua data, e si valorizza a quella: se è
                  // nel futuro `priceAt` restituisce il prezzo più recente conosciuto, che è la
                  // miglior previsione disponibile e non un'invenzione.
                  date: trip.date,
                  distanceM: route.distanceM,
                  durationS: route.durationS,
                  serviceMinutes,
                })
              : emptyCost(),
        }
      })
  }, [vehicleIds, vehicles, groups, routes, trip, rates, fuelPrices, activeItems])

  const check = useMemo(
    () =>
      checkAssignment(
        stops,
        { vehicleIds },
        parts.map((part) => part.vehicle),
      ),
    [stops, vehicleIds, parts],
  )

  const cost = useMemo(() => sumCosts(parts.map((part) => part.cost)), [parts])
  const isStale = parts.some((part) => part.isStale)

  /** I punti che un mezzo tocca: la sede, le sue tappe, e la sede di nuovo se si rientra. */
  const pathOf = useCallback(
    (own: Stop[]): LngLat[] => {
      if (!depot) return []
      const points: LngLat[] = [[depot.lng, depot.lat]]
      for (const stop of own) points.push([stop.lng, stop.lat])
      if (trip?.returnToDepot) points.push([depot.lng, depot.lat])
      return points
    },
    [depot, trip?.returnToDepot],
  )

  const calculate = useCallback(async () => {
    if (!trip || !depot) return
    setCalculating(true)
    setError(null)
    try {
      for (const part of parts) {
        if (part.stops.length === 0) {
          // Un mezzo che ha perso l'ultima tappa non deve tenersi il percorso di prima: senza
          // questa riga resterebbe «da ricalcolare» per sempre, e il ricalcolo automatico
          // ripartirebbe ogni mezzo secondo senza mai concludere.
          if (part.route) await routeRepo.removeByVehicle(trip.id, part.vehicle.id)
          continue
        }
        const coordinates = pathOf(part.stops)
        if (coordinates.length < 2) continue
        const result = await calculateRoute(
          coordinates,
          part.vehicle,
          { avoidTolls: rates.avoidTolls },
          orsApiKey,
        )
        await routeRepo.save({
          tripId: trip.id,
          vehicleId: part.vehicle.id,
          stopIds: part.stops.map((stop) => stop.id),
          geometry: result.geometry,
          distanceM: result.distanceM,
          durationS: result.durationS,
          // Le tratte le calcola già `calculateRoute`, in **entrambi** i rami — reale e di ripiego —
          // e fino al blocco 4 `routeRepo.save` non aveva dove metterle: ogni percorso le perdeva, e
          // riottenerle costa una chiamata di rete a quota limitata.
          legs: result.legs,
          provider: result.provider,
          // Stesso pattern di `legs`: il produttore c'è da questo blocco, il campo resta assente sui
          // percorsi calcolati prima e su quelli reali di oggi (D32).
          fallbackReason: result.fallbackReason,
        })
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Calcolo non riuscito')
    } finally {
      setCalculating(false)
    }
  }, [trip, depot, parts, pathOf, rates.avoidTolls, orsApiKey])

  // Senza chiave API il calcolo è locale e gratuito: si può aggiornare da solo.
  // Con la chiave configurata ogni ricalcolo consuma quota, quindi resta manuale.
  useEffect(() => {
    if (orsApiKey) return
    if (!isStale || calculating) return
    const timer = setTimeout(() => void calculate(), 500)
    return () => clearTimeout(timer)
  }, [isStale, calculating, calculate, orsApiKey])

  /**
   * Riordina le tappe **dentro il giro di ciascun mezzo**.
   *
   * `seq` resta un ordine totale sul viaggio: i gruppi si susseguono nell'ordine dei mezzi e dentro
   * ciascuno vale l'ordine calcolato. Le tappe senza mezzo vanno in fondo, e vengono comunque
   * passate a `reorder` — ometterle lascerebbe loro il vecchio `seq`, cioè due tappe con lo stesso
   * numero d'ordine.
   */
  const optimize = useCallback(async () => {
    if (!depot || !trip || stops.length < 2) return
    const orderedIds: string[] = []
    let saved = 0

    for (const part of parts) {
      if (part.stops.length < 2) {
        orderedIds.push(...part.stops.map((stop) => stop.id))
        continue
      }
      const result = optimizeOrder(pathOf(part.stops), Boolean(trip.returnToDepot))
      saved += result.savedM
      // L'indice 0 è il deposito di partenza, e con `returnToDepot` l'ultimo indice è lo stesso
      // deposito di rientro: né l'uno né l'altro sono una tappa da rimappare.
      orderedIds.push(
        ...result.order
          .filter((index) => index > 0 && index <= part.stops.length)
          .map((index) => part.stops[index - 1].id),
      )
    }
    orderedIds.push(...groups.unassigned.map((stop) => stop.id))
    orderedIds.push(...groups.orphans.map((stop) => stop.id))

    await stopRepo.reorder(trip.id, orderedIds)
    setSavedMeters(saved)
  }, [depot, trip, stops.length, parts, groups, pathOf])

  /**
   * Il menu dell'intestazione: **tutto il viaggio a un mezzo solo**, o a nessuno.
   *
   * Passa dal repository e non da due scritture in fila, perché tocca anche le tappe: dopo una
   * ripartizione ciascuna porta scritto il proprio mezzo, e cambiare quello del viaggio senza
   * cancellarlo le lascerebbe tutte assegnate a un mezzo che il viaggio non ha più.
   */
  const setVehicle = useCallback(
    async (vehicleId: string) => {
      if (!trip) return
      await assignmentRepo.assignWholeTrip(trip.id, vehicleId || undefined)
    },
    [trip],
  )

  return {
    trip,
    stops,
    depot,
    vehicles,
    parts,
    unassignedStops: groups.unassigned,
    orphanStops: groups.orphans,
    check,
    cost,
    rates,
    fuelPrices,
    activeItems,
    personal,
    isStale,
    calculating,
    error,
    calculate,
    optimize,
    setVehicle,
    savedMeters,
  }
}
