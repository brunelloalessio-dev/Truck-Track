import { vehicleType } from '@/entities/vehicleTypes'
import { clock, duration, km } from '@/lib/format'
import { currentRoute } from '@/services/export/schedule'
import { returnArrival, viewStops, vehicleLabel } from '@/services/export/stopLabels'
import type { TripExportInput, TripExportPart } from '@/services/export/types'
import { PrintFact } from './PrintFact'
import { PrintSignatures } from './PrintSignatures'
import { TripSheetStopsTable } from './TripSheetStopsTable'

export interface TripSheetPartProps {
  input: TripExportInput
  part: TripExportPart
  /** Dal secondo mezzo in poi si va a capo: un mezzo per foglio. */
  breakBefore: boolean
}

/**
 * Il foglio di **un** mezzo: dati del mezzo e dell'autista, partenza, tappe con gli orari e lo
 * spazio per le firme. Un mezzo per foglio (`print-break`): l'autista riceve il proprio e basta.
 *
 * Gli orari e i totali vengono dal percorso **solo se descrive ancora le tappe** (`currentRoute`):
 * un foglio con orari di un giro che non c'è più è peggio di un foglio senza orari.
 */
export function TripSheetPart({ input, part, breakBefore }: TripSheetPartProps) {
  const { trip, depot } = input
  const business = input.company.kind === 'business'
  const route = currentRoute(part)
  const back = trip.returnToDepot ? returnArrival(trip, part) : null

  return (
    <section className={breakBefore ? 'print-break' : undefined}>
      <dl className="print-avoid-break mb-3 grid grid-cols-2 gap-x-6 gap-y-2">
        <PrintFact label="Mezzo">
          {vehicleLabel(part.vehicle)} · {vehicleType(part.vehicle.typeId).short}
        </PrintFact>
        <PrintFact label="Autista">{part.driver?.name ?? '____________________'}</PrintFact>
        <PrintFact label="Partenza">
          {depot ? `${depot.name}, ${depot.address}` : 'Sede non indicata'}
          {trip.startTimeMinutes !== undefined && ` — ore ${clock(trip.startTimeMinutes)}`}
        </PrintFact>
        <PrintFact label={trip.returnToDepot ? 'Rientro' : 'Percorso'}>
          {trip.returnToDepot
            ? back === null
              ? 'In sede'
              : `In sede, previsto ore ${back}`
            : 'Senza rientro'}
          {route && ` · ${km(route.distanceM)} · ${duration(route.durationS)} di guida`}
        </PrintFact>
      </dl>

      <TripSheetStopsTable views={viewStops(trip, part)} business={business} />

      <PrintSignatures />
    </section>
  )
}
