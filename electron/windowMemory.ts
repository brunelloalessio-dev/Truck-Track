import type { BrowserWindow } from 'electron'
import { hasChanged, settleBounds, type SavedWindow } from './windowBounds'
import { saveWindowState } from './windowStateFile'

/**
 * Ricorda posizione e misura della finestra per la prossima apertura, ma **solo ciò che è cambiato**
 * rispetto a com'era quando la finestra è comparsa. Riscriverle sempre le faceva crescere di
 * qualche pixel a ogni avvio: vedi `CHANGE_TOLERANCE` e `settleBounds`.
 *
 * `saved` è ciò che il file conteneva all'apertura (o `null` se non c'era).
 */
export function rememberWindow(win: BrowserWindow, file: string, saved: SavedWindow | null): void {
  const snapshot = (): SavedWindow => ({
    bounds: win.getNormalBounds(),
    maximized: win.isMaximized(),
  })

  let atOpening: SavedWindow | null = null
  win.once('ready-to-show', () => {
    atOpening = snapshot()
  })

  win.on('close', () => {
    const now = snapshot()
    // Senza un'istantanea di apertura — il primo disegno non è mai arrivato — non si può dire che
    // cosa sia cambiato, e si salva ciò che c'è.
    if (atOpening === null) {
      saveWindowState(file, now)
      return
    }
    if (!hasChanged(atOpening, now)) return
    saveWindowState(file, settleBounds(saved, atOpening, now))
  })
}
