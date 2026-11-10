import { coordinateText } from './machineFormat'
import { isoDay } from '@/lib/day'
import type { Depot, Stop } from '@/entities/types'
import type { TripExportInput, TripExportPart } from './types'

/**
 * Collegamenti di condivisione: Google Maps con le tappe in sequenza, Waze per un punto, e l'elenco
 * degli indirizzi come testo da incollare.
 *
 * **I collegamenti portano coordinate, non indirizzi.** Il pianificatore instrada sulle coordinate
 * delle tappe — l'indirizzo è un'etichetta, e riscritto in un collegamento verrebbe geocodificato
 * da Google altrove, con un risultato che può cadere dall'altra parte della via. Il prezzo è
 * dichiarato: nell'elenco di un collegamento Google Maps le tappe compaiono come coordinate nude,
 * non come nomi.
 */

export interface LinkPoint {
  lat: number
  lng: number
}

/**
 * I tetti di Google Maps sul numero di tappe intermedie (`waypoints`) di un collegamento.
 *
 * **Verificati sulla documentazione ufficiale di Google Maps URLs il 9 novembre 2026**: «up to
 * three waypoints supported on mobile browsers, and a maximum of nine waypoints supported
 * otherwise». Il valore di partenza è **3**, perché il caso d'uso è il telefono dell'autista; 9 è
 * per un collegamento che si apre da scrivania. La documentazione non distingue le app dal browser
 * mobile, quindi per un collegamento che si apre nell'app di Google Maps il tetto reale può essere
 * più alto, ma **non è verificato**: meglio un collegamento in più che una tappa persa in silenzio.
 * Le soglie cambiano senza preavviso: chi le ritocca aggiorna anche la data qui sopra.
 */
export const GOOGLE_MAPS_WAYPOINT_LIMITS = { mobile: 3, desktop: 9 } as const

/** Lunghezza massima dichiarata dalla stessa documentazione, misurata **sull'URL codificato**. */
export const GOOGLE_MAPS_MAX_URL_LENGTH = 2048

function pair(point: LinkPoint): string {
  return `${coordinateText(point.lat)},${coordinateText(point.lng)}`
}

/** Un collegamento per i punti dati: il primo è la partenza, l'ultimo l'arrivo, in mezzo le tappe. */
function googleMapsUrl(points: readonly LinkPoint[]): string {
  const url = new URL('https://www.google.com/maps/dir/')
  url.searchParams.set('api', '1')
  url.searchParams.set('origin', pair(points[0]))
  url.searchParams.set('destination', pair(points[points.length - 1]))
  const waypoints = points.slice(1, -1)
  // `URLSearchParams` codifica la virgola (`%2C`) e la barra verticale (`%7C`): è la forma che la
  // documentazione chiede per i separatori, e costruire la stringa a mano salterebbe l'escape.
  if (waypoints.length > 0) url.searchParams.set('waypoints', waypoints.map(pair).join('|'))
  url.searchParams.set('travelmode', 'driving')
  return url.toString()
}

/**
 * Il percorso diviso in **tanti collegamenti quanti ne servono**, nell'ordine.
 *
 * Il primo punto è la partenza e l'ultimo l'arrivo; ogni collegamento successivo **riparte
 * dall'arrivo del precedente**, così il giro è continuo e nessuna tappa compare due volte come
 * intermedia. Un collegamento si accorcia anche quando supera la lunghezza massima, misurata
 * sull'URL **codificato** — dove ogni virgola e ogni barra pesano tre caratteri.
 *
 * Meno di due punti non sono un percorso: nessun collegamento.
 */
