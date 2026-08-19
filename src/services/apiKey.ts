import { createLocalValue } from '@/lib/localValue'
import { settingsRepo } from '@/db/repositories'

/**
 * La chiave di OpenRouteService, fuori dalle tabelle Dexie.
 *
 * **Il motivo è il file di backup.** `exportAll()` esporta le tabelle, e `settings` è fra quelle:
 * finché la chiave viveva lì, il JSON che l'utente scarica e passa a un collega la conteneva in
 * chiaro. Spostarla qui la esclude **per costruzione** — non c'è una lista di campi da ricordare
 * di saltare, c'è un posto diverso.
 *
 * **Quello che non guadagna, e va detto:** non è più segreta di prima. Uno script della stessa
 * origine legge `localStorage` come leggeva IndexedDB. Cambia dove finisce quando l'archivio
 * viene copiato, non chi può leggerlo mentre l'applicazione gira.
 *
 * Uno sfratto del browser porta via anche questa, insieme all'archivio: la granularità è
 * l'origine intera ([D27](../../docs/work-plan/00-decisioni-tecniche.md)). È coerente — senza
 * archivio non c'è niente da calcolare — e va reinserita insieme ai dati, come dice
 * l'avviso in importazione.
 */
const store = createLocalValue<string>({
  key: 'truck-track.ors-api-key',
  parse: (raw) => raw ?? '',
  // Niente `trim` qui: la scrittura arriva a ogni tasto premuto, e ripulire il testo mentre lo
  // si sta scrivendo lo farebbe saltare sotto le dita. Si ripulisce dove la chiave si usa.
  serialize: (value) => (value.length > 0 ? value : null),
})

export function getOrsApiKey(): string {
  return store.get()
}

export function setOrsApiKey(value: string): void {
  store.set(value)
}

export function subscribeOrsApiKey(listener: () => void): () => void {
  return store.subscribe(listener)
}

/**
 * La chiave nella forma che serve a chi chiama il servizio: ripulita, e `undefined` quando non
 * c'è. È `undefined` che fa scattare il ripiego gratuito — stima in linea d'aria e Nominatim —
 * quindi la distinzione fra «vuota» e «assente» non deve arrivare fin laggiù.
 */
export function apiKeyForRequests(value: string): string | undefined {
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

/**
 * Recupera la chiave di chi usava l'applicazione prima del blocco 2 bis, e la toglie dall'archivio.
 *
 * Senza questo passaggio la casella sarebbe falsa proprio per chi la chiave ce l'ha: il campo
 * resterebbe scritto nella riga `settings` già salvata, e `exportAll()` continuerebbe a
 * portarselo nel file. Gira una volta sola — dopo, nella riga non c'è più nulla da prendere.
 */
export async function adoptLegacyKeyFromSettings(): Promise<void> {
  const legacy = await settingsRepo.takeLegacyOrsApiKey()
  if (legacy === undefined || legacy.length === 0) return
  // Una chiave già inserita qui vince: è la più recente delle due.
  if (store.get().length === 0) store.set(legacy)
}
