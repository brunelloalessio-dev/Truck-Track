import { currentRoute, expectedLegCount } from './schedule'
import type { TripExportInput, TripExportPart } from './types'

/**
 * Che cosa un file esportato non dice, o dice meno bene di quanto sembri.
 *
 * **Gli avvisi viaggiano nel file, non solo verso chi lo ha generato.** Un'interfaccia può mostrarli
 * prima di salvare, ma il file resta a chi lo riceve: un autista che apre un GPX senza traccia non
 * sa che la traccia c'era e non è stata esportata perché vecchia. Per questo i generatori scrivono
 * gli stessi messaggi negli spazi liberi di ogni formato — la descrizione del GPX e del KML, un
 * campo del GeoJSON e del JSON — e il chiamante li può mostrare prima, con la stessa funzione.
 *
 * I messaggi sono in italiano perché li legge una persona, e **stabili**: i test li verificano.
 */

/** Il nome con cui un mezzo compare in un messaggio. */
function label(part: TripExportPart): string {
  return `«${part.vehicle.name}»`
}

function routeWarnings(input: TripExportInput, part: TripExportPart): string[] {
  const warnings: string[] = []
  if (part.stops.length === 0) return warnings

  if (part.route === undefined) {
    warnings.push(
      `Il percorso di ${label(part)} non è stato calcolato: si esportano le tappe senza traccia.`,
    )
    return warnings
  }

  if (currentRoute(part) === undefined) {
    warnings.push(
      `Il percorso di ${label(part)} non è aggiornato rispetto alle tappe, modificate dopo l'ultimo calcolo: la traccia non è stata esportata.`,
    )
    return warnings
  }

  if (part.route.provider === 'estimate') {
    warnings.push(
      `Il percorso di ${label(part)} è una stima in linea d'aria, non una strada vera: la traccia è fatta di segmenti dritti fra le tappe.`,
    )
  }

  const legs = part.route.legs
  if (input.trip.startTimeMinutes !== undefined) {
    const expected = expectedLegCount(input.trip, part.stops.length)
    if (legs === undefined || legs.length !== expected) {
      warnings.push(
        `Le tratte di ${label(part)} mancano o non corrispondono alle tappe: gli orari previsti non sono stati calcolati.`,
      )
    }
  }
  return warnings
}

/**
 * Gli avvisi di un'esportazione, in un ordine stabile: viaggio, poi un blocco per mezzo, poi le
 * tappe senza mezzo. Un'esportazione senza problemi restituisce `[]`.
 */
export function exportWarnings(input: TripExportInput): string[] {
  const warnings: string[] = []

  // Il pianificatore ripiega sulla prima sede se quella del viaggio non si trova (`useTripPlanner`):
  // il percorso parte da lì e un file che la chiamasse «Sede» come se fosse quella giusta mostrerebbe
  // la sede sbagliata come fosse la sede vera — il rischio che D32 descrive per i mezzi archiviati.
  if (input.depot !== undefined && input.depot.id !== input.trip.depotId) {
    warnings.push(
      `La sede del viaggio non è disponibile: i percorsi partono da «${input.depot.name}», che non è la sede indicata dal viaggio.`,
    )
  }
  if (input.depot === undefined) {
    warnings.push(
      'Manca la sede di partenza: i percorsi non hanno un punto di partenza dichiarato.',
    )
  }
  if (
    input.trip.startTimeMinutes === undefined &&
    input.parts.some((part) => part.stops.length > 0)
  ) {
    warnings.push(
      'Il viaggio non ha un orario di partenza: gli orari previsti non sono stati calcolati.',
    )
  }

  for (const part of input.parts) warnings.push(...routeWarnings(input, part))

  const loose = input.unassignedStops.length
  if (loose > 0) {
    warnings.push(
      loose === 1
        ? "1 tappa non è assegnata a nessun mezzo: compare nell'elenco ma non in un giro."
        : `${loose} tappe non sono assegnate a nessun mezzo: compaiono nell'elenco ma non in un giro.`,
    )
  }
  return warnings
}
