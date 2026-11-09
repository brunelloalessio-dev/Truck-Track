import { app, ipcMain, nativeTheme, type BrowserWindow } from 'electron'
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
 */
export function followTheme(win: BrowserWindow): void {
  ipcMain.on(THEME_CHANNEL, (event, value: unknown) => {
    // Solo la nostra finestra, e solo i due valori noti.
    if (event.sender !== win.webContents) return
    const theme = parseTheme(value)
    if (theme === null) return
    nativeTheme.themeSource = theme
    win.setBackgroundColor(WINDOW_BACKGROUNDS[theme])
    saveTheme(themeFile(), theme)
  })
}
