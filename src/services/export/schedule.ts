import { MINUTES_PER_DAY } from '@/entities/schemas'
import { clock, timeRange } from '@/lib/format'
import type { ID, Stop, Trip, VehicleRoute } from '@/entities/types'
import type { TripExportPart } from './types'

/**
 * Orari previsti e coerenza del percorso.
 *
 * Qui sta tutto ciò che un file esportato sa **dire sul tempo**: quando si arriva a una tappa e se
 * il percorso salvato è ancora quello delle tappe di adesso. Stanno insieme perché la seconda
 * domanda decide la prima: gli orari si ricavano dalle tratte del percorso, e se il percorso non
 * descrive più le tappe quelle durate sono di un altro giro.
 */

/** Le durate delle tratte sono in secondi; gli orari del modello in minuti dalla mezzanotte. */
const SECONDS_PER_MINUTE = 60

function sameOrder(a: readonly ID[], b: readonly ID[]): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index])
}

/**
 * Il percorso del mezzo **solo se descrive ancora le sue tappe**, e `undefined` altrimenti.
 *
 * Un percorso salvato non si invalida, si riverifica — la regola di `checkAssignment`, e qui vale
 * allo stesso modo: la traccia dell'ultimo calcolo, spedita a un navigatore dopo che qualcuno ha
 * aggiunto o riordinato una tappa, porta l'autista a un giro che non è quello pianificato, senza
 * alcun segno. Una traccia mancante si nota; una traccia vecchia no. Per questo non si esporta.
 */
export function currentRoute(part: TripExportPart): VehicleRoute | undefined {
  const { route } = part
  if (route === undefined) return undefined
  return sameOrder(
    route.stopIds,
    part.stops.map((stop) => stop.id),
  )
    ? route
    : undefined
}

/**
 * Quante tratte ha un percorso che descrive queste tappe: sede → prima, tra le tappe, e l'ultima →
 * sede se si rientra. È la forma di `pathOf` in `useTripPlanner`, e un percorso con un numero di
 * tratte diverso non è quello di queste tappe.
 */
export function expectedLegCount(trip: Trip, stopCount: number): number {
  if (stopCount === 0) return 0
  return stopCount + (trip.returnToDepot ? 1 : 0)
}

/** Arrivo e ripartenza da una tappa, in minuti dalla mezzanotte del giorno di partenza. */
export interface StopTiming {
  arrivalMinutes: number
  departureMinutes: number
}

export interface PartSchedule {
  /** Uno per tappa, nello stesso ordine di `part.stops`. */
  timings: StopTiming[]
  /** L'arrivo alla sede di rientro, `null` se il viaggio non rientra. */
  returnMinutes: number | null
}

/**
 * Gli orari previsti di un giro, o `null` se non si possono dire.
 *
 * **Arrivo = partenza dalla tappa precedente + guida della tratta; ripartenza = arrivo + sosta.**
 * La sosta si somma, ed è la differenza con il riepilogo per tratta a video (`RouteLegsSummary`),
 * che cumula le sole durate di guida: su un giro con venticinque minuti di scarico per tappa, la
 * quinta tappa ha un arrivo che differisce di due ore. Un orario da consegnare a un autista che
 * ignora lo scarico è un orario sbagliato, quindi qui si conta — e la divergenza è dichiarata.
 *
 * **Non si inventa mai un orario.** `null` senza una partenza dichiarata (`startTimeMinutes`), senza
 * un percorso ancora valido, senza le tratte (percorsi salvati prima che esistessero) o con un
 * numero di tratte che non è quello atteso.
 *
 * **Due limiti dichiarati.** Non si attende l'apertura di una finestra oraria — chi arriva alle 7
 * a una tappa che apre alle 8 vede «07:10», non «08:00» — e non si segnala un arrivo oltre la sua
 * chiusura. Gli orari sono **ora locale** del giorno del viaggio, come `startTimeMinutes`: il
 * modello non porta un fuso, e un istante UTC inventato qui sarebbe sbagliato di un'ora in metà
 * dell'anno.
 */
export function partSchedule(trip: Trip, part: TripExportPart): PartSchedule | null {
  if (trip.startTimeMinutes === undefined) return null
  const route = currentRoute(part)
  const legs = route?.legs
  if (legs === undefined) return null
  if (legs.length !== expectedLegCount(trip, part.stops.length)) return null

  const timings: StopTiming[] = []
  let clockMinutes = trip.startTimeMinutes
  part.stops.forEach((stop, index) => {
    const arrivalMinutes = clockMinutes + legs[index].durationS / SECONDS_PER_MINUTE
    const departureMinutes = arrivalMinutes + stop.serviceMinutes
    timings.push({ arrivalMinutes, departureMinutes })
    clockMinutes = departureMinutes
  })

  const returnLeg = legs[part.stops.length]
  return {
    timings,
    returnMinutes:
      returnLeg === undefined ? null : clockMinutes + returnLeg.durationS / SECONDS_PER_MINUTE,
  }
}

/**
 * Un orario come si legge, con il giorno se si supera la mezzanotte.
 *
 * `clock()` toglie i giorni (`% 24`): un giro che finisce all'una di notte direbbe «01:10» e si
 * leggerebbe come l'inizio della giornata. Si arrotonda **prima** di contare i giorni, o 1439,7
 * minuti darebbe «00:00» senza il «+1».
 */
export function clockWithDay(minutes: number): string {
  const rounded = Math.round(minutes)
  const days = Math.floor(rounded / MINUTES_PER_DAY)
  return days > 0 ? `${clock(rounded)} (+${days} g)` : clock(rounded)
}

/**
 * La finestra oraria come si legge. **Il 1440 è «24:00», non «00:00»**: `clock()` lo riporta alla
 * mezzanotte, e una finestra «dalle 8 a fine giornata» si leggerebbe «08:00 – 00:00», cioè
 * rovesciata.
 */
export function windowLabel(stop: Stop): string | null {
  const window = stop.timeWindow
  if (window === undefined) return null
  if (window.toMinutes < MINUTES_PER_DAY) return timeRange(window.fromMinutes, window.toMinutes)
  return `${clock(window.fromMinutes)} – 24:00`
}
