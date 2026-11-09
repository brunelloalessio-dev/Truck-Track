import type { BrowserWindow } from 'electron'
import { hasChanged, type SavedWindow } from './windowBounds'
import { saveWindowState } from './windowStateFile'

/**
 * Ricorda posizione e misura della finestra per la prossima apertura, ma **solo se sono cambiate**
 * rispetto a com'erano quando la finestra è comparsa. Riscriverle sempre le faceva crescere di
 * qualche pixel a ogni avvio: vedi `CHANGE_TOLERANCE`.
 */
export function rememberWindow(win: BrowserWindow, file: string): void {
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
    // Senza un'istantanea di apertura — il primo disegno non è mai arrivato — non si può dire
    // che cosa sia cambiato, e si salva comunque.
    if (atOpening !== null && !hasChanged(atOpening, now)) return
    saveWindowState(file, now)
  })
}
