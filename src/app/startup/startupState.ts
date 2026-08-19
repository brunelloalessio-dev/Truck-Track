/**
 * In che punto dell'avvio siamo, e perché non è uno stato React.
 *
 * L'avvio comincia **prima** di React: `bootstrap()` apre l'archivio, e mentre lo fa possono
 * arrivare notizie — l'apertura è bloccata da un'altra scheda, l'archivio non si apre affatto —
 * che qualcuno deve poter mostrare. Un valore fuori dall'albero, con `useSyncExternalStore` a
 * leggerlo, tiene le due cose separate: `bootstrap()` racconta, l'interfaccia decide che
 * schermata disegnare.
 */

export type StartupPhase =
  /** Si sta aprendo l'archivio. Non si disegna nulla: dura millesimi di secondo. */
  | { kind: 'opening' }
  /** Ci sta mettendo troppo. Non è ancora un guasto, ma una pagina bianca muta lo sarebbe. */
  | { kind: 'slow' }
  /** Un'altra scheda tiene aperta una versione precedente e impedisce l'aggiornamento. */
  | { kind: 'blocked' }
  /** Un'altra scheda ha aggiornato lo schema: questa scheda non può più scrivere. */
  | { kind: 'outdated' }
  /** L'archivio non si è aperto. L'errore si porta dietro perché va raccontato all'utente. */
  | { kind: 'failed'; error: unknown }
  /** L'archivio è vuoto: la scelta di che cosa farne spetta a chi apre, non al programma. */
  | { kind: 'first-run' }
  | { kind: 'ready' }

/**
 * Da qui non si torna indietro, ed è una proprietà voluta.
 *
 * `outdated` arriva quando Dexie ha già chiuso la connessione: qualunque schermata successiva
 * mostrerebbe dati che non si possono più salvare. `failed` arriva quando l'avvio si è già
 * interrotto. In entrambi i casi l'unica uscita è ricaricare la pagina.
 */
const TERMINAL: ReadonlySet<StartupPhase['kind']> = new Set(['outdated', 'failed'])

let phase: StartupPhase = { kind: 'opening' }
const listeners = new Set<() => void>()

export function getStartupPhase(): StartupPhase {
  return phase
}

export function setStartupPhase(next: StartupPhase): void {
  if (TERMINAL.has(phase.kind)) return
  phase = next
  for (const listener of listeners) listener()
}

export function subscribeStartupPhase(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
