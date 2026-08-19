/**
 * Cache dei risultati aggregati dei report — [D38](../../docs/work-plan/00-decisioni-tecniche.md).
 *
 * Memorizza per **identità di riferimento**, non per hash di contenuto. `Stop` non porta
 * `updatedAt` — nessuna tabella coinvolta lo garantisce su tutte le righe — quindi un hash corretto
 * dovrebbe serializzare ogni campo di ogni tappa a ogni chiamata: un lavoro dello stesso ordine di
 * grandezza di quello che dovrebbe risparmiare, sui volumi di dati di oggi.
 *
 * **Perché l'identità del riferimento basta.** `useLiveQuery` è costruito su `useState`: senza una
 * notifica di scrittura sulla tabella osservata, il querier non gira di nuovo e l'hook restituisce
 * lo stesso oggetto della volta precedente. Due render con lo stesso riferimento hanno quindi per
 * costruzione lo stesso contenuto — non è un'euristica, è la garanzia che il pattern subscribe-then-
 * `useState` offre sempre.
 *
 * **Dove sta davvero il beneficio, corretto dopo la revisione del `critic`.** Non è il cambio di
 * filtro: `useReportData` filtra `summaries` già calcolati con un `.filter()` a valle, che non
 * tocca mai `summarizeTrip` una seconda volta — con o senza questa cache. Il beneficio reale è
 * l'**aggiunta di un viaggio**: `useTripSummaries` ricalcola l'intero elenco quando `trips` cambia
 * riferimento, e senza questa cache un nuovo viaggio ricalcolerebbe da zero anche i riepiloghi di
 * tutti quelli già visti. `MAX_ENTRIES` è dimensionato sulla stessa cifra dichiarata altrove nel
 * progetto — poche centinaia di viaggi per azienda — non su un multiplo arbitrario.
 */

const tagOf = new WeakMap<object, number>()
let nextTag = 1

/** Un id stabile per un riferimento di array, senza guardarne il contenuto. */
export function refTag(value: object): number {
  let t = tagOf.get(value)
  if (t === undefined) {
    t = nextTag++
    tagOf.set(value, t)
  }
  return t
}

const MAX_ENTRIES = 512
const store = new Map<string, unknown>()

/**
 * Restituisce il valore già calcolato per questa chiave, o lo calcola e lo memorizza.
 *
 * La chiave è costruita da chi chiama con `refTag` sui riferimenti che contano: due chiamate con
 * gli stessi tag ottengono lo stesso valore senza rieseguire `compute`. La mappa ha un tetto
 * dimensionale — non un TTL, perché qui non c'è una scadenza temporale, solo riferimenti che
 * cambiano quando i dati cambiano — e sfratta la voce più vecchia quando lo supera, così una
 * sessione lunga con molti cambi di filtro non cresce senza limite.
 */
export function memoize<T>(keyParts: (string | number)[], compute: () => T): T {
  const key = keyParts.join('|')
  if (store.has(key)) return store.get(key) as T

  const value = compute()
  if (store.size >= MAX_ENTRIES) {
    const oldest = store.keys().next().value
    if (oldest !== undefined) store.delete(oldest)
  }
  store.set(key, value)
  return value
}
