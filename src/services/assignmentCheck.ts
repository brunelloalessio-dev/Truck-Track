import { unverifiedFor } from './assignmentConstraints'
import { vehicleType } from '@/entities/vehicleTypes'
import type { UnverifiedAssignment } from './assignmentConstraints'
import type { ID, Stop, Trip, Vehicle } from '@/entities/types'

/**
 * **Che cosa succede a una ripartizione già fatta quando le tappe cambiano.**
 *
 * La risposta non è un contrassegno «da rifare», ed è la differenza con `isStale` del percorso. Un
 * percorso è un oggetto calcolato che porta con sé **la fotografia** degli `stopIds` con cui è
 * stato calcolato: basta confrontarla con le tappe di adesso. Una ripartizione no — vive sulle
 * tappe stesse, in `assignedVehicleId`, e non esiste nessuna fotografia da confrontare.
 *
 * Quindi si riverifica: gli stessi vincoli, contro le tappe come sono adesso, a ogni lettura. Costa
 * una passata su una decina di righe e intercetta anche il caso che un contrassegno non vedrebbe —
 * **un carico modificato senza toccare l'assegnazione**, che è il modo più facile di sfondare una
 * capacità senza accorgersene.
 */

/**
 * Su quale mezzo sta questa tappa, **secondo il viaggio a cui appartiene**.
 *
 * L'assenza di `assignedVehicleId` vuol dire due cose diverse, e la regola sta qui e in nessun
 * altro posto:
 *
 * - su un viaggio con **un solo mezzo** significa «quel mezzo». È la situazione di ogni viaggio già
 *   in archivio e di ogni tappa creata dal pianificatore, che non scrive quel campo: senza questa
 *   riga risulterebbero tutte non assegnate, e il confronto prima/dopo partirebbe da zero tappe
 * - su un viaggio con **più mezzi** significa «non ancora assegnata», ed è l'unica lettura
 *   possibile: non c'è un mezzo solo da sottintendere
 *
 * Un viaggio senza mezzi non assegna niente, e nemmeno quello è un errore: è la bozza appena creata.
 *
 * **Il sottinteso si può spegnere**, e c'è un posto che lo fa: la bozza della schermata di
 * ripartizione, dove «nessun mezzo» è una scelta appena presa dall'utente e non un campo mai
 * compilato. Lì interpretarla come «l'unico mezzo» rimetterebbe sul camion la tappa che l'utente ha
 * appena tolto.
 */
export interface GroupOptions {
  /** Predefinito `true`: su un viaggio a un mezzo solo, l'assenza significa quel mezzo. */
  implicitSingleVehicle?: boolean
}

export function effectiveVehicleId(
  stop: Stop,
  trip: Pick<Trip, 'vehicleIds'>,
  options: GroupOptions = {},
): ID | undefined {
  if (stop.assignedVehicleId) return stop.assignedVehicleId
  if (options.implicitSingleVehicle === false) return undefined
  return trip.vehicleIds.length === 1 ? trip.vehicleIds[0] : undefined
}

export interface StopGroups {
  /** Una voce per mezzo del viaggio, **anche vuota**: un mezzo senza tappe va comunque mostrato. */
  byVehicle: Map<ID, Stop[]>
  /** Le tappe senza mezzo su un viaggio che ne ha più di uno. */
  unassigned: Stop[]
  /** Le tappe su un mezzo che non fa più parte del viaggio: nessuno le porterebbe. */
  orphans: Stop[]
}

/** Le tappe divise per mezzo, nell'ordine in cui arrivano — cioè per `seq`. */
export function groupStopsByVehicle(
  stops: Stop[],
  trip: Pick<Trip, 'vehicleIds'>,
  options: GroupOptions = {},
): StopGroups {
  const byVehicle = new Map<ID, Stop[]>(trip.vehicleIds.map((id) => [id, []]))
  const unassigned: Stop[] = []
  const orphans: Stop[] = []

  for (const stop of stops) {
    const vehicleId = effectiveVehicleId(stop, trip, options)
    if (vehicleId === undefined) {
      unassigned.push(stop)
      continue
    }
    const group = byVehicle.get(vehicleId)
    if (group) group.push(stop)
    else orphans.push(stop)
  }

  return { byVehicle, unassigned, orphans }
}

