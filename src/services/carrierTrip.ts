import { DETOUR_FACTOR, haversine } from '@/lib/geo'
import { estimatedDurationS } from './travelEstimate'
import { vehicleType } from '@/entities/vehicleTypes'
import type { Depot, Stop, Vehicle, VehicleRoute } from '@/entities/types'

/**
 * Chilometri e ore da cui parte il confronto col vettore — Step 19.
 *
 * **Nessuna chiamata esterna**, ed è il punto: il confronto non deve costare quota. Si usa
 * l'itinerario che il viaggio ha già, se è proprio quello di questa tappa; altrimenti la stima in
 * linea d'aria che il progetto usa ovunque, con il suo fattore di detour e la sua velocità di
 * ripiego. L'origine viaggia con il numero, perché «stimato» e «calcolato» non sono la stessa cosa
 * e la schermata lo dice. L'utente può sempre correggerli a mano.
 *
 * Funzione pura (S3).
 */
export interface CarrierLeg {
  distanceM: number
  durationS: number
  /** `route` = itinerario calcolato da un servizio di percorso; `estimated` = linea d'aria. */
  source: 'route' | 'estimated'
}

export interface CarrierLegInput {
  depot: Pick<Depot, 'lng' | 'lat'> | undefined
  stop: Pick<Stop, 'id' | 'lng' | 'lat'>
  returnToDepot: boolean
  /** I percorsi già calcolati del viaggio, di qualunque mezzo. */
  routes: readonly VehicleRoute[]
  vehicle: Vehicle | undefined
}

/**
 * **L'itinerario del viaggio vale solo se è fatto di questa tappa e basta.** Un giro di dieci
 * tappe misura dieci consegne, e confrontarlo col costo di spedirne una darebbe un numero che
 * sembra preciso e non lo è. Con più tappe si ricade sulla stima depositi→tappa, dichiarata tale.
 */
export function defaultCarrierLeg(input: CarrierLegInput): CarrierLeg | null {
  const { depot, stop, vehicle, returnToDepot } = input
  const route = input.routes.find(
    (item) =>
      item.stopIds.length === 1 &&
      item.stopIds[0] === stop.id &&
      (vehicle === undefined || item.vehicleId === vehicle.id),
  )
  if (route) {
    return {
      distanceM: route.distanceM,
      durationS: route.durationS,
      source: route.provider === 'estimate' ? 'estimated' : 'route',
    }
  }
  if (!depot) return null
  const oneWayM = haversine([depot.lng, depot.lat], [stop.lng, stop.lat]) * DETOUR_FACTOR
  const distanceM = returnToDepot ? oneWayM * 2 : oneWayM
  const profile = vehicle ? vehicleType(vehicle.typeId).routingProfile : 'driving-car'
  return { distanceM, durationS: estimatedDurationS(distanceM, profile), source: 'estimated' }
}
