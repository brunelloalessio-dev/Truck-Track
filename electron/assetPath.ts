import { join, resolve, sep } from 'node:path'

/** Nomi che Windows riserva ai dispositivi: `/CON` o `/nul.js` non sono file, e una `stat` li apre. */
const RESERVED = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i

/** Un segmento che Windows tratterebbe diversamente da come è scritto: `app.js.` e `app.js ` sono `app.js`. */
const isOddSegment = (segment: string): boolean =>
  RESERVED.test(segment) ||
  (segment !== '.' && segment !== '..' && (segment.endsWith('.') || segment.endsWith(' ')))

/**
 * Traduce il percorso di un indirizzo `app://` in un file dentro `root`, o `null` se non può
 * essere servito. È l'unico posto che decide che cosa il programma consegna alla pagina, quindi è
 * stretto di proposito: niente barre rovesce (su Windows `..\` risale come `../`), niente due punti
 * (lettera di unità, flussi NTFS come `app.js::$DATA`), niente byte nullo, niente nomi riservati né
 * punti e spazi finali, e il risultato deve restare dentro la radice. Nessun file vero di `dist/` ha
 * un nome così: Vite li chiama `index-AbC123.js`.
 */
export function resolveAssetPath(root: string, pathname: string): string | null {
  let decoded: string
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    return null
  }
  if (decoded.includes('\0') || decoded.includes('\\') || decoded.includes(':')) return null
  if (decoded.split('/').some(isOddSegment)) return null

  const base = resolve(root)
  // `join` lascia il separatore finale di `/fleet/`: tolto, il risultato è sempre senza.
  const joined = join(base, decoded)
  const target = joined.length > base.length && joined.endsWith(sep) ? joined.slice(0, -1) : joined
  return target === base || target.startsWith(base + sep) ? target : null
}

/**
 * Un percorso del router (`/fleet/abc`) non è un file: si serve `index.html` e decide React.
 * Un percorso con estensione (`/assets/app.js`) o è un file o non esiste: rispondere con la
 * pagina HTML a uno script mancante dà un errore di tipo MIME che non dice niente, ed è il
 * difetto che questo programma ha già incontrato una volta.
 */
export function isRouterPath(pathname: string): boolean {
  const last = pathname.split('/').pop() ?? ''
  return !last.includes('.')
}
