import { apiCacheRepo, apiUsageRepo } from '@/db/repositories'

/**
 * Risparmio quota sui servizi esterni a chiamate limitate.
 *
 * Tre livelli, in ordine di costo crescente:
 *   1. deduplica delle richieste identiche già in volo (costo zero)
 *   2. cache persistente su IndexedDB, che sopravvive al ricaricamento (costo zero)
 *   3. chiamata di rete vera, limitata in frequenza e conteggiata
 *
 * Ogni chiamata evitata è quota che resta disponibile per domani.
 */

const TTL = {
  geocode: 90 * 24 * 3600_000,
  reverse: 90 * 24 * 3600_000,
  route: 30 * 24 * 3600_000,
  matrix: 30 * 24 * 3600_000,
} as const

export type CacheKind = keyof typeof TTL

/** Hash stabile e compatto di un oggetto, usato come chiave di cache. */
export function hashKey(kind: CacheKind, input: unknown): string {
  const text = typeof input === 'string' ? input : JSON.stringify(input)
  let h1 = 0x811c9dc5
  let h2 = 0x01000193
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 0x01000193)
    h2 = Math.imul(h2 + c, 0x85ebca6b) ^ (h2 >>> 13)
  }
  const hex = (n: number) => (n >>> 0).toString(36)
  return `${kind}:${hex(h1)}${hex(h2)}`
}

const inFlight = new Map<string, Promise<unknown>>()

/**
 * I contatori di quota si scrivono se si può, e se non si può non lo sa nessuno.
 *
 * Il `catch` non è una svista ed è nato con il gestore globale delle promesse rifiutate: senza,
 * un contatore che non si scrive diventerebbe una notifica d'errore in faccia all'utente, per un
 * numero che serve solo a dire quanta quota si è risparmiata. Le scritture che l'utente vede
 * passano invece tutte da `showError`.
 */
function bestEffort(work: Promise<unknown>): void {
  void work.catch(() => undefined)
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

async function bumpUsage(service: string, field: 'calls' | 'cacheHits') {
  const day = today()
  const key = `${day}#${service}`
  const current = await apiUsageRepo.get(key)
  await apiUsageRepo.put({
    day: key,
    service,
    calls: (current?.calls ?? 0) + (field === 'calls' ? 1 : 0),
    cacheHits: (current?.cacheHits ?? 0) + (field === 'cacheHits' ? 1 : 0),
  })
}

export interface UsageSummary {
  service: string
  calls: number
  cacheHits: number
}

export async function usageToday(): Promise<UsageSummary[]> {
  const prefix = today()
  const rows = await apiUsageRepo.list()
  return rows
    .filter((r) => r.day.startsWith(prefix))
    .map(({ service, calls, cacheHits }) => ({ service, calls, cacheHits }))
}

export async function usageTotals(): Promise<UsageSummary> {
  const rows = await usageToday()
  return rows.reduce(
    (acc, r) => ({
      service: 'totale',
      calls: acc.calls + r.calls,
      cacheHits: acc.cacheHits + r.cacheHits,
    }),
    { service: 'totale', calls: 0, cacheHits: 0 },
  )
}

/** Limitatore di frequenza: rispetta l'intervallo minimo tra due chiamate allo stesso servizio. */
const lastCallAt = new Map<string, number>()
const queues = new Map<string, Promise<void>>()

function throttle(service: string, minIntervalMs: number): Promise<void> {
  const previous = queues.get(service) ?? Promise.resolve()
  const next = previous.then(async () => {
    const last = lastCallAt.get(service) ?? 0
    const wait = last + minIntervalMs - Date.now()
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait))
    lastCallAt.set(service, Date.now())
  })
  queues.set(service, next)
  return next
}

export interface CachedFetchOptions<T> {
  kind: CacheKind
  key: string
  service: string
  minIntervalMs?: number
  fetcher: () => Promise<T>
}

/**
 * Restituisce il valore dalla cache se disponibile, altrimenti esegue la chiamata
 * vera rispettando il limitatore di frequenza e memorizza il risultato.
 */
export async function cachedFetch<T>({
  kind,
  key,
  service,
  minIntervalMs = 0,
  fetcher,
}: CachedFetchOptions<T>): Promise<T> {
  const entry = await apiCacheRepo.get(key)
  if (entry && entry.expiresAt > Date.now()) {
    bestEffort(apiCacheRepo.countHit(key, entry.hits + 1))
    bestEffort(bumpUsage(service, 'cacheHits'))
    return entry.payload as T
  }

  const pending = inFlight.get(key)
  if (pending) {
    bestEffort(bumpUsage(service, 'cacheHits'))
    return pending as Promise<T>
  }

  const promise = (async () => {
    if (minIntervalMs > 0) await throttle(service, minIntervalMs)
    const payload = await fetcher()
    await apiCacheRepo.put({
      key,
      kind,
      payload,
      createdAt: Date.now(),
      expiresAt: Date.now() + TTL[kind],
      hits: 0,
    })
    bestEffort(bumpUsage(service, 'calls'))
    return payload
  })()

  inFlight.set(key, promise)
  try {
    return await promise
  } finally {
    inFlight.delete(key)
  }
}

export async function cacheStats() {
  const all = await apiCacheRepo.list()
  const byKind: Record<string, number> = {}
  let savedCalls = 0
  for (const entry of all) {
    byKind[entry.kind] = (byKind[entry.kind] ?? 0) + 1
    savedCalls += entry.hits
  }
  return { entries: all.length, byKind, savedCalls }
}

export async function clearCache(kind?: CacheKind) {
  if (kind) await apiCacheRepo.clearKind(kind)
  else await apiCacheRepo.clear()
}

/** Rimuove le voci scadute. Da eseguire all'avvio. */
export async function pruneCache() {
  await apiCacheRepo.removeExpired(Date.now())
}
