import { exportWarnings } from './exportWarnings'
import { coordinateText } from './machineFormat'
import { currentRoute } from './schedule'
import { documentDescription, stopDescription, vehicleLabel, viewStops } from './stopLabels'
import { XML_DECLARATION, indentLines, xmlText } from './xml'
import type { Stop } from '@/entities/types'
import type { TripExportInput, TripExportPart } from './types'

/**
 * KML 2.2 del viaggio, per Google Earth e Google My Maps.
 *
 * Una cartella (`Folder`) per la sede e una per ogni mezzo, ciascuna con i suoi segnaposto e la
 * sua linea. **Le coordinate sono `lon,lat`**, l'opposto di come si dice a voce e di come le vuole
 * Google Maps in un collegamento: è l'errore classico, e un file con i due scambiati si apre —
 * in mezzo all'oceano. Il test lo prova con un punto a longitudine maggiore di 90, l'unico caso in
 * cui lo scambio non passa inosservato nemmeno a occhio.
 *
 * **Niente `CDATA`**: un testo che contenesse `]]>` romperebbe il documento, e l'escape di
 * `escapeXml` è già sufficiente per ogni contenuto. L'ordine dei figli di `Placemark` segue lo
 * schema (`name`, `description`, `styleUrl`, geometria).
 *
 * **Lo stile della linea è scuro e solo quello**, ed è la traccia sulla mappa che *Regole grafiche*
 * dichiara come eccezione: su una vista satellite una linea chiara e sottile sparisce. Il valore è
 * quello del tema chiaro di `src/components/mapPalette.ts` (`#101012`), ricopiato qui e non
 * importato perché un servizio non importa componenti — la copia è la stessa eccezione, non una
 * nuova. **Manca il bordo chiaro** che la mappa del programma disegna intorno alla linea: il KML ha
 * un solo tratto per `LineString`, e come si legge su immagini scure è da provare in Google Earth.
 * Il KML scrive i colori come `aabbggrr`, non `rrggbb`: `#101012` diventa `ff121010`. I mezzi si
 * distinguono per cartella e per nome, non per tinta.
 */

const ROUTE_STYLE_ID = 'truck-track-route'
/** `aabbggrr`: opaco, nero appena caldo — `#101012` della mappa, con i canali invertiti. */
const ROUTE_LINE_COLOR = 'ff121010'
const ROUTE_LINE_WIDTH = 4

const KML_OPEN = '<kml xmlns="http://www.opengis.net/kml/2.2">'

/** Una posizione KML: `lon,lat`, con la quota che qui non esiste scritta a zero. */
function tuple(lng: number, lat: number): string {
  return `${coordinateText(lng)},${coordinateText(lat)},0`
}

function placemark(
  name: string,
  description: string | undefined,
  lng: number,
  lat: number,
): string[] {
  return [
    '<Placemark>',
    ...indentLines(
      [
        xmlText('name', name),
        ...(description ? [xmlText('description', description)] : []),
        `<Point><coordinates>${tuple(lng, lat)}</coordinates></Point>`,
      ],
      1,
    ),
    '</Placemark>',
  ]
}

function folder(name: string, children: readonly string[]): string[] {
  return ['<Folder>', ...indentLines([xmlText('name', name), ...children], 1), '</Folder>']
}

/** La linea del giro, **solo se il percorso descrive ancora le tappe** — vedi `currentRoute`. */
function routeLine(part: TripExportPart): string[] {
  const route = currentRoute(part)
  if (route === undefined || route.geometry.length < 2) return []
  const name = route.provider === 'estimate' ? "Percorso — stima in linea d'aria" : 'Percorso'
  const coordinates = route.geometry.map(([lng, lat]) => tuple(lng, lat)).join(' ')
  return [
    '<Placemark>',
    ...indentLines(
      [
        xmlText('name', name),
        `<styleUrl>#${ROUTE_STYLE_ID}</styleUrl>`,
        `<LineString><tessellate>1</tessellate><coordinates>${coordinates}</coordinates></LineString>`,
      ],
      1,
    ),
    '</Placemark>',
  ]
}

function partFolder(input: TripExportInput, part: TripExportPart): string[] {
  const stops = viewStops(input.trip, part).flatMap((view) =>
    placemark(view.name, stopDescription(view), view.stop.lng, view.stop.lat),
  )
  return folder(vehicleLabel(part.vehicle), [...stops, ...routeLine(part)])
}

function looseFolder(stops: readonly Stop[]): string[] {
  return folder(
    'Tappe senza un giro',
    stops.flatMap((stop) => placemark(stop.label, stop.address, stop.lng, stop.lat)),
  )
}

export function buildKml(input: TripExportInput): string {
  const warnings = exportWarnings(input)
  const style = [
    `<Style id="${ROUTE_STYLE_ID}">`,
    ...indentLines(
      [
        `<LineStyle><color>${ROUTE_LINE_COLOR}</color><width>${ROUTE_LINE_WIDTH}</width></LineStyle>`,
      ],
      1,
    ),
    '</Style>',
  ]

  const { depot } = input
  const document = [
    xmlText('name', input.trip.name),
    xmlText('description', documentDescription(input, warnings)),
    ...style,
    ...(depot ? folder('Sede', placemark(depot.name, depot.address, depot.lng, depot.lat)) : []),
    ...input.parts.flatMap((part) => partFolder(input, part)),
    ...(input.unassignedStops.length > 0 ? looseFolder(input.unassignedStops) : []),
  ]

  return [
    XML_DECLARATION,
    KML_OPEN,
    ...indentLines(['<Document>', ...indentLines(document, 1), '</Document>'], 1),
    '</kml>',
    '',
  ].join('\n')
}
