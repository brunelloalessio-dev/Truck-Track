import { exportWarnings } from './exportWarnings'
import { coordinateText, utcInstant } from './machineFormat'
import { currentRoute } from './schedule'
import { documentDescription, stopDescription, vehicleLabel, viewStops } from './stopLabels'
import { XML_DECLARATION, indentLines, xmlText } from './xml'
import type { Stop } from '@/entities/types'
import type { TripExportInput, TripExportPart } from './types'

/**
 * GPX 1.1 del viaggio, per i navigatori.
 *
 * **Tre cose nello stesso file, ognuna per chi la sa leggere:** i punti (`wpt`) per chi mostra
 * luoghi, il percorso (`rte`) per chi ricalcola la strada da sé — i Garmin e gli apparecchi che
 * partono da una sequenza di tappe — e la traccia (`trk`) per chi disegna la linea già fatta. La
 * casella del piano chiedeva punti e traccia; il percorso in più serve perché **senza di lui
 * l'ordine delle tappe non sta da nessuna parte**: i `wpt` sono un insieme, e senza traccia (rotta
 * non calcolata o non più valida) l'autista avrebbe punti senza sequenza. Il prezzo è dichiarato:
 * alcune applicazioni che importano percorsi e tracce separatamente mostrano due linee
 * sovrapposte. Se un'applicazione lo trova fastidioso, la sceglie lei da cosa importare.
 *
 * **L'ordine dei figli segue lo schema.** `gpx.xsd` è una sequenza, non un insieme: un `desc` prima
 * di un `name` è un documento non valido, e i lettori severi — Garmin fra questi — lo rifiutano.
 *
 * **Nessun `time` sui punti.** Gli orari previsti sono ora locale e il modello non ha un fuso: un
 * istante UTC inventato qui sarebbe sbagliato di un'ora per metà dell'anno, e un `time` su un
 * `trkpt` fa credere ad alcune applicazioni di avere una traccia **registrata**. Gli orari stanno
 * nella descrizione della tappa. L'unico istante del file è quello dell'esportazione.
 *
 * Un `trk` per mezzo, e un solo file per il viaggio: chi vuole il file di un autista passa **solo**
 * il suo giro in `parts`.
 */

const GPX_OPEN =
  '<gpx version="1.1" creator="Truck Track" xmlns="http://www.topografix.com/GPX/1/1" ' +
  'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" ' +
  'xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">'

function position(lng: number, lat: number): string {
  return ` lat="${coordinateText(lat)}" lon="${coordinateText(lng)}"`
}

/** Un punto con nome e, se serve, descrizione e tipo: **in questo ordine**, quello dello schema. */
function point(
  element: 'wpt' | 'rtept',
  lng: number,
  lat: number,
  fields: { name: string; desc?: string; type?: string },
): string[] {
  return [
    `<${element}${position(lng, lat)}>`,
    ...indentLines(
      [
        xmlText('name', fields.name),
        ...(fields.desc ? [xmlText('desc', fields.desc)] : []),
        ...(fields.type ? [xmlText('type', fields.type)] : []),
      ],
      1,
    ),
    `</${element}>`,
  ]
}

/** Una tappa fuori da ogni giro: mai assegnata, oppure rimasta su un mezzo uscito dal viaggio. */
function looseStopType(stop: Stop): string {
  return stop.assignedVehicleId ? 'Tappa senza mezzo valido' : 'Tappa non assegnata'
}

/** I `wpt`: la sede, le tappe di ogni mezzo, e in fondo quelle che non hanno un giro. */
function waypoints(input: TripExportInput): string[] {
  const lines: string[] = []
  const { depot, trip } = input
  if (depot)
    lines.push(
      ...point('wpt', depot.lng, depot.lat, {
        name: depot.name,
        desc: depot.address,
        type: 'Sede',
      }),
    )

  for (const part of input.parts) {
    for (const view of viewStops(trip, part)) {
      lines.push(
        ...point('wpt', view.stop.lng, view.stop.lat, {
          name: view.name,
          desc: stopDescription(view),
          type: 'Tappa',
        }),
      )
    }
  }
  for (const stop of input.unassignedStops) {
    lines.push(
      ...point('wpt', stop.lng, stop.lat, {
        name: stop.label,
        desc: stop.address,
        type: looseStopType(stop),
      }),
    )
  }
  return lines
}

/** Il percorso come sequenza: sede, tappe in ordine, sede di nuovo se si rientra. */
function routeElement(input: TripExportInput, part: TripExportPart): string[] {
  if (part.stops.length === 0) return []
  const { depot, trip } = input
  const body: string[] = [xmlText('name', vehicleLabel(part.vehicle))]
  if (depot) body.push(...point('rtept', depot.lng, depot.lat, { name: depot.name }))
  for (const view of viewStops(trip, part)) {
    body.push(...point('rtept', view.stop.lng, view.stop.lat, { name: view.name }))
  }
  if (depot && trip.returnToDepot)
    body.push(...point('rtept', depot.lng, depot.lat, { name: depot.name }))
  return ['<rte>', ...indentLines(body, 1), '</rte>']
}

/** La traccia, **solo se il percorso descrive ancora le tappe** — vedi `currentRoute`. */
function trackElement(part: TripExportPart): string[] {
  const route = currentRoute(part)
  if (route === undefined || route.geometry.length === 0) return []
  const estimated = route.provider === 'estimate'
  const name = estimated
    ? `${vehicleLabel(part.vehicle)} — stima in linea d'aria`
    : vehicleLabel(part.vehicle)
  const segment = route.geometry.map(([lng, lat]) => `<trkpt${position(lng, lat)}/>`)
  return [
    '<trk>',
    ...indentLines([xmlText('name', name), '<trkseg>', ...indentLines(segment, 1), '</trkseg>'], 1),
    '</trk>',
  ]
}

export function buildGpx(input: TripExportInput): string {
  const warnings = exportWarnings(input)
  const metadata = [
    '<metadata>',
    ...indentLines(
      [
        xmlText('name', input.trip.name),
        xmlText('desc', documentDescription(input, warnings)),
        xmlText('time', utcInstant(input.generatedAt)),
      ],
      1,
    ),
    '</metadata>',
  ]

  const body = [
    ...metadata,
    ...waypoints(input),
    ...input.parts.flatMap((part) => routeElement(input, part)),
    ...input.parts.flatMap((part) => trackElement(part)),
  ]
  return [XML_DECLARATION, GPX_OPEN, ...indentLines(body, 1), '</gpx>', ''].join('\n')
}
