import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { assignStopsToVehicles, evaluatePlan, type AssignmentContext } from '@/services/assignment'
import { checkAssignment, groupStopsByVehicle, loadsRespected } from '@/services/assignmentCheck'
import { costPerKm } from '@/services/optimizer'
import { assignmentRepo } from '@/db/repositories'
import type { PlanTotals } from './AssignmentComparison'
import type { VehiclePlan } from '@/services/assignment'
import type { UnverifiedAssignment } from '@/services/assignmentConstraints'
import type { AssignmentCheck } from '@/services/assignmentCheck'
import type { CompanySettings, FuelPrice } from '@/entities/pricing'
import type { Depot, Stop, Trip, Vehicle } from '@/entities/types'

/**
 * La bozza di una ripartizione: **esiste solo finché la finestra è aperta**, e nessuno la vede
 * finché non viene applicata.
 *
 * È il modo in cui «il risultato si vede prima di essere accettato» diventa vero: l'archivio non si
 * tocca fino al pulsante finale, quindi provare una ripartizione, scartarla e riprovarne un'altra
 * non lascia traccia e non invalida nessun percorso già calcolato.
 *
 * **Il calcolo e lo spostamento a mano sono due gesti diversi, e non fanno la stessa cosa.**
 * «Calcola» rifà la proposta da capo, rispettando le tappe bloccate. Spostare una tappa cambia solo
 * quella e **non rimescola le altre**: se lo facesse, chi ne sposta una si vedrebbe cambiare metà
 * schermata sotto le mani. Quello che si ricalcola subito sono i numeri — carichi, chilometri, euro
 * — che è ciò che serve per capire se lo spostamento conviene.
 */
export interface AssignmentDraftInput {
  open: boolean
  trip: Trip
  stops: Stop[]
  /** I mezzi selezionabili: quelli dell'azienda, più quelli che il viaggio ha già. */
  vehicles: Vehicle[]
  depot: Depot | undefined
  rates: CompanySettings
  fuelPrices: FuelPrice[]
}

export interface AssignmentDraft {
  /** Falso quando l'azienda non ha nessuna sede: senza un punto di partenza non si stima niente. */
  hasDepot: boolean
  includedIds: string[]
  includedVehicles: Vehicle[]
  toggleVehicle: (vehicleId: string) => void
  costPerKmOf: (vehicle: Vehicle) => number
  plans: VehiclePlan[]
  check: AssignmentCheck
  stopsOf: (vehicleId: string) => Stop[]
  unassigned: { stop: Stop; reason?: string }[]
  unverified: UnverifiedAssignment[]
  lockedIds: Set<string>
  before: PlanTotals
  after: PlanTotals
  /** Vero appena la bozza si discosta da ciò che è in archivio: prima non c'è niente da applicare. */
  changed: boolean
  computed: boolean
  compute: () => void
  move: (stopId: string, vehicleId: string) => void
  apply: () => Promise<void>
}

const NONE = ''

function totalsOf(list: VehiclePlan[], unassignedCount: number, feasible: boolean): PlanTotals {
  return {
    cost: list.reduce((sum, plan) => sum + plan.cost.total, 0),
    distanceM: list.reduce((sum, plan) => sum + plan.distanceM, 0),
    durationS: list.reduce((sum, plan) => sum + plan.durationS, 0),
    vehicles: list.filter((plan) => plan.stopIds.length > 0).length,
    unassigned: unassignedCount,
    feasible,
  }
}

