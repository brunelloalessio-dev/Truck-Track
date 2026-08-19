/**
 * Ciò che il browser concede all'archivio, chiesto e riferito senza abbellimenti.
 *
 * Le tre cose verificate in [D27](../../docs/work-plan/00-decisioni-tecniche.md) e che questo
 * modulo esiste per rispettare:
 *
 * 1. `persist()` è **una richiesta, non una garanzia**. Chrome ed Edge decidono in silenzio con
 *    euristiche non documentate, Firefox apre un pannello — quindi la chiamata va fatta dentro un
 *    gesto dell'utente — Safari decide in silenzio. Un `false` è il caso **normale** da mostrare,
 *    non un guasto da segnalare.
 * 2. Lo sfratto prende **l'origine intera**: non si perde una tabella, si perde tutto insieme a
 *    `localStorage`.
 * 3. `estimate()` è **deliberatamente impreciso**. Si mostra come ordine di grandezza e non ci si
 *    costruiscono sopra soglie di comportamento: la difesa vera contro il riempimento è
 *    intercettare `QuotaExceededError` dove si scrive, e quella vive in `src/lib/errorMessage.ts`.
 */

export type PersistenceState =
  /** Il browser ha accettato: l'origine non è più sfrattabile sotto pressione di spazio. */
  | 'persisted'
  /** Il caso normale: i dati restano, ma il browser può decidere di liberarli. */
  | 'best-effort'
  /** Il browser non espone l'API: non si sa, e fingere di sapere sarebbe peggio. */
  | 'unsupported'

function manager(): StorageManager | undefined {
  return globalThis.navigator?.storage
}

/** Che cosa vale **adesso**, senza chiedere nulla. */
export async function persistenceState(): Promise<PersistenceState> {
  const storage = manager()
  if (typeof storage?.persisted !== 'function') return 'unsupported'
  try {
    return (await storage.persisted()) ? 'persisted' : 'best-effort'
  } catch {
    return 'unsupported'
  }
}

/**
 * Chiede la conservazione. **Va chiamata dentro un gesto dell'utente**: su Firefox apre un
 * pannello, e un pannello aperto senza che nessuno abbia toccato niente viene chiuso al volo.
 */
export async function requestPersistence(): Promise<PersistenceState> {
  const storage = manager()
  if (typeof storage?.persist !== 'function') return 'unsupported'
  try {
    return (await storage.persist()) ? 'persisted' : 'best-effort'
  } catch {
    return 'unsupported'
  }
}

export interface ArchiveEstimate {
  usageBytes: number | undefined
  quotaBytes: number | undefined
}

/** Ordine di grandezza dello spazio occupato e di quello concesso. `undefined` se non si sa. */
export async function estimateArchive(): Promise<ArchiveEstimate | undefined> {
  const storage = manager()
  if (typeof storage?.estimate !== 'function') return undefined
  try {
    const { usage, quota } = await storage.estimate()
    return { usageBytes: usage, quotaBytes: quota }
  } catch {
    return undefined
  }
}
