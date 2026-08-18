import { cachedFetch, hashKey } from './cache'
import { DETOUR_FACTOR, decodePolyline, haversine, type LngLat } from '@/lib/geo'
import { vehicleType } from '@/entities/vehicleTypes'
import type { RouteProvider, Vehicle } from '@/entities/types'

export interface RouteResult {
  geometry: LngLat[]
  distanceM: number
  durationS: number
  provider: RouteProvider
  /** Distanza e durata di ogni tratta tra tappe consecutive. */
  legs: { distanceM: number; durationS: number }[]
}

export interface RouteOptions {
  avoidTolls?: boolean
  avoidFerries?: boolean
}

/** Vincoli fisici del mezzo, gli unici parametri che cambiano davvero l'itinerario. */
function restrictionsOf(vehicle: Vehicle) {
  return {
    height: vehicle.heightM,
    width: vehicle.widthM,
    length: vehicle.lengthM,
    weight: vehicle.grossWeightT,
    axleload: Number((vehicle.grossWeightT / Math.max(vehicle.axles, 1)).toFixed(2)),
    hazmat: vehicle.hazmat,
  }
}

/**
 * Velocità media di ripiego, usata solo quando il servizio di routing non è disponibile.
 * I mezzi pesanti sono limitati per legge e viaggiano più lenti.
 */
function fallbackSpeedKmh(vehicle: Vehicle): number {
  return vehicleType(vehicle.typeId).routingProfile === 'driving-hgv' ? 62 : 78
}

function estimate(coords: LngLat[], vehicle: Vehicle): RouteResult {
  const speed = fallbackSpeedKmh(vehicle)
  const legs = coords.slice(1).map((point, index) => {
    const distanceM = haversine(coords[index], point) * DETOUR_FACTOR
    return { distanceM, durationS: (distanceM / 1000 / speed) * 3600 }
  })
  return {
    geometry: coords,
    distanceM: legs.reduce((sum, leg) => sum + leg.distanceM, 0),
    durationS: legs.reduce((sum, leg) => sum + leg.durationS, 0),
    provider: 'estimate',
    legs,
  }
}

interface OrsResponse {
  routes?: {
    summary: { distance: number; duration: number }
    geometry: string
    segments: { distance: number; duration: number }[]
  }[]
  error?: { message?: string } | string
}

/**
 * Calcolo itinerario reale.
 *
 * La chiave di cache contiene solo ciò che influenza davvero il risultato: profilo,
 * vincoli fisici del mezzo, opzioni e coordinate arrotondate. Due camion identici che
 * percorrono lo stesso giro consumano quindi una sola chiamata, non due.
 */
export async function calculateRoute(
  coords: LngLat[],
  vehicle: Vehicle,
  options: RouteOptions,
  apiKey?: string,
): Promise<RouteResult> {
  if (coords.length < 2) {
    return { geometry: coords, distanceM: 0, durationS: 0, provider: 'estimate', legs: [] }
  }
  if (!apiKey) return estimate(coords, vehicle)

  const type = vehicleType(vehicle.typeId)
  const profile = type.routingProfile
  const restrictions = restrictionsOf(vehicle)
  const avoid = [
    ...(options.avoidTolls ? ['tollways'] : []),
    ...(options.avoidFerries ? ['ferries'] : []),
  ]
  const rounded = coords.map(([lng, lat]) => [Number(lng.toFixed(5)), Number(lat.toFixed(5))])

  try {
    return await cachedFetch<RouteResult>({
      kind: 'route',
      key: hashKey('route', { profile, restrictions, avoid, rounded }),
      service: 'ors-directions',
      minIntervalMs: 400,
      fetcher: async () => {
        const body: Record<string, unknown> = {
          coordinates: rounded,
          instructions: false,
          units: 'm',
        }
        const opts: Record<string, unknown> = {}
        if (avoid.length > 0) opts.avoid_features = avoid
        if (profile === 'driving-hgv') {
          opts.vehicle_type = 'hgv'
          opts.profile_params = { restrictions }
        }
        if (Object.keys(opts).length > 0) body.options = opts

        const response = await fetch(`https://api.openrouteservice.org/v2/directions/${profile}`, {
          method: 'POST',
          headers: {
            Authorization: apiKey,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(body),
        })

        const data = (await response.json()) as OrsResponse
        if (!response.ok || !data.routes?.length) {
          const message =
            typeof data.error === 'string' ? data.error : (data.error?.message ?? response.status)
          throw new Error(`Calcolo itinerario non riuscito: ${message}`)
        }

        const route = data.routes[0]
        return {
          geometry: decodePolyline(route.geometry),
          distanceM: route.summary.distance,
          durationS: route.summary.duration,
          provider: 'ors' as RouteProvider,
          legs: route.segments.map((s) => ({ distanceM: s.distance, durationS: s.duration })),
        }
      },
    })
  } catch (error) {
    console.warn('[routing] ripiego su stima in linea d\'aria:', error)
    return estimate(coords, vehicle)
  }
}

/**
 * Matrice delle distanze stimata localmente, senza consumare quota.
 *
 * È volutamente approssimata: serve solo a decidere l'ordine delle tappe. Una volta
 * fissato l'ordine, si spende una sola chiamata di rete per il percorso definitivo.
 * Con 20 tappe questo evita 400 chiamate di matrice.
 */
export function estimatedMatrix(points: LngLat[]): number[][] {
  return points.map((from) => points.map((to) => haversine(from, to) * DETOUR_FACTOR))
}
