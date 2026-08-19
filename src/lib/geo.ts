export type LngLat = [number, number]

const EARTH_RADIUS_M = 6_371_000

/** Distanza in linea d'aria tra due punti, in metri. */
export function haversine(a: LngLat, b: LngLat): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(b[1] - a[1])
  const dLng = toRad(b[0] - a[0])
  const lat1 = toRad(a[1])
  const lat2 = toRad(b[1])
  const h = Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2)
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h))
}

/**
 * Fattore di detour: la strada reale è più lunga della linea d'aria.
 * Usato solo nella stima di ripiego, quando il servizio di routing non è disponibile.
 */
export const DETOUR_FACTOR = 1.32

/**
 * Matrice delle distanze stimata localmente, senza consumare quota.
 *
 * È volutamente approssimata: serve a decidere l'ordine delle tappe e a ripartirle fra i mezzi.
 * Una volta fissato l'ordine si spende una sola chiamata di rete per il percorso definitivo — con
 * venti tappe questo evita quattrocento voci di matrice.
 *
 * **Sta qui e non più in `src/services/routing.ts`**, ed è il blocco 6 a spostarla: è geometria
 * pura, e finché viveva accanto al client di OpenRouteService chi la importava si portava dietro
 * `cache.ts` e quindi Dexie. Cioè: le due funzioni di dominio che la usano — l'ordinamento e la
 * ripartizione — importavano il database per una formula che non lo tocca (S3).
 */
export function estimatedMatrix(points: LngLat[]): number[][] {
  return points.map((from) => points.map((to) => haversine(from, to) * DETOUR_FACTOR))
}

/**
 * Lunghezza stimata di un percorso che tocca i punti nell'ordine dato.
 *
 * Il giro **non si chiude da solo**: chi rientra alla sede rimette la sede in coda all'elenco. È la
 * stessa forma con cui il pianificatore costruisce le coordinate da mandare al calcolo
 * dell'itinerario, e tenerla uguale è ciò che rende confrontabili la stima e il percorso vero.
 */
export function pathLengthM(points: LngLat[]): number {
  let total = 0
  for (let i = 0; i < points.length - 1; i++) total += haversine(points[i], points[i + 1])
  return total * DETOUR_FACTOR
}

export function boundsOf(points: LngLat[]): [LngLat, LngLat] | null {
  if (points.length === 0) return null
  let minLng = points[0][0]
  let minLat = points[0][1]
  let maxLng = minLng
  let maxLat = minLat
  for (const [lng, lat] of points) {
    if (lng < minLng) minLng = lng
    if (lng > maxLng) maxLng = lng
    if (lat < minLat) minLat = lat
    if (lat > maxLat) maxLat = lat
  }
  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ]
}

/** Decodifica una polilinea codificata (formato Google/ORS). */
export function decodePolyline(encoded: string, precision = 5): LngLat[] {
  const factor = 10 ** precision
  const coords: LngLat[] = []
  let index = 0
  let lat = 0
  let lng = 0

  while (index < encoded.length) {
    let result = 0
    let shift = 0
    let byte: number
    do {
      byte = encoded.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)
    lat += result & 1 ? ~(result >> 1) : result >> 1

    result = 0
    shift = 0
    do {
      byte = encoded.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)
    lng += result & 1 ? ~(result >> 1) : result >> 1

    coords.push([lng / factor, lat / factor])
  }
  return coords
}
