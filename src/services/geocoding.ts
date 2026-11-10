import { cachedFetch, hashKey } from './cache'
import { canonicalRegion } from '@/entities/carrierRegions'

export interface GeoResult {
  label: string
  address: string
  lng: number
  lat: number
  source: 'ors' | 'nominatim'
  /**
   * La regione **canonica** di `carrierRegions.ts`, per la zona del vettore (Step 19). Assente
   * quando il servizio non la dice, o dice qualcosa che non è una regione: si sceglie a mano.
   */
  region?: string
}

/**
 * **La forma del risultato entra nella chiave di cache.** `cachedFetch` conserva il risultato
 * **già trasformato** in `GeoResult`, non la risposta del servizio: le voci scritte prima che
 * esistesse `region` non l'avranno mai, e resterebbero così per i novanta giorni della cache.
 * Cambiando la chiave si paga una richiesta in più per ogni ricerca già fatta, una volta sola; senza,
 * un luogo cercato la settimana scorsa direbbe «regione non nota» a un geocoder che la conosce.
 * Si cambia ogni volta che `GeoResult` guadagna un campo che il servizio sa riempire.
 */
const GEO_RESULT_SHAPE = 'r2'

/**
 * La regione nella risposta di OpenRouteService. Pelias, sui dati di Who's On First, per l'Italia
 * chiama **`region` la provincia** («Firenze») e **`macroregion` la regione** («Toscana»): si legge
 * la seconda, e la prima solo se è davvero una regione — `canonicalRegion` respinge le province.
 */
export function regionFromOrs(properties: OrsFeature['properties']): string | undefined {
  return canonicalRegion(properties.macroregion) ?? canonicalRegion(properties.region)
}

/**
 * La regione nella risposta di Nominatim: `address.state`, che per le regioni bilingui porta i
 * due nomi insieme («Trentino-Alto Adige/Südtirol») e che `canonicalRegion` riconduce a uno.
 */
export function regionFromNominatim(address: NominatimItem['address']): string | undefined {
  return canonicalRegion(address?.state)
}

/** Normalizzazione della query: "Via Roma 1,  MILANO " e "via roma 1, milano" condividono la cache. */
function normalizeQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[,;]+/g, ',')
}

export interface OrsFeature {
  geometry: { coordinates: [number, number] }
  properties: {
    name?: string
    label?: string
    locality?: string
    region?: string
    macroregion?: string
  }
}

/**
 * **Dove si sta cercando**, per far salire in cima i risultati vicini senza escludere nessuno.
 *
 * Un'azienda regionale che scrive «Via Roma 12» vuole quella vicino alla propria sede, non la prima
 * d'Italia. È una **preferenza e non un filtro**: un indirizzo lontano resta fra i risultati, solo
 * più in basso. Le coordinate si arrotondano a 0,1° (circa 11 km) **prima** di partire e **nella chiave
 * di cache**, così due ricerche dalla stessa sede condividono la risposta e il parametro che influenza
 * il risultato è quello che sta nella chiave — regola di `src/services/cache.ts`.
 */
export interface SearchBias {
  lng: number
  lat: number
}

/** L'ampiezza, in gradi per lato, della zona preferita da Nominatim: circa 110 km. */
const NOMINATIM_BIAS_DEGREES = 1

function roundedBias(near?: SearchBias): SearchBias | undefined {
  if (!near || !Number.isFinite(near.lng) || !Number.isFinite(near.lat)) return undefined
  return { lng: Math.round(near.lng * 10) / 10, lat: Math.round(near.lat * 10) / 10 }
}

async function searchOrs(query: string, apiKey: string, near?: SearchBias): Promise<GeoResult[]> {
  const url = new URL('https://api.openrouteservice.org/geocode/search')
  url.searchParams.set('api_key', apiKey)
  url.searchParams.set('text', query)
  url.searchParams.set('size', '6')
  url.searchParams.set('boundary.country', 'IT')
  // Pelias: `focus.point` ordina per vicinanza, non esclude. Un parametro non riconosciuto sarebbe
  // ignorato in silenzio — **non verificato su una risposta reale**, come la regione (D43).
  if (near) {
    url.searchParams.set('focus.point.lon', String(near.lng))
    url.searchParams.set('focus.point.lat', String(near.lat))
  }

  const response = await fetch(url)
  if (!response.ok) throw new Error(`Geocoding non riuscito (${response.status})`)
  const data = (await response.json()) as { features: OrsFeature[] }
  return (data.features ?? []).map((f) => ({
    label: f.properties.name ?? f.properties.label ?? query,
    address: f.properties.label ?? '',
    lng: f.geometry.coordinates[0],
    lat: f.geometry.coordinates[1],
    source: 'ors' as const,
    region: regionFromOrs(f.properties),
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

export interface NominatimItem {
  display_name: string
  name?: string
  lon: string
  lat: string
  /** Presente solo con `addressdetails=1`, che la ricerca chiede e l'inverso riceve di suo. */
  address?: { state?: string }
}

async function searchNominatim(query: string, near?: SearchBias): Promise<GeoResult[]> {
  const url = new URL('https://nominatim.openstreetmap.org/search')
  url.searchParams.set('format', 'jsonv2')
  url.searchParams.set('q', query)
  url.searchParams.set('limit', '6')
  url.searchParams.set('countrycodes', 'it')
  url.searchParams.set('addressdetails', '1')
  // `viewbox` senza `bounded=1` è una preferenza: i risultati fuori dal riquadro restano, più in basso.
  if (near) {
    const d = NOMINATIM_BIAS_DEGREES
    url.searchParams.set(
      'viewbox',
      `${near.lng - d},${near.lat + d},${near.lng + d},${near.lat - d}`,
    )
  }

  const response = await fetch(url, { headers: { 'Accept-Language': 'it' } })
  if (!response.ok) throw new Error(`Geocoding non riuscito (${response.status})`)
  const data = (await response.json()) as NominatimItem[]
  return data.map((item) => ({
    label: item.name || item.display_name.split(',')[0],
    address: item.display_name,
    lng: Number(item.lon),
    lat: Number(item.lat),
    source: 'nominatim' as const,
    region: regionFromNominatim(item.address),
  }))
}

/**
 * Ricerca indirizzo. Usa OpenRouteService se è configurata una chiave API,
 * altrimenti Nominatim, così l'applicazione è utilizzabile anche senza configurazione.
 */
export async function geocode(
  query: string,
  apiKey?: string,
  nearPoint?: SearchBias,
): Promise<GeoResult[]> {
  const normalized = normalizeQuery(query)
  if (normalized.length < 3) return []
  const near = roundedBias(nearPoint)

  const service = apiKey ? 'ors-geocode' : 'nominatim'
  return cachedFetch<GeoResult[]>({
    kind: 'geocode',
    key: hashKey(
      'geocode',
      `${service}|${GEO_RESULT_SHAPE}|${normalized}${near ? `|near:${near.lat},${near.lng}` : ''}`,
    ),
    service,
    // Nominatim richiede al massimo una richiesta al secondo.
    minIntervalMs: apiKey ? 200 : 1100,
    fetcher: () =>
      apiKey ? searchOrs(normalized, apiKey, near) : searchNominatim(normalized, near),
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
    key: hashKey('reverse', `${service}|${GEO_RESULT_SHAPE}|${rLng},${rLat}`),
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
          region: regionFromOrs(f.properties),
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
          region: regionFromNominatim(item.address),
        },
      ]
    },
  })

  return results[0] ?? null
}
