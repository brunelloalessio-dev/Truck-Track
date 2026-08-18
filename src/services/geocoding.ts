import { cachedFetch, hashKey } from './cache'

export interface GeoResult {
  label: string
  address: string
  lng: number
  lat: number
  source: 'ors' | 'nominatim'
}

/** Normalizzazione della query: "Via Roma 1,  MILANO " e "via roma 1, milano" condividono la cache. */
function normalizeQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[,;]+/g, ',')
}

interface OrsFeature {
  geometry: { coordinates: [number, number] }
  properties: { name?: string; label?: string; locality?: string; region?: string }
}

async function searchOrs(query: string, apiKey: string): Promise<GeoResult[]> {
  const url = new URL('https://api.openrouteservice.org/geocode/search')
  url.searchParams.set('api_key', apiKey)
  url.searchParams.set('text', query)
  url.searchParams.set('size', '6')
  url.searchParams.set('boundary.country', 'IT')

  const response = await fetch(url)
  if (!response.ok) throw new Error(`Geocoding non riuscito (${response.status})`)
  const data = (await response.json()) as { features: OrsFeature[] }
  return (data.features ?? []).map((f) => ({
    label: f.properties.name ?? f.properties.label ?? query,
    address: f.properties.label ?? '',
    lng: f.geometry.coordinates[0],
    lat: f.geometry.coordinates[1],
    source: 'ors' as const,
  }))
}

interface NominatimItem {
  display_name: string
  name?: string
  lon: string
  lat: string
}

async function searchNominatim(query: string): Promise<GeoResult[]> {
  const url = new URL('https://nominatim.openstreetmap.org/search')
  url.searchParams.set('format', 'jsonv2')
  url.searchParams.set('q', query)
  url.searchParams.set('limit', '6')
  url.searchParams.set('countrycodes', 'it')
  url.searchParams.set('addressdetails', '0')

  const response = await fetch(url, { headers: { 'Accept-Language': 'it' } })
  if (!response.ok) throw new Error(`Geocoding non riuscito (${response.status})`)
  const data = (await response.json()) as NominatimItem[]
  return data.map((item) => ({
    label: item.name || item.display_name.split(',')[0],
    address: item.display_name,
    lng: Number(item.lon),
    lat: Number(item.lat),
    source: 'nominatim' as const,
  }))
}

/**
 * Ricerca indirizzo. Usa OpenRouteService se è configurata una chiave API,
 * altrimenti Nominatim, così l'applicazione è utilizzabile anche senza configurazione.
 */
export async function geocode(query: string, apiKey?: string): Promise<GeoResult[]> {
  const normalized = normalizeQuery(query)
  if (normalized.length < 3) return []

  const service = apiKey ? 'ors-geocode' : 'nominatim'
  return cachedFetch<GeoResult[]>({
    kind: 'geocode',
    key: hashKey('geocode', `${service}|${normalized}`),
    service,
    // Nominatim richiede al massimo una richiesta al secondo.
    minIntervalMs: apiKey ? 200 : 1100,
    fetcher: () => (apiKey ? searchOrs(normalized, apiKey) : searchNominatim(normalized)),
  })
}

/** Geocoding inverso. Le coordinate sono arrotondate a ~11 m per aumentare i riusi di cache. */
export async function reverseGeocode(
  lng: number,
  lat: number,
  apiKey?: string,
): Promise<GeoResult | null> {
  const rLng = Number(lng.toFixed(4))
  const rLat = Number(lat.toFixed(4))
  const service = apiKey ? 'ors-reverse' : 'nominatim'

  const results = await cachedFetch<GeoResult[]>({
    kind: 'reverse',
    key: hashKey('reverse', `${service}|${rLng},${rLat}`),
    service,
    minIntervalMs: apiKey ? 200 : 1100,
    fetcher: async () => {
      if (apiKey) {
        const url = new URL('https://api.openrouteservice.org/geocode/reverse')
        url.searchParams.set('api_key', apiKey)
        url.searchParams.set('point.lon', String(rLng))
        url.searchParams.set('point.lat', String(rLat))
        url.searchParams.set('size', '1')
        const response = await fetch(url)
        if (!response.ok) throw new Error(`Geocoding inverso non riuscito (${response.status})`)
        const data = (await response.json()) as { features: OrsFeature[] }
        return (data.features ?? []).map((f) => ({
          label: f.properties.name ?? '',
          address: f.properties.label ?? '',
          lng: f.geometry.coordinates[0],
          lat: f.geometry.coordinates[1],
          source: 'ors' as const,
        }))
      }
      const url = new URL('https://nominatim.openstreetmap.org/reverse')
      url.searchParams.set('format', 'jsonv2')
      url.searchParams.set('lon', String(rLng))
      url.searchParams.set('lat', String(rLat))
      const response = await fetch(url, { headers: { 'Accept-Language': 'it' } })
      if (!response.ok) throw new Error(`Geocoding inverso non riuscito (${response.status})`)
      const item = (await response.json()) as NominatimItem
      return [
        {
          label: item.name || item.display_name?.split(',')[0] || 'Posizione',
          address: item.display_name ?? '',
          lng: rLng,
          lat: rLat,
          source: 'nominatim' as const,
        },
      ]
    },
  })

  return results[0] ?? null
}