export function googleMapsLinks(
  points: readonly LinkPoint[],
  maxWaypoints: number = GOOGLE_MAPS_WAYPOINT_LIMITS.mobile,
): string[] {
  const limit = Math.max(0, Math.floor(maxWaypoints))
  const last = points.length - 1
  const links: string[] = []

  let start = 0
  while (start < last) {
    let end = Math.min(start + limit + 1, last)
    let url = googleMapsUrl(points.slice(start, end + 1))
    while (url.length > GOOGLE_MAPS_MAX_URL_LENGTH && end > start + 1) {
      end -= 1
      url = googleMapsUrl(points.slice(start, end + 1))
    }
    links.push(url)
    start = end
  }
  return links
}

/**
 * Il collegamento Waze che avvia la navigazione verso un punto
 * (`https://waze.com/ul?ll=<lat>,<lng>&navigate=yes`, dalla documentazione di Waze).
 *
 * **Un punto solo, perché Waze non accetta tappe intermedie.** Quale sia la «tappa successiva» lo
 * decide chi chiama: il modello non ha uno stato per tappa — non sa quali sono già state servite —
 * e inventarne uno qui vorrebbe dire scegliere al posto dell'autista.
 */
export function wazeLink(point: LinkPoint): string {
  const url = new URL('https://waze.com/ul')
  url.searchParams.set('ll', pair(point))
  url.searchParams.set('navigate', 'yes')
  return url.toString()
}

function ofStop(stop: Stop): LinkPoint {
  return { lat: stop.lat, lng: stop.lng }
}

function ofDepot(depot: Depot): LinkPoint {
  return { lat: depot.lat, lng: depot.lng }
}

/**
 * I punti di un giro: la sede, le tappe, e la sede di nuovo se si rientra. È la forma di `pathOf` in
 * `useTripPlanner`, ed è ciò che si passa a `googleMapsLinks`. **Senza sede** il giro parte dalla
 * prima tappa: non si inventa un punto di partenza.
 */
export function partPath(
  input: Pick<TripExportInput, 'depot' | 'trip'>,
  part: TripExportPart,
): LinkPoint[] {
  // Un mezzo senza tappe non ha un giro: `[sede, sede]` sarebbe un collegamento sede → sede.
  if (part.stops.length === 0) return []
  const { depot, trip } = input
  return [
    ...(depot ? [ofDepot(depot)] : []),
    ...part.stops.map(ofStop),
    ...(depot && trip.returnToDepot ? [ofDepot(depot)] : []),
  ]
}

function placeLine(label: string, address: string): string {
  return label === address ? label : `${label} — ${address}`
}

/**
 * L'elenco degli indirizzi come testo da incollare in un messaggio. **Con più mezzi un blocco per
 * mezzo**, con il suo nome come titolo; con uno solo niente titolo, perché ripeterebbe il viaggio.
 * Le tappe senza un giro stanno in fondo, senza numero: non hanno un ordine.
 *
 * La scrittura negli appunti è dell'interfaccia, e il testo usa `\n`: è ciò che un messaggio si
 * aspetta, non il `\r\n` dei file.
 */
export function addressListText(input: TripExportInput): string {
  const { depot, trip } = input
  const blocks: string[] = []
  const multiple = input.parts.length > 1

  for (const part of input.parts) {
    if (part.stops.length === 0) continue
    const lines: string[] = []
    if (multiple) lines.push(`${part.vehicle.name} (${part.vehicle.plate})`)
    if (depot) lines.push(`Partenza: ${placeLine(depot.name, depot.address)}`)
    part.stops.forEach((stop, index) => {
      lines.push(`${index + 1}. ${placeLine(stop.label, stop.address)}`)
    })
    if (depot && trip.returnToDepot) lines.push(`Rientro: ${placeLine(depot.name, depot.address)}`)
    blocks.push(lines.join('\n'))
  }

  if (input.unassignedStops.length > 0) {
    blocks.push(
      [
        'Tappe senza un giro',
        ...input.unassignedStops.map((stop) => placeLine(stop.label, stop.address)),
      ].join('\n'),
    )
  }

  return [`${trip.name} — ${isoDay(trip.date)}`, ...blocks].join('\n\n')
}
