import { join, resolve, sep } from 'node:path'

/**
 * Traduce il percorso di un indirizzo `app://` in un file dentro `root`, o `null` se non può
 * essere servito. È l'unico posto che decide che cosa il programma consegna alla pagina, quindi è
 * stretto di proposito: niente barre rovesce (su Windows `..\` risale come `../`), niente lettera
 * di unità, niente byte nullo, e il risultato deve restare dentro la radice.
 */
export function resolveAssetPath(root: string, pathname: string): string | null {
  let decoded: string
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    return null
  }
  if (decoded.includes('\0') || decoded.includes('\\') || /^\/?[a-zA-Z]:/.test(decoded)) {
    return null
  }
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
