/**
 * Un valore tipizzato conservato fuori dall'archivio di dominio, in `localStorage`.
 *
 * Esiste per una ragione sola, e vale la pena scriverla: ciò che passa di qui **non entra nel
 * file di backup**, perché il backup esporta le tabelle Dexie e nient'altro. È l'esclusione per
 * costruzione di cui parla il blocco 2 bis: non una lista di campi da ricordare, ma un posto
 * diverso in cui mettere le cose che nel file non devono finire.
 *
 * Quello che *non* è: un posto più sicuro. Uno script della stessa origine legge `localStorage`
 * esattamente come legge IndexedDB, e uno sfratto del browser porta via l'uno e l'altro insieme —
 * la granularità è l'origine intera ([D27](../../docs/work-plan/00-decisioni-tecniche.md)).
 * Perdere la chiave di un servizio insieme all'archivio è però coerente: senza archivio non c'è
 * nulla da calcolare.
 *
 * Quando `localStorage` non è utilizzabile — navigazione privata su alcuni browser, conservazione
 * disattivata dall'utente — il valore resta in memoria: la sessione funziona, ma non sopravvive
 * al ricaricamento. È l'unico comportamento onesto: rifiutarsi di funzionare sarebbe peggio, e
 * fingere di aver scritto anche.
 */

export interface LocalValue<T> {
  /** Ultimo valore noto. Restituisce sempre lo stesso riferimento finché nessuno scrive. */
  get(): T
  set(value: T): void
  /** Notifica ogni cambiamento, comprese le scritture fatte da un'altra scheda. */
  subscribe(listener: () => void): () => void
}

export interface LocalValueOptions<T> {
  key: string
  /** Interpreta ciò che è scritto. Riceve `null` quando la voce non esiste. */
  parse: (raw: string | null) => T
  /** Restituisce `null` per cancellare la voce invece di scriverci una stringa vuota. */
  serialize: (value: T) => string | null
}

/**
 * Copia in memoria: è ciò che tiene in piedi la sessione quando la scrittura non è permessa.
 * Viene letta soltanto quando `localStorage` non è utilizzabile, altrimenti la sorgente resta
 * una sola — e due schede aperte continuano a vedere lo stesso valore.
 */
const fallback = new Map<string, string | null>()
let usable = true

function storage(): Storage | undefined {
  try {
    return globalThis.localStorage
  } catch {
    // Alcuni browser non restituiscono `undefined`: lanciano al solo accesso alla proprietà.
    return undefined
  }
}

function readRaw(key: string): string | null {
  if (usable) {
    try {
      const store = storage()
      if (store) return store.getItem(key)
      usable = false
    } catch {
      usable = false
    }
  }
  return fallback.get(key) ?? null
}

function writeRaw(key: string, raw: string | null): void {
  fallback.set(key, raw)
  if (!usable) return
  try {
    const store = storage()
    if (!store) {
      usable = false
      return
    }
    if (raw === null) store.removeItem(key)
    else store.setItem(key, raw)
    // Scritto davvero: la copia in memoria non serve più e non deve poter divergere.
    fallback.delete(key)
  } catch {
    usable = false
  }
}

export function createLocalValue<T>({
  key,
  parse,
  serialize,
}: LocalValueOptions<T>): LocalValue<T> {
  const listeners = new Set<() => void>()
  // Il valore va tenuto: `useSyncExternalStore` rilegge a ogni render e confronta per identità,
  // quindi una `parse` eseguita ogni volta produrrebbe un oggetto nuovo e un ciclo infinito di
  // render. Con una stringa non si vedrebbe; con il primo valore strutturato sì, e sarebbe una
  // trappola lasciata a chi passa di qui dopo.
  let current: T = parse(readRaw(key))

  const notify = () => {
    for (const listener of listeners) listener()
  }

  const onStorage = (event: StorageEvent) => {
    // L'evento `storage` arriva solo dalle *altre* schede: è così che due schede aperte sulla
    // stessa applicazione non mostrano una chiave diversa l'una dall'altra.
    if (event.key !== null && event.key !== key) return
    current = parse(readRaw(key))
    notify()
  }

  return {
    get: () => current,
    set(value: T) {
      const raw = serialize(value)
      writeRaw(key, raw)
      current = parse(raw)
      notify()
    },
    subscribe(listener: () => void) {
      if (listeners.size === 0) globalThis.addEventListener?.('storage', onStorage)
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
        if (listeners.size === 0) globalThis.removeEventListener?.('storage', onStorage)
      }
    },
  }
}
