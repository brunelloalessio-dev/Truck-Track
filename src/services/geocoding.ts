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

/** Un servizio irraggiungibile o una risposta imprevista: distinto da «chiave rifiutata». */
class OrsKeyCheckError extends Error {}

export type OrsKeyStatus = 'valid' | 'invalid'

/**
 * La finestra entro cui due clic su «Verifica» per la stessa chiave condividono l'esito, invece di
 * ripetere la chiamata. Non è il TTL di novanta giorni di `geocode` — quello resterebbe «vero» per
 * mesi, e un pulsante che si chiama «Verifica» deve tornare a controllare davvero, non riraccontare
 * un giudizio vecchio. `cache.ts` non offre un TTL per chiamata, solo per `kind`, e aggiungerne uno
 * nuovo vorrebbe dire toccare l'unione di `ApiCacheEntry.kind` in `src/db/db.ts` — fuori perimetro in
 * questo blocco. La finestra entra invece nella **chiave di cache**: dopo 5 minuti la chiave cambia
 * da sola, la voce vecchia resta lì inerte fino alla prossima potatura e non viene più letta.
 */
const VERIFY_WINDOW_MS = 5 * 60_000

/**
 * Verifica dal vivo se una chiave ORS è accettata dal servizio.
 *
 * Usa lo stesso endpoint di ricerca di `searchOrs`, con la query più economica possibile — una
 * singola parola nota, `size=1` — e pesca dal pool di quota **geocode**: 1000 chiamate al giorno con
 * un limite di 100 al minuto, contro le 2000 al giorno ma solo 40 al minuto di **directions**, il
 * pool che il calcolo degli itinerari usa davvero. Verificare una chiave non deve competere con
 * quella quota.
 *
 * La cache tiene l'esito **per quella chiave esatta e per la finestra di 5 minuti in corso**, non
 * per la query come fa `geocode`: chiavi diverse non si scambiano il verdetto, e un secondo clic
 * dopo la finestra ripete davvero la chiamata invece di riraccontare un esito vecchio. Un servizio
 * irraggiungibile o una risposta imprevista lancia `OrsKeyCheckError` e **non entra in cache** —
 * solo `fetcher()` che restituisce senza lanciare viene memorizzato — quindi il prossimo tentativo
 * ripete la chiamata vera anche dentro la stessa finestra, invece di ripetere per novanta giorni
 * l'esito di un problema temporaneo.
 */
export async function checkOrsApiKey(apiKey: string, signal?: AbortSignal): Promise<OrsKeyStatus> {
  const verifyWindow = Math.floor(Date.now() / VERIFY_WINDOW_MS)
  return cachedFetch<OrsKeyStatus>({
    kind: 'geocode',
    key: hashKey('geocode', `verify|${apiKey}|${verifyWindow}`),
    service: 'ors-geocode',
    minIntervalMs: 200,
    fetcher: async () => {
      const url = new URL('https://api.openrouteservice.org/geocode/search')
      url.searchParams.set('api_key', apiKey)
      url.searchParams.set('text', 'Roma')
      url.searchParams.set('size', '1')
      const response = await fetch(url, { signal })
      if (response.status === 401 || response.status === 403) return 'invalid'
      if (!response.ok) throw new OrsKeyCheckError(`Verifica non riuscita (${response.status})`)
      return 'valid'
    },
  })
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
