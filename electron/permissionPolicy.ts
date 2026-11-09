import { isInternalUrl } from './navigationPolicy'

/**
 * I permessi del browser che il programma concede. **Solo questi**: Electron, senza un gestore,
 * concede a una pagina qualunque cosa chieda — posizione, notifiche, lettura degli appunti,
 * telecamera, schermo intero — e il programma non ne usa nessuna.
 *
 * **L'elenco è breve, ma ogni voce è stata misurata.** Su Electron 45.2.3, Windows 11, con lo schema
 * `app://truck-track` (prova isolata, dal processo principale):
 *
 * - **Senza gestore:** `navigator.storage.persisted()` vale `true`, `persist()` vale `true`.
 * - **Con un gestore che nega tutto:** `persisted()` vale **`false`** — e `persist()` pure. La
 *   conservazione dell'archivio, che il programma desktop ha da subito (D41) e da cui dipende ciò che
 *   le Impostazioni dichiarano, **si spegne in silenzio**, anche senza chiamare `persist()`: è
 *   `persisted()` a passare dal gestore di controllo. Per questo `persistent-storage` sta
 *   nell'elenco, e il test lo fissa.
 * - Con l'elenco qui sotto: `persisted()` e `persist()` valgono `true`, `writeText` riesce, e
 *   `geolocation`, `notifications`, `clipboard-read`, `fullscreen` e `media` sono negati.
 *
 * Le stringhe sono quelle che Electron consegna ai gestori: `persistent-storage` (sia richiesta sia
 * controllo), `clipboard-sanitized-write`, `clipboard-read`, `notifications`, `geolocation`,
 * `fullscreen`, `media`, e `automatic-fullscreen` (solo controllo).
 */
export const ALLOWED_PERMISSIONS: readonly string[] = [
  // La conservazione dell'archivio: negarla fa tornare `persisted()` a `false` (misura sopra).
  'persistent-storage',
  // Scrivere negli appunti da un gesto dell'utente (`navigator.clipboard.writeText`). **Oggi non la
  // usa nessuno**: è lì per la copia degli indirizzi dello Step 10, che altrimenti si romperebbe nel
  // solo programma desktop con un «Write permission denied» che nel browser non esiste.
  'clipboard-sanitized-write',
  // Non si concede, e va saputo: `notifications`. Le notifiche di sistema dello Step 11 partono dal
  // processo principale (`Notification` di Electron), che non passa da qui. Se si implementassero
  // con l'API della pagina, va aggiunto — con una riga in questo elenco e una nel test.
]

/**
 * Concede un permesso solo se è nell'elenco **e** chi lo chiede è il programma: l'origine `app://` in
 * produzione, il server di Vite in sviluppo. Una pagina esterna non dovrebbe mai arrivare qui, ma la
 * navigazione è già limitata altrove e questa è la seconda rete.
 */
export function isPermissionAllowed(
  permission: string,
  requestingUrl: string,
  devUrl?: string,
): boolean {
  return ALLOWED_PERMISSIONS.includes(permission) && isInternalUrl(requestingUrl, devUrl)
}
