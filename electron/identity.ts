/**
 * Come si chiama il programma, e a che cosa sono legati i dati di chi lo usa.
 *
 * **Due di queste costanti non si cambiano mai**, perché dietro hanno l'archivio dell'utente e un
 * cambio non dà nessun errore: lascia semplicemente i dati dov'erano, e il programma riparte vuoto.
 *
 * - `APP_ORIGIN` è l'origine con cui Chromium indicizza IndexedDB. Cambiarla vuol dire un archivio
 *   nuovo e vuoto; quello vecchio resta sul disco, irraggiungibile.
 * - `PRODUCT_NAME` è, per Electron, il nome della cartella dei dati (`%APPDATA%\Truck Track`). Lo
 *   legge da `package.json`, **non** dalla configurazione dell'installer: per questo un test
 *   confronta le due cose.
 */
export const PRODUCT_NAME = 'Truck Track'

/** Identificativo di Windows: raggruppa le finestre nella barra e dà il nome alle notifiche. */
export const APP_ID = 'it.trucktrack.app'

export const APP_SCHEME = 'app'
export const APP_HOST = 'truck-track'
export const APP_ORIGIN = `${APP_SCHEME}://${APP_HOST}`

/**
 * In sviluppo i dati stanno in una cartella a parte: una sessione di lavoro sul codice non deve
 * poter scrivere sull'archivio vero di chi usa il programma installato.
 */
export const DEV_DATA_FOLDER = `${PRODUCT_NAME} (sviluppo)`

export type Theme = 'light' | 'dark'

/** Lo sfondo dell'applicazione nei due temi (`--bg` in `src/index.css`): evita il lampo prima del primo disegno. */
export const WINDOW_BACKGROUNDS: Record<Theme, string> = { dark: '#0b0b0d', light: '#f7f7f8' }

/** Il canale con cui il preload dice al processo principale quale tema è acceso. */
export const THEME_CHANNEL = 'desktop:theme'
