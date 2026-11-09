import { readFileSync, writeFileSync } from 'node:fs'
import { parseSavedWindow, type SavedWindow } from './windowBounds'

/** Legge posizione e misura salvate; qualunque difetto del file vuol dire «niente di salvato». */
export function loadWindowState(file: string): SavedWindow | null {
  try {
    return parseSavedWindow(JSON.parse(readFileSync(file, 'utf8')))
  } catch {
    return null
  }
}

/**
 * Scrive posizione e misura. **Silenzio dichiarato**: è una comodità, non un dato dell'utente, e un
 * disco pieno o una cartella in sola lettura non devono trasformare la chiusura della finestra in
 * un errore. Al prossimo avvio la finestra si apre al centro, ed è tutto.
 */
export function saveWindowState(file: string, state: SavedWindow): void {
  try {
    writeFileSync(file, JSON.stringify(state), 'utf8')
  } catch {
    // vedi sopra
  }
}
