import { app, BrowserWindow, dialog, screen, shell } from 'electron'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { APP_ORIGIN, PRODUCT_NAME, WINDOW_BACKGROUNDS, type Theme } from './identity'
import { externalTarget, isInternalUrl } from './navigationPolicy'
import { DEFAULT_SIZE, fitToDisplays, MIN_SIZE } from './windowBounds'
import { rememberWindow } from './windowMemory'
import { loadWindowState } from './windowStateFile'

/** Dopo quanto la finestra compare comunque, se il primo disegno non è mai arrivato. */
const REVEAL_AFTER_MS = 8000

/** `ERR_ABORTED`: una navigazione interrotta da un'altra, non un guasto. */
const ABORTED = -3

export interface MainWindowOptions {
  /** L'indirizzo del server di Vite, in sviluppo. Assente in produzione. */
  devUrl?: string
  /** L'icona della finestra: serve solo fuori dal pacchetto, l'eseguibile installato ha la sua. */
  iconPath?: string
  /** L'ultimo tema visto: colora lo sfondo prima del primo disegno, senza lampo del tema sbagliato. */
  theme: Theme
}

/** Il preload sta accanto al processo principale in `out/`, anche dentro il pacchetto. */
const PRELOAD = fileURLToPath(new URL('../preload/preload.cjs', import.meta.url))

/** Collegamenti che non sono del programma: si aprono nel browser di sistema, se sono `https`. */
function openExternally(url: string): void {
  const target = externalTarget(url)
  if (target === null) return
  // Silenzio dichiarato: se il sistema non sa aprire il collegamento non c'è niente da fare qui,
  // e un errore non gestito sarebbe peggio dello stare fermi.
  shell.openExternal(target).catch(() => undefined)
}

export function createMainWindow({ devUrl, iconPath, theme }: MainWindowOptions): BrowserWindow {
  const stateFile = join(app.getPath('userData'), 'window-state.json')
  const saved = loadWindowState(stateFile)
  const workAreas = screen.getAllDisplays().map((display) => display.workArea)
  const bounds = saved === null ? null : fitToDisplays(saved.bounds, workAreas)

  const win = new BrowserWindow({
    ...DEFAULT_SIZE,
    minWidth: MIN_SIZE.width,
    minHeight: MIN_SIZE.height,
    title: PRODUCT_NAME,
    backgroundColor: WINDOW_BACKGROUNDS[theme],
    icon: iconPath,
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: PRELOAD,
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  })

  // Posizione e misura salvate si applicano **dopo** la creazione, non come opzioni del costruttore:
  // con una scala dello schermo diversa dal 100% il costruttore somma alla misura l'ingombro della
  // cornice, e la finestra cresceva di 6-7 px a ogni apertura (misurato, tre cicli di fila).
  if (bounds !== null) win.setBounds(bounds)
  if (bounds !== null && saved?.maximized === true) win.maximize()

  // La finestra compare quando c'è qualcosa da vedere, non prima. Ma non deve restare invisibile:
  // se il caricamento fallisce `ready-to-show` può non arrivare mai, e con l'istanza singola il
  // programma sembrerebbe «non partire» pur occupando la memoria.
  const reveal = (): void => {
    if (!win.isDestroyed() && !win.isVisible()) win.show()
  }
  win.once('ready-to-show', reveal)
  const timer = setTimeout(reveal, REVEAL_AFTER_MS)
  win.once('closed', () => clearTimeout(timer))

  win.webContents.on('did-fail-load', (_event, code, description, url, isMainFrame) => {
    if (!isMainFrame || code === ABORTED) return
    reveal()
    dialog.showErrorBox(
      PRODUCT_NAME,
      `Impossibile caricare il programma.\n\n${description}\n${url}`,
    )
  })

  win.webContents.setWindowOpenHandler(({ url }) => {
    openExternally(url)
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (event, url) => {
    if (isInternalUrl(url, devUrl)) return
    event.preventDefault()
    openExternally(url)
  })

  rememberWindow(win, stateFile)

  win.loadURL(devUrl ?? `${APP_ORIGIN}/`).catch(() => undefined) // l'errore lo mostra `did-fail-load`
  return win
}
