import { app, ipcMain, nativeTheme, type BrowserWindow, type IpcMainEvent } from 'electron'
import { join } from 'node:path'
import { THEME_CHANNEL, WINDOW_BACKGROUNDS, type Theme } from './identity'
import { loadTheme, parseTheme, saveTheme } from './themeState'

const themeFile = (): string => join(app.getPath('userData'), 'theme.txt')

/**
 * Accende all'avvio l'ultimo tema visto. `nativeTheme.themeSource` governa tutto ciò che è disegnato
 * dal sistema e non dalla pagina — la barra del titolo, i menu, le finestre di dialogo — e senza
 * questa riga seguirebbe il tema di Windows, che non è quello scelto nel programma.
 */
export function applyStoredTheme(): Theme {
  const theme = loadTheme(themeFile())
  nativeTheme.themeSource = theme
  return theme
}

/**
 * Tiene la parte nativa della finestra allineata al tema dell'interfaccia. Il tema vive nella
 * pagina (la classe `dark` sull'elemento radice) e il preload lo osserva e lo riferisce qui.
 * `initial` è il tema già acceso da `applyStoredTheme`: un messaggio uguale non fa niente, così una
 * pagina che cambia classe in continuazione non produce una scrittura su disco a ogni giro.
 */
export function followTheme(win: BrowserWindow, initial: Theme): void {
  let current = initial

  const onTheme = (event: IpcMainEvent, value: unknown): void => {
    // Solo la nostra finestra, ancora viva, e solo i due valori noti.
    if (win.isDestroyed() || event.sender !== win.webContents) return
    const theme = parseTheme(value)
    if (theme === null || theme === current) return
    current = theme
    nativeTheme.themeSource = theme
    win.setBackgroundColor(WINDOW_BACKGROUNDS[theme])
    saveTheme(themeFile(), theme)
  }

  ipcMain.on(THEME_CHANNEL, onTheme)
  win.once('closed', () => ipcMain.removeListener(THEME_CHANNEL, onTheme))
}
