import { csvNum, csvQuantity, toCsv, type CsvCell } from './csv'
import { windowLabel } from './schedule'
import { viewStops } from './stopLabels'
import { isoDay } from '@/lib/day'
import type { TripExportInput } from './types'

/**
 * CSV delle tappe di un viaggio: una riga per tappa, per chi vuole il giro in un foglio di calcolo.
 *
 * **Le unità stanno nell'intestazione e i valori sono quelli del modello**: chilogrammi, metri cubi,
 * minuti, gradi decimali. Nessuna conversione è nascosta in una cella — chi legge `Carico (kg)` sa
 * che cosa c'è sotto, e il modello le tiene già in quelle unità. Le coordinate hanno sei decimali
 * (circa 11 cm) e la virgola decimale come ogni numero di questo dialetto — vedi `csv.ts`.
 *
 * **Gli orari previsti sono vuoti quando non si possono dire**, non zero e non «--»: una cella
 * vuota è «non lo so», e si distingue da una mezzanotte. Compaiono solo con un orario di partenza
 * e un percorso ancora valido — vedi `partSchedule`, che conta anche le soste.
 *
 * **Né nome dell'autista né note delle tappe**: il CSV gira fra magazzino e clienti, e il nome di
 * una persona o una nota scritta per l'autista non gli servono. Stanno solo nel foglio di viaggio
 * stampato — D49.
 */

const HEADER = [
  'Viaggio',
  'Data',
  'Mezzo',
  'Targa',
  'N.',
  'Tappa',
  'Indirizzo',
  'Latitudine',
  'Longitudine',
  'Arrivo previsto',
  'Partenza prevista',
  'Finestra oraria',
  'Sosta (min)',
  'Carico (kg)',
  'Volume (m³)',
  'Bancali',
] as const

/** Come si legge la «mezzo» di una tappa che nessun giro porta. */
const NO_VEHICLE = 'Non assegnata'

export function buildTripStopsCsv(input: TripExportInput): string {
  const { trip } = input
  const day = isoDay(trip.date)

  const rows: CsvCell[][] = input.parts.flatMap((part) =>
    viewStops(trip, part).map((view) => [
      trip.name,
      day,
      part.vehicle.name,
      part.vehicle.plate,
      csvNum(view.position),
      view.stop.label,
      view.stop.address,
      csvNum(view.stop.lat, 6),
      csvNum(view.stop.lng, 6),
      view.arrival,
      view.departure,
      windowLabel(view.stop),
      csvQuantity(view.stop.serviceMinutes, 1),
      csvQuantity(view.stop.demandKg, 1),
      csvQuantity(view.stop.demandM3, 2),
      view.stop.demandPallets === undefined ? null : csvNum(view.stop.demandPallets),
    ]),
  )

  for (const stop of input.unassignedStops) {
    rows.push([
      trip.name,
      day,
      NO_VEHICLE,
      null,
      null,
      stop.label,
      stop.address,
      csvNum(stop.lat, 6),
      csvNum(stop.lng, 6),
      null,
      null,
      windowLabel(stop),
      csvQuantity(stop.serviceMinutes, 1),
      csvQuantity(stop.demandKg, 1),
      csvQuantity(stop.demandM3, 2),
      stop.demandPallets === undefined ? null : csvNum(stop.demandPallets),
    ])
  }

  return toCsv(HEADER, rows)
}
