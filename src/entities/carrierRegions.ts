/**
 * Le regioni italiane, come **identità** di una zona del listino di un vettore — Step 19.
 *
 * **Perché un elenco e non il testo del geocoder così com'è.** I due geocoder del progetto non
 * scrivono la stessa regione nello stesso modo, e lo si vede leggendo il mapping di
 * `src/services/geocoding.ts`:
 *
 * - Nominatim, chiamato con `Accept-Language: it`, mette la regione in `address.state`, ma per le
 *   regioni bilingui restituisce **i due nomi insieme** — «Trentino-Alto Adige/Südtirol», «Valle
 *   d'Aosta / Vallée d'Aoste», «Sardegna/Sardigna»;
 * - OpenRouteService (Pelias, dati di Who's On First) per l'Italia chiama `region` la **provincia**
 *   e `macroregion` la regione, e senza un parametro di lingua può rispondere col nome inglese —
 *   «Tuscany», «Apulia», «Sicily».
 *
 * Confrontati come testo, «Toscana» e «Tuscany» sarebbero due zone diverse e una delle due non
 * avrebbe tariffa. Qui c'è quindi un nome **canonico** per regione e una chiave di confronto che
 * tollera maiuscole, accenti, trattini e la seconda lingua dopo la barra.
 *
 * **Non è una costante tariffaria**: dice quali regioni esistono, non quanto costa spedirci.
 * Il prezzo resta tutto nel listino.
 */

/** Il nome canonico di ogni regione, e gli altri nomi con cui un geocoder può chiamarla. */
const REGIONS: Readonly<Record<string, readonly string[]>> = {
  Abruzzo: [],
  Basilicata: [],
  Calabria: [],
  Campania: [],
  'Emilia-Romagna': [],
  'Friuli-Venezia Giulia': ['Friuli Venezia Giulia'],
  Lazio: ['Latium'],
  Liguria: [],
  Lombardia: ['Lombardy'],
  Marche: ['The Marches'],
  Molise: [],
  Piemonte: ['Piedmont'],
  Puglia: ['Apulia'],
  Sardegna: ['Sardinia'],
  Sicilia: ['Sicily'],
  Toscana: ['Tuscany'],
  'Trentino-Alto Adige': ['Trentino-South Tyrol', 'Trentino Alto Adige'],
  Umbria: [],
  "Valle d'Aosta": ['Aosta Valley'],
  Veneto: [],
}

/** I nomi canonici, in ordine alfabetico: è l'elenco da cui un menu di scelta parte. */
export const ITALIAN_REGIONS: readonly string[] = Object.keys(REGIONS).sort((a, b) =>
  a.localeCompare(b, 'it'),
)

/**
 * La chiave con cui due scritture della stessa regione si riconoscono: minuscole, senza diacritici,
 * solo lettere, e **solo la parte prima della barra** — la seconda lingua di una regione bilingue
 * non aggiunge niente e non coincide mai con la prima.
 */
export function regionKey(raw: string): string {
  return (raw.split('/')[0] ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '')
}

const CANONICAL_BY_KEY: ReadonlyMap<string, string> = new Map(
  Object.entries(REGIONS).flatMap(([canonical, aliases]) =>
    [canonical, ...aliases].map((name) => [regionKey(name), canonical] as const),
  ),
)

/**
 * Il nome canonico della regione, oppure `undefined` se il testo non ne nomina una.
 *
 * **`undefined` e non il testo ricevuto**, ed è la differenza che conta: una provincia — «Firenze»,
 * che Pelias mette in `region` — salvata come regione non troverebbe mai una zona, e il confronto
 * direbbe «zona mancante» su un luogo che ha invece una regione sbagliata. Senza regione, invece,
 * la schermata la chiede a mano: un luogo senza regione non deve dare una tariffa inventata.
 */
export function canonicalRegion(raw: string | undefined | null): string | undefined {
  if (!raw) return undefined
  const key = regionKey(raw)
  return key === '' ? undefined : CANONICAL_BY_KEY.get(key)
}