/** Quanto pesa ciò che un mezzo si è visto assegnare, e dove ha superato la propria capacità. */
export interface VehicleLoadCheck {
  vehicleId: ID
  stopCount: number
  loadKg: number
  loadM3: number
  loadPallets: number
  overKg: boolean
  overM3: boolean
  /** Solo quando il mezzo dichiara i posti a pavimento: altrimenti non c'è niente da confrontare. */
  overPallets: boolean
  /** Le tappe che chiedono una tipologia diversa da quella di questo mezzo. */
  wrongTypeStopIds: ID[]
}

export interface AssignmentCheck {
  loads: VehicleLoadCheck[]
  unassignedStopIds: ID[]
  orphanStopIds: ID[]
  /** Le assegnazioni con una verifica non eseguibile — vedi `UnverifiedAssignment`, D24. */
  unverified: UnverifiedAssignment[]
  /** Vero quando non c'è niente da segnalare: nessun problema, nemmeno una tappa scoperta. */
  ok: boolean
}

/**
 * Riverifica l'assegnazione **in archivio** contro le tappe di adesso.
 *
 * `vehicles` sono i mezzi del viaggio, archiviati compresi: qui non si sceglie un mezzo, si conta
 * ciò che porta — è la regola di [D32](../../docs/work-plan/00-decisioni-tecniche.md), «si filtra
 * dove una cosa si sceglie, non dove si conta».
 */
export function checkAssignment(
  stops: Stop[],
  trip: Pick<Trip, 'vehicleIds'>,
  vehicles: Vehicle[],
  options: GroupOptions = {},
): AssignmentCheck {
  const { byVehicle, unassigned, orphans } = groupStopsByVehicle(stops, trip, options)
  const unverified: UnverifiedAssignment[] = []

  const loads: VehicleLoadCheck[] = []
  for (const vehicle of vehicles) {
    const group = byVehicle.get(vehicle.id) ?? []
    const loadKg = group.reduce((sum, stop) => sum + stop.demandKg, 0)
    const loadM3 = group.reduce((sum, stop) => sum + stop.demandM3, 0)
    const loadPallets = group.reduce((sum, stop) => sum + (stop.demandPallets ?? 0), 0)

    for (const stop of group) {
      const warning = unverifiedFor(stop, vehicle)
      if (warning) unverified.push(warning)
    }

    loads.push({
      vehicleId: vehicle.id,
      stopCount: group.length,
      loadKg,
      loadM3,
      loadPallets,
      overKg: loadKg > vehicle.capacityKg,
      overM3: loadM3 > vehicle.capacityM3,
      overPallets: vehicle.capacityPallets !== undefined && loadPallets > vehicle.capacityPallets,
      wrongTypeStopIds: group
        .filter((stop) => stop.requiredTypeId && stop.requiredTypeId !== vehicle.typeId)
        .map((stop) => stop.id),
    })
  }

  const ok = unassigned.length === 0 && orphans.length === 0 && loadsRespected(loads)

  return {
    loads,
    unassignedStopIds: unassigned.map((stop) => stop.id),
    orphanStopIds: orphans.map((stop) => stop.id),
    unverified,
    ok,
  }
}

/**
 * Vero quando nessun mezzo è oltre la propria capacità né porta una tappa di un'altra tipologia.
 *
 * È **meno** di `ok`: qui non conta se qualche tappa sia rimasta senza mezzo. Sono due domande
 * diverse — «questa ripartizione si può fare?» e «questa ripartizione copre tutto?» — e il
 * confronto prima/dopo ha bisogno della prima, perché un'assegnazione che sfonda le capacità ha un
 * costo che non si può mettere accanto a uno vero.
 */
export function loadsRespected(loads: VehicleLoadCheck[]): boolean {
  return loads.every(
    (load) =>
      !load.overKg && !load.overM3 && !load.overPallets && load.wrongTypeStopIds.length === 0,
  )
}

/**
 * Il problema di un mezzo, detto in una riga sola.
 *
 * Sta qui e non nel componente perché è la traduzione di ciò che `checkAssignment` ha misurato, e
 * perché la stessa frase serve alla scheda del piano e all'elenco delle tappe: scriverla due volte
 * significherebbe vederle divergere alla prima correzione.
 */
export function loadProblem(load: VehicleLoadCheck, vehicle: Vehicle): string | null {
  if (load.wrongTypeStopIds.length > 0) {
    const required = vehicleType(vehicle.typeId).short
    return `${load.wrongTypeStopIds.length} tappe chiedono una tipologia diversa da «${required}»`
  }
  const over: string[] = []
  if (load.overKg) over.push('peso')
  if (load.overM3) over.push('volume')
  if (load.overPallets) over.push('posti a pavimento')
  if (over.length === 0) return null
  return `Oltre la capacità: ${over.join(', ')}`
}
