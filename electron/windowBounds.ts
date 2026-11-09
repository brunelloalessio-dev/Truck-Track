export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface SavedWindow {
  /** Posizione e misura della finestra **non** massimizzata: quelle a cui tornare uscendo dallo schermo intero. */
  bounds: Rect
  maximized: boolean
}

export const DEFAULT_SIZE = { width: 1360, height: 860 } as const
export const MIN_SIZE = { width: 820, height: 600 } as const

/** Quanto della finestra deve restare dentro uno schermo perché si possa afferrare e spostare. */
const MIN_VISIBLE = 120

const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

/**
 * Rilegge ciò che il file contiene, senza fidarsi: un file a metà, modificato a mano o scritto da
 * una versione futura non deve impedire l'avvio, e una finestra più piccola del minimo o con
 * coordinate da minimizzata (-32000) non deve tornare a galla.
 */
export function parseSavedWindow(raw: unknown): SavedWindow | null {
  if (typeof raw !== 'object' || raw === null) return null
  const { bounds, maximized } = raw as { bounds?: Partial<Rect>; maximized?: unknown }
  if (typeof bounds !== 'object' || bounds === null) return null
  const { x, y, width, height } = bounds
  if (!isNumber(x) || !isNumber(y) || !isNumber(width) || !isNumber(height)) return null
  if (width < MIN_SIZE.width || height < MIN_SIZE.height) return null
  return { bounds: { x, y, width, height }, maximized: maximized === true }
}

/**
 * Quanto può differire la finestra da com'era all'apertura perché si consideri «cambiata».
 * Electron su Windows converte fra pixel fisici e indipendenti dalla scala arrotondando verso
 * l'esterno: con lo schermo al 110% una finestra riletta e riscritta senza che nessuno la tocchi
 * cresce di 1-2 px a ogni apertura (misurato, quattro cicli di fila: 1073 → 1079). Ricordare solo
 * ciò che l'utente ha davvero cambiato toglie il difetto alla radice invece di nasconderlo.
 */
export const CHANGE_TOLERANCE = 4

export function hasChanged(
  before: SavedWindow,
  after: SavedWindow,
  tolerance = CHANGE_TOLERANCE,
): boolean {
  if (before.maximized !== after.maximized) return true
  const keys = ['x', 'y', 'width', 'height'] as const
  return keys.some((key) => Math.abs(before.bounds[key] - after.bounds[key]) > tolerance)
}

const overlap = (a: Rect, b: Rect): { width: number; height: number } => ({
  width: Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x),
  height: Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y),
})

/**
 * Riporta una finestra salvata dentro uno schermo che esiste ancora. Se l'ultimo schermo su cui
 * stava non è più collegato — un monitor scollegato, una scrivania diversa — restituisce `null`, e
 * chi chiama la apre al centro con la misura predefinita invece di lasciarla fuori vista.
 */
export function fitToDisplays(saved: Rect, workAreas: readonly Rect[]): Rect | null {
  let best: Rect | null = null
  let bestArea = 0
  for (const area of workAreas) {
    const { width, height } = overlap(saved, area)
    if (width < MIN_VISIBLE || height < MIN_VISIBLE) continue
    if (width * height > bestArea) {
      best = area
      bestArea = width * height
    }
  }
  if (best === null) return null

  const width = Math.min(saved.width, best.width)
  const height = Math.min(saved.height, best.height)
  return {
    width,
    height,
    x: Math.min(Math.max(saved.x, best.x), best.x + best.width - width),
    y: Math.min(Math.max(saved.y, best.y), best.y + best.height - height),
  }
}

/** Come si apre la finestra: dove, quanto grande se non c'è niente di salvato, e se massimizzata. */
export interface Opening {
  /** La finestra salvata riportata dentro uno schermo che esiste ancora, o `null`. */
  bounds: Rect | null
  /** La misura da usare quando `bounds` è `null`: quella predefinita, ma non più grande dell'area di lavoro. */
  size: { width: number; height: number }
  maximized: boolean
}

/**
 * Decide l'apertura in un posto solo, così si può provare. **«Massimizzata» non dipende da
 * `bounds`**: una finestra chiusa massimizzata su un monitor poi scollegato non ha più una posizione
 * valida, ma l'utente la voleva a schermo intero e deve ritrovarla così, sul monitor principale.
 */
export function planOpening(
  saved: SavedWindow | null,
  workAreas: readonly Rect[],
  primary: Rect,
): Opening {
  return {
    bounds: saved === null ? null : fitToDisplays(saved.bounds, workAreas),
    // Su un'area di lavoro bassa — 1366×768, o 1080p al 125% — 860 di altezza uscirebbe dallo schermo.
    size: {
      width: Math.min(DEFAULT_SIZE.width, primary.width),
      height: Math.min(DEFAULT_SIZE.height, primary.height),
    },
    maximized: saved?.maximized === true,
  }
}

/**
 * Che cosa scrivere alla chiusura. Per ogni lato che non si è mosso oltre la tolleranza si tiene il
 * valore **già nel file**, non la rilettura: la rilettura è sempre un po' più grande (vedi
 * `CHANGE_TOLERANCE`), quindi scriverla farebbe crescere di 1-2 px, a ogni sessione, anche un lato
 * che l'utente non ha toccato quando ne ha spostato un altro.
 */
export function settleBounds(
  saved: SavedWindow | null,
  opening: SavedWindow,
  now: SavedWindow,
  tolerance = CHANGE_TOLERANCE,
): SavedWindow {
  const bounds = { ...now.bounds }
  if (saved !== null) {
    for (const key of ['x', 'y', 'width', 'height'] as const) {
      if (Math.abs(opening.bounds[key] - now.bounds[key]) <= tolerance)
        bounds[key] = saved.bounds[key]
    }
  }
  return { bounds, maximized: now.maximized }
}
