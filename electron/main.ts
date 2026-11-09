import { app, BrowserWindow, dialog, Menu } from 'electron'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { APP_ID, DEV_DATA_FOLDER, PRODUCT_NAME } from './identity'
import { guideDownloads } from './downloads'
import { buildMenu } from './menu'
import { registerAppScheme, serveApp } from './protocol'
import { applyStoredTheme, followTheme } from './themeSync'
import { createMainWindow } from './window'

/**
 * Impostato da `electron-vite dev` con l'indirizzo del server di Vite. È **questo**, e non
 * `app.isPackaged`, a dire «sono in sviluppo»: lo stesso eseguibile può girare non impacchettato
 * sulla build di produzione (`npm run electron:start`), e lì i dati sono quelli veri.
 */
const devUrl = process.env['ELECTRON_RENDERER_URL']

// Prima di tutto il resto: la cartella dei dati si decide prima del blocco di istanza singola, che
// scrive lì dentro, e prima di `ready`, dopo il quale Electron non la cambia più.
if (devUrl !== undefined) app.setPath('userData', join(app.getPath('appData'), DEV_DATA_FOLDER))

registerAppScheme()

function start(): void {
  app.setAppUserModelId(APP_ID)

  // La build di produzione è la cartella `dist/` di Vite, accanto a `out/` nel pacchetto.
  const root = join(app.getAppPath(), 'dist')
  if (devUrl === undefined && !existsSync(join(root, 'index.html'))) {
    dialog.showErrorBox(
      PRODUCT_NAME,
      'Mancano i file del programma (dist/index.html). Da codice sorgente: npm run electron:build.',
    )
    app.quit()
    return
  }

  if (devUrl === undefined) serveApp(root)
  guideDownloads()
  Menu.setApplicationMenu(buildMenu(devUrl !== undefined))
  const win = createMainWindow({
    devUrl,
    iconPath: app.isPackaged ? undefined : join(app.getAppPath(), 'resources', 'icon.png'),
    theme: applyStoredTheme(),
  })
  followTheme(win)
}

// Due processi sullo stesso archivio IndexedDB si pestano i piedi: la seconda apertura riporta in
// primo piano la prima invece di crearne un'altra.
if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    const [existing] = BrowserWindow.getAllWindows()
    if (existing === undefined) return
    if (existing.isMinimized()) existing.restore()
    existing.show()
    existing.focus()
  })
  app.on('window-all-closed', () => app.quit())
  // Mai `await app.whenReady()` al livello più alto: in un entry ESM Electron emette `ready` solo
  // dopo aver caricato il modulo, quindi l'attesa non finirebbe mai.
  app.whenReady().then(start, (error: unknown) => {
    dialog.showErrorBox(PRODUCT_NAME, String(error))
    app.quit()
  })
}
