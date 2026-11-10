import { clockWithDay, partSchedule, windowLabel } from './schedule'
import { isoDay } from '@/lib/day'
import type { Stop, Trip, Vehicle } from '@/entities/types'
import type { TripExportInput, TripExportPart } from './types'

/**
 * Le etichette che i formati geografici e le liste condividono: come si chiama una tappa, che cosa
 * dice la sua descrizione, come si chiama un mezzo. Una volta sola, o GPX e KML smettono di dire la
 * stessa cosa a un mese dalla prima modifica.
 */

/** Una tappa del giro, con la sua posizione e gli orari già pronti. */
export interface StopView {
  stop: Stop
  /** La posizione nel giro **del mezzo**, da 1: è l'ordine che l'autista percorre. */
  position: number
  name: string
  /** `null` quando gli orari non si possono dire — vedi `partSchedule`. */
  arrival: string | null
  departure: string | null
  arrivalMinutes: number | null
  departureMinutes: number | null
}

/** «Furgone 1 (GK 421 TR)»: nome e targa, perché due mezzi possono chiamarsi allo stesso modo. */
export function vehicleLabel(vehicle: Vehicle): string {
  return `${vehicle.name} (${vehicle.plate})`
}

/** Le tappe di un giro, numerate e con gli orari previsti. */
export function viewStops(trip: Trip, part: TripExportPart): StopView[] {
  const schedule = partSchedule(trip, part)
  return part.stops.map((stop, index) => {
    const timing = schedule?.timings[index]
    return {
      stop,
      position: index + 1,
      name: `${index + 1}. ${stop.label}`,
      arrival: timing === undefined ? null : clockWithDay(timing.arrivalMinutes),
      departure: timing === undefined ? null : clockWithDay(timing.departureMinutes),
      // Minuti interi, come le etichette: `490.16666666666667` in un file non dice niente di più.
      arrivalMinutes: timing === undefined ? null : Math.round(timing.arrivalMinutes),
      departureMinutes: timing === undefined ? null : Math.round(timing.departureMinutes),
    }
  })
}

/** L'arrivo previsto alla sede di rientro, o `null` se non si rientra o gli orari non si possono dire. */
export function returnArrival(trip: Trip, part: TripExportPart): string | null {
  const minutes = partSchedule(trip, part)?.returnMinutes
  return minutes === undefined || minutes === null ? null : clockWithDay(minutes)
}

/**
 * La descrizione di una tappa per un navigatore: una riga per cosa, in testo semplice. **Senza le
 * note della tappa**: stanno nel foglio di viaggio stampato, non nei file che escono dal programma
 * — D49.
 */
export function stopDescription(view: StopView): string {
  const { stop } = view
  const lines = [stop.address]
  if (view.arrival !== null) lines.push(`Arrivo previsto ${view.arrival}`)
  const window = windowLabel(stop)
  if (window !== null) lines.push(`Finestra ${window}`)
  return lines.join('\n')
}

/** La riga che apre la descrizione del file: di chi è il viaggio, quando, e gli avvisi. */
export function documentDescription(input: TripExportInput, warnings: readonly string[]): string {
  const lines = [`${input.company.name} — viaggio del ${isoDay(input.trip.date)}`, ...warnings]
  return lines.join('\n')
}
