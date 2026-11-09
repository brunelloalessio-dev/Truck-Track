import { Menu, type BrowserWindow } from 'electron'
import { buildContextMenuTemplate } from './contextMenuTemplate'

/**
 * Mostra il menu del tasto destro nella finestra. La decisione su che cosa mostrare sta in
 * `contextMenuTemplate.ts`, che è pura e provata: qui resta solo il collegamento con Electron.
 */
export function installContextMenu(win: BrowserWindow): void {
  const { webContents } = win
  webContents.on('context-menu', (_event, params) => {
    const template = buildContextMenuTemplate(params, {
      replaceMisspelling: (word) => webContents.replaceMisspelling(word),
      addToDictionary: (word) => {
        webContents.session.addWordToSpellCheckerDictionary(word)
      },
    })
    if (template.length === 0) return
    Menu.buildFromTemplate(template).popup({ window: win })
  })
}