export function useAssignmentDraft(input: AssignmentDraftInput): AssignmentDraft {
  const { open, trip, stops, vehicles, depot, rates, fuelPrices } = input

  const [includedIds, setIncludedIds] = useState<string[]>(trip.vehicleIds)
  const [placement, setPlacement] = useState<Record<string, string>>({})
  const [order, setOrder] = useState<string[]>([])
  const [locked, setLocked] = useState<Set<string>>(new Set())
  const [reasons, setReasons] = useState<Record<string, string>>({})
  const [computed, setComputed] = useState(false)

  /**
   * **Senza sede non si calcola e non si mostra niente**, e disabilitare i pulsanti non bastava:
   * `plans`, `before` e `after` sono valori derivati, quindi giravano comunque — su un deposito a
   * `[0, 0]`, che è il mare al largo del Golfo di Guinea. Aprendo la finestra si leggevano euro e
   * chilometri enormi ma dall'aria vera, **prima ancora di premere «Calcola»**. Un numero inventato
   * che sembra misurato è il modo in cui questa applicazione non deve sbagliare.
   */
  const hasDepot = depot !== undefined

  const byId = useMemo(() => new Map(stops.map((stop) => [stop.id, stop])), [stops])

  /** La ripartizione com'è **in archivio**: è il punto di partenza della bozza e il «prima». */
  const current = useMemo(() => {
    const groups = groupStopsByVehicle(stops, trip)
    const map: Record<string, string> = {}
    for (const [vehicleId, group] of groups.byVehicle) {
      for (const stop of group) map[stop.id] = vehicleId
    }
    // Le orfane — su un mezzo che il viaggio non ha più — partono da «nessun mezzo»: è già la loro
    // situazione di fatto, e mostrarle sotto un mezzo assente sarebbe la stessa bugia dell'archivio.
    for (const stop of [...groups.unassigned, ...groups.orphans]) map[stop.id] = NONE
    return map
  }, [stops, trip])

  /*
   * **La bozza si prepara una volta per apertura, e non ogni volta che gli elenchi cambiano.**
   *
   * La finestra resta montata anche da chiusa, quindi riaprendola si ritroverebbe la proposta
   * scartata la volta prima — che nel frattempo può riferirsi a tappe che non esistono più. Ma
   * rifarla a ogni cambio di `stops` sarebbe peggio: `useLiveQuery` restituisce oggetti nuovi a
   * ogni notifica di Dexie, e la proposta su cui l'utente sta lavorando ripartirebbe da capo. È la
   * stessa trappola per cui `StopList` tiene la tappa e non il suo identificativo.
   */
  const initialized = useRef(false)
  useEffect(() => {
    if (!open) {
      initialized.current = false
      return
    }
    if (initialized.current) return
    initialized.current = true
    setIncludedIds(trip.vehicleIds)
    setPlacement(current)
    setOrder(stops.map((stop) => stop.id))
    setLocked(new Set())
    setReasons({})
    setComputed(false)
  }, [open, trip.vehicleIds, current, stops])

  const includedVehicles = useMemo(
    () => vehicles.filter((vehicle) => includedIds.includes(vehicle.id)),
    [vehicles, includedIds],
  )

  const ctx = useMemo<AssignmentContext>(
    () => ({
      vehicles: includedVehicles,
      rates,
      fuelPrices,
      date: trip.date,
      // Senza sede non si stima nessun giro, e il ripiego a [0, 0] sarebbe l'oceano al largo
      // dell'Africa: la schermata non lascia calcolare, e `hasDepot` è ciò che glielo dice.
      depot: depot ? [depot.lng, depot.lat] : [0, 0],
      returnToDepot: trip.returnToDepot,
    }),
    [includedVehicles, rates, fuelPrices, trip.date, trip.returnToDepot, depot],
  )

  const perKm = useMemo(
    () => new Map(vehicles.map((v) => [v.id, costPerKm(v, rates, fuelPrices, trip.date)])),
    [vehicles, rates, fuelPrices, trip.date],
  )

  const stopsOf = useCallback(
    (vehicleId: string) =>
      order
        .filter((id) => placement[id] === vehicleId)
        .map((id) => byId.get(id))
        .filter((stop): stop is Stop => stop !== undefined),
    [order, placement, byId],
  )

  const plans = useMemo(
    () =>
      hasDepot
        ? includedVehicles.map((vehicle) => evaluatePlan(vehicle, stopsOf(vehicle.id), ctx))
        : [],
    [hasDepot, includedVehicles, stopsOf, ctx],
  )

  /*
   * La riverifica gira sulla **bozza**, non sull'archivio: le tappe si presentano con il mezzo che
   * la bozza propone. Il sottinteso del mezzo unico va spento — qui «nessun mezzo» è una scelta che
   * l'utente ha appena fatto, e interpretarla come «l'unico mezzo incluso» rimetterebbe sul camion
   * la tappa che ha appena tolto.
   */
  const check = useMemo(
    () =>
      checkAssignment(
        stops.map((stop) => ({ ...stop, assignedVehicleId: placement[stop.id] || undefined })),
        { vehicleIds: includedIds },
        includedVehicles,
        { implicitSingleVehicle: false },
      ),
    [stops, placement, includedIds, includedVehicles],
  )

  const unassigned = useMemo(
    () =>
      order
        .map((id) => byId.get(id))
        .filter((stop): stop is Stop => stop !== undefined && !placement[stop.id])
        .map((stop) => ({ stop, reason: reasons[stop.id] })),
    [order, byId, placement, reasons],
  )

  /**
   * Il «prima» si valorizza con la stessa funzione del «dopo» e sui mezzi che il viaggio ha adesso.
   * Non si legge dal percorso salvato, ed è deliberato: quello viene da un itinerario reale, e
   * confrontarlo con una stima direbbe quanto sono diversi i due metodi di misura invece di quanto
   * sono diverse le due ripartizioni.
   */
  const before = useMemo(() => {
    if (!hasDepot) return totalsOf([], 0, true)
    const groups = groupStopsByVehicle(stops, trip)
    const onTrip = trip.vehicleIds
      .map((id) => vehicles.find((vehicle) => vehicle.id === id))
      .filter((vehicle): vehicle is Vehicle => vehicle !== undefined)
    const list = onTrip.map((vehicle) =>
      evaluatePlan(vehicle, groups.byVehicle.get(vehicle.id) ?? [], ctx),
    )
    const feasible = loadsRespected(checkAssignment(stops, trip, onTrip).loads)
    return totalsOf(list, groups.unassigned.length + groups.orphans.length, feasible)
  }, [hasDepot, stops, trip, vehicles, ctx])

  const after = useMemo(
    () =>
      hasDepot
        ? totalsOf(plans, unassigned.length, loadsRespected(check.loads))
        : totalsOf([], 0, true),
    [hasDepot, plans, unassigned.length, check.loads],
  )

  const compute = useCallback(() => {
    const pinned: Record<string, string> = {}
    for (const stopId of locked) {
      const vehicleId = placement[stopId]
      if (vehicleId) pinned[stopId] = vehicleId
    }

    /*
     * **Una tappa tolta a mano resta fuori, e non basta non nominarla.** `pinned` sa dire «questa
     * tappa su quel mezzo» e non sa dire «questa tappa su nessuno»: passandola comunque al calcolo,
     * l'algoritmo la riassegnerebbe al primo mezzo che la regge — cioè farebbe esattamente la cosa
     * che il lucchetto promette di non fare. Si tiene quindi fuori dall'ingresso e si rimette in
     * fondo all'elenco dopo, con il motivo che ha: gliel'ha tolta l'utente.
     */
    const held = new Set(stops.filter((s) => locked.has(s.id) && !placement[s.id]).map((s) => s.id))
    const result = assignStopsToVehicles({
      ...ctx,
      stops: stops.filter((stop) => !held.has(stop.id)),
      pinned,
    })

    const next: Record<string, string> = {}
    const nextOrder: string[] = []
    for (const plan of result.plans) {
      for (const stopId of plan.stopIds) {
        next[stopId] = plan.vehicleId
        nextOrder.push(stopId)
      }
    }
    for (const item of result.unassigned) {
      next[item.stopId] = NONE
      nextOrder.push(item.stopId)
    }
    for (const stopId of held) {
      next[stopId] = NONE
      nextOrder.push(stopId)
    }

    setPlacement(next)
    setOrder(nextOrder)
    setReasons(Object.fromEntries(result.unassigned.map((item) => [item.stopId, item.reason])))
    setComputed(true)
  }, [ctx, stops, locked, placement])

  const move = useCallback((stopId: string, vehicleId: string) => {
    setPlacement((previous) => ({ ...previous, [stopId]: vehicleId }))
    // La tappa spostata va in coda al giro che la riceve: è l'unica posizione che non richiede di
    // indovinare dove l'utente la voleva. Il prossimo calcolo la rimette in fila con le altre.
    setOrder((previous) => [...previous.filter((id) => id !== stopId), stopId])
    setLocked((previous) => new Set(previous).add(stopId))
    setReasons((previous) => {
      const next = { ...previous }
      delete next[stopId]
      return next
    })
  }, [])

  const toggleVehicle = useCallback((vehicleId: string) => {
    setIncludedIds((previous) =>
      previous.includes(vehicleId)
        ? previous.filter((id) => id !== vehicleId)
        : [...previous, vehicleId],
    )
    // Le tappe del mezzo escluso restano senza mezzo invece di sparire: è la stessa scelta delle
    // non assegnabili — ciò che non si può fare si vede, non si nasconde.
    setPlacement((previous) => {
      const orphaned = Object.keys(previous).filter((id) => previous[id] === vehicleId)
      // **E perdono il lucchetto**: quelle tappe non le ha spostate l'utente, le ha lasciate senza
      // mezzo l'esclusione. Tenerle bloccate mostrerebbe un lucchetto che nessuno ha chiuso, e le
      // terrebbe fuori dal calcolo successivo — che è il contrario di ciò che serve.
      if (orphaned.length > 0) {
        setLocked((locks) => {
          const next = new Set(locks)
          for (const id of orphaned) next.delete(id)
          return next
        })
      }
      return Object.fromEntries(
        Object.entries(previous).map(([id, value]) => [id, value === vehicleId ? NONE : value]),
      )
    })
  }, [])

  const changed = useMemo(
    () =>
      computed ||
      stops.some((stop) => (placement[stop.id] ?? NONE) !== (current[stop.id] ?? NONE)) ||
      includedIds.length !== trip.vehicleIds.length,
    [computed, stops, placement, current, includedIds, trip.vehicleIds],
  )

  const apply = useCallback(async () => {
    await assignmentRepo.apply({
      tripId: trip.id,
      byVehicle: includedIds.map((vehicleId) => ({
        vehicleId,
        stopIds: stopsOf(vehicleId).map((stop) => stop.id),
      })),
      unassignedStopIds: unassigned.map((item) => item.stop.id),
    })
  }, [trip.id, includedIds, stopsOf, unassigned])

  return {
    hasDepot,
    includedIds,
    includedVehicles,
    toggleVehicle,
    costPerKmOf: (vehicle: Vehicle) => perKm.get(vehicle.id) ?? 0,
    plans,
    check,
    stopsOf,
    unassigned,
    unverified: check.unverified,
    lockedIds: locked,
    before,
    after,
    changed,
    computed,
    compute,
    move,
    apply,
  }
}
