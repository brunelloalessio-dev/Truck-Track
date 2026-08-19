import { cachedFetch, hashKey } from './cache'
import { estimatedDurationS } from './travelEstimate'
import { DETOUR_FACTOR, decodePolyline, haversine, type LngLat } from '@/lib/geo'
import { vehicleType } from '@/entities/vehicleTypes'
import type { RouteFallbackReason, RouteProvider, Vehicle } from '@/entities/types'

export interface RouteResult {
  geometry: LngLat[]
  distanceM: number
  durationS: number
  provider: RouteProvider
  /** Distanza e durata di ogni tratta tra tappe consecutive. */
  legs: { distanceM: number; durationS: number }[]
  /** Perché `provider` è `'estimate'`. Assente su un percorso reale. */
  fallbackReason?: RouteFallbackReason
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
 * Il ripiego in linea d'aria. La velocità media sta in `travelEstimate.ts` da quando ha un secondo
 * lettore — la ripartizione fra i mezzi, che stima la durata di un piano prima che un percorso
 * esista: due velocità medie per la stessa strada sarebbero due durate diverse per lo stesso giro.
 *
 * `fallbackReason` arriva già deciso da chi chiama: qui non si indovina nulla, si registra solo il
 * motivo per cui si è arrivati a questo ramo.
 */
function estimate(
  coords: LngLat[],
  vehicle: Vehicle,
  fallbackReason?: RouteFallbackReason,
): RouteResult {
  const profile = vehicleType(vehicle.typeId).routingProfile
  const legs = coords.slice(1).map((point, index) => {
    const distanceM = haversine(coords[index], point) * DETOUR_FACTOR
    return { distanceM, durationS: estimatedDurationS(distanceM, profile) }
  })
  return {
    geometry: coords,
    distanceM: legs.reduce((sum, leg) => sum + leg.distanceM, 0),
    durationS: legs.reduce((sum, leg) => sum + leg.durationS, 0),
    provider: 'estimate',
    legs,
    fallbackReason,
  }
}

interface OrsResponse {
  routes?: {
    summary: { distance: number; duration: number }
    geometry: string
    segments: { distance: number; duration: number }[]
  }[]
  error?: { message?: string; code?: number } | string
}

/**
 * L'errore che il fetcher solleva porta già con sé **perché** si è arrivati al ripiego — deciso
 * qui, dove si conoscono status HTTP e corpo della risposta, e non ricostruito a valle nel `catch`
 * generale, che a quel punto ha solo un `Error` anonimo.
 *
 * Codici verificati sulla documentazione ufficiale ORS: **429** è lo status HTTP standard di
 * rate-limit; **2009** («Route could not be found between locations») e **2010** («Point was not
 * found») sono i codici applicativi che dicono che il servizio ha risposto correttamente ma per
 * quel mezzo, con quei vincoli, un percorso non esiste — non un guasto, una risposta di dominio.
 */
class RouteFetchError extends Error {
  constructor(
    message: string,
    readonly reason: RouteFallbackReason,
  ) {
    super(message)
  }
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
  if (!apiKey) return estimate(coords, vehicle, 'no_api_key')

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
          // ORS non include affatto `segments` nella risposta quando questo è `false` — non solo
          // gli step di navigazione. Serve `true` perché `legs` (sotto) esiste.
          instructions: true,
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
          if (response.status === 429) {
            throw new RouteFetchError(
              `Calcolo itinerario non riuscito: ${message}`,
              'quota_exceeded',
            )
          }
          const code = typeof data.error === 'object' ? data.error.code : undefined
          const reason: RouteFallbackReason =
            code === 2009 || code === 2010 ? 'no_route_for_vehicle' : 'service_unreachable'
          throw new RouteFetchError(`Calcolo itinerario non riuscito: ${message}`, reason)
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
    console.warn("[routing] ripiego su stima in linea d'aria:", error)
    // `fetch()` che lancia (rete irraggiungibile, offline) arriva qui come `TypeError`, non come
    // `RouteFetchError`: non è mai stato categorizzato perché non è mai arrivata una risposta HTTP
    // da leggere. Stessa sorte per qualunque eccezione imprevista: il ripiego sicuro è
    // 'service_unreachable', non un'invenzione più specifica.
    const reason: RouteFallbackReason =
      error instanceof RouteFetchError ? error.reason : 'service_unreachable'
    return estimate(coords, vehicle, reason)
  }
}
