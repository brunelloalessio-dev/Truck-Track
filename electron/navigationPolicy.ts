import { APP_HOST, APP_SCHEME } from './identity'

/**
 * La finestra mostra solo il programma: l'indirizzo `app://` in produzione, il server di Vite in
 * sviluppo. Qualunque altra navigazione, anche un clic su un collegamento, esce dalla finestra.
 */
export function isInternalUrl(url: string, devUrl?: string): boolean {
  try {
    const parsed = new URL(url)
    if (parsed.protocol === `${APP_SCHEME}:` && parsed.host === APP_HOST) return true
    return devUrl !== undefined && parsed.origin === new URL(devUrl).origin
  } catch {
    return false
  }
}

/**
 * Dove va a finire un collegamento che non è del programma: nel browser di sistema, ma solo se è
 * `https`. Tutto il resto — `file:`, `javascript:`, un `http` in chiaro — non si apre da nessuna parte.
 */
export function externalTarget(url: string): string | null {
  try {
    return new URL(url).protocol === 'https:' ? url : null
  } catch {
    return null
  }
}
