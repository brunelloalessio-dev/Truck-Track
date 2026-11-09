/**
 * Con chi può parlare la pagina. È la **terza** rete dopo il contesto isolato e la navigazione
 * limitata: se un giorno uno script che non è il nostro entrasse nella pagina, la CSP gli impedisce
 * di caricare altro codice, di aprire una connessione verso un indirizzo qualunque o di portare
 * fuori i dati dell'archivio. Si manda come intestazione delle sole risposte HTML di `app://`
 * (`electron/protocol.ts`): in sviluppo la pagina la serve Vite, che per il ricaricamento a caldo
 * vuole script in linea e una connessione `ws:`, e la CSP non c'è.
 *
 * **Gli host sono quelli che il codice usa davvero**, e un test li rilegge da `src/`:
 * - `basemaps.cartocdn.com` — lo stile della mappa (`src/components/MapView.tsx`); il file di stile
 *   rimanda a tasselli, caratteri e sprite su sottodomini, quindi serve anche il jolly `*.`: sono
 *   nel JSON remoto e nessun test su `src/` può vederli;
 * - `api.openrouteservice.org` — itinerari, matrice e geocoding (`src/services/routing.ts`,
 *   `geocoding.ts`);
 * - `nominatim.openstreetmap.org` — geocoding inverso (`src/services/geocoding.ts`).
 *
 * **La sola deroga è `style-src 'unsafe-inline'`**: `sonner` e MapLibre aggiungono elementi `<style>`
 * alla pagina, e React scrive attributi `style`. Non c'è `'unsafe-eval'`, e nessun carattere jolly
 * che non sia un sottodominio di un host dichiarato.
 */
export const TILE_HOSTS: readonly string[] = [
  'https://basemaps.cartocdn.com',
  'https://*.basemaps.cartocdn.com',
]

/** Gli indirizzi a cui la pagina può connettersi: fetch, XHR, tasselli. */
export const CONNECT_SOURCES: readonly string[] = [
  "'self'",
  ...TILE_HOSTS,
  'https://api.openrouteservice.org',
  'https://nominatim.openstreetmap.org',
]

export function buildContentSecurityPolicy(): string {
  const directives: Record<string, readonly string[]> = {
    'default-src': ["'self'"],
    'script-src': ["'self'"],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:', ...TILE_HOSTS],
    'font-src': ["'self'", 'data:'],
    'connect-src': CONNECT_SOURCES,
    // MapLibre costruisce i propri worker da un `blob:`.
    'worker-src': ['blob:'],
    'child-src': ['blob:'],
    'object-src': ["'none'"],
    'frame-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  }
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(' ')}`)
    .join('; ')
}
