import { db, type ApiCacheEntry, type ApiUsageEntry } from './db'

/**
 * Cache e conteggio delle chiamate ai servizi esterni a quota limitata.
 *
 * Non sono dati di dominio: sono l'infrastruttura che fa rispettare H5. Vivono qui perché è
 * qui che sta Dexie, ma il modulo che li usa resta `src/services/cache.ts` — spostare *quello*
 * dentro `src/db/` ne farebbe un modulo di database che sa di HTTP, e H5 ne fa invece il punto
 * obbligato di ogni chiamata verso l'esterno.
 */
export const apiCacheRepo = {
  get: (key: string) => db.apiCache.get(key),
  put: (entry: ApiCacheEntry) => db.apiCache.put(entry),
  /**
   * Registra un accesso servito dalla cache: è il numero che dice quanta quota si è risparmiata.
   *
   * Il conteggio arriva già incrementato da chi chiama, quindi due richieste concorrenti sulla
   * stessa chiave possono leggere lo stesso valore e perdere un hit. È accettato: `hits` è un
   * indicatore di quota risparmiata mostrato nelle impostazioni, non un dato di dominio. Se un
   * domani dovesse diventare esatto, la forma giusta è `modify` di Dexie, che incrementa dentro
   * la transazione — e cambia questa firma.
   */
  countHit: (key: string, hits: number) => db.apiCache.update(key, { hits }),
  list: () => db.apiCache.toArray(),
  clear: () => db.apiCache.clear(),
  clearKind: (kind: ApiCacheEntry['kind']) => db.apiCache.where('kind').equals(kind).delete(),
  /** Rimuove le voci già scadute alla data indicata. */
  removeExpired: (now: number) => db.apiCache.where('expiresAt').below(now).delete(),
}

export const apiUsageRepo = {
  /** La chiave è composita — giorno e servizio insieme — non il solo giorno. */
  get: (key: string) => db.apiUsage.get(key),
  put: (entry: ApiUsageEntry) => db.apiUsage.put(entry),
  list: () => db.apiUsage.toArray(),
}
