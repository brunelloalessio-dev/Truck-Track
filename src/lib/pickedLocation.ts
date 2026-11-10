import type { Place, Stop } from '@/entities/types'

/**
 * Un punto scelto dall'utente — dalla ricerca, dalla rubrica o dal clic sulla mappa — nella forma
 * in cui lo scambiano `StopSearchBox`, `LocationPicker` e chi crea tappe e luoghi.
 *
 * **La copia dei campi sta qui e in nessun altro posto.** Cinque schermate la facevano a mano, e
 * nessuna portava `region`: il geocoder la restituiva e in archivio non arrivava mai (Step 19,
 * D43). Chi aggiunge un campo al punto lo aggiunge in questo file.
 */
export interface PickedLocation {
  label: string
  address: string
  lng: number
  lat: number
  placeId?: string
  /** Regione canonica, assente se non nota: si sceglie a mano, non si inventa. */
  region?: string
}

/** I campi di un luogo salvato, come proposta di ricerca. */
export function pickFromPlace(place: Place): PickedLocation {
  return {
    label: place.label,
    address: place.address,
    lng: place.lng,
    lat: place.lat,
    placeId: place.id,
    ...regionField(place.region),
  }
}

/** Il punto di un clic sulla mappa, con ciò che il geocoder inverso ha saputo dire (o niente). */
export function pickFromMapPoint(
  lng: number,
  lat: number,
  found: { label?: string; address?: string; region?: string } | null,
): PickedLocation {
  return {
    label: found?.label || 'Tappa sulla mappa',
    address: found?.address || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
    lng,
    lat,
    ...regionField(found?.region),
  }
}

/** Una tappa nuova da un punto scelto: carico a zero e venti minuti di sosta, come prima. */
export function stopInputFromPick(
  tripId: string,
  seq: number,
  item: PickedLocation,
): Omit<Stop, 'id' | 'companyId'> {
  return {
    tripId,
    seq,
    label: item.label,
    address: item.address,
    lng: item.lng,
    lat: item.lat,
    placeId: item.placeId,
    ...regionField(item.region),
    demandKg: 0,
    demandM3: 0,
    serviceMinutes: 20,
  }
}

/** Un luogo nuovo da un punto scelto, con i valori che la rubrica rapida ha sempre dato. */
export function placeInputFromPick(
  companyId: string,
  item: PickedLocation,
): Omit<Place, 'id' | 'createdAt' | 'archivedAt'> {
  return {
    companyId,
    label: item.label,
    address: item.address,
    lng: item.lng,
    lat: item.lat,
    ...regionField(item.region),
    category: 'Cliente',
    defaultServiceMinutes: 20,
  }
}

/** La chiave `region` solo quando c'è: una chiave `undefined` non è «assente» per `Table.update`. */
function regionField(region: string | undefined): { region?: string } {
  return region ? { region } : {}
}
