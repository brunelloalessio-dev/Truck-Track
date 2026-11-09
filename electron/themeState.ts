import { readFileSync, writeFileSync } from 'node:fs'
import type { Theme } from './identity'

/** Accetta solo i due valori noti: ciò che arriva dalla pagina o dal disco non si dà per buono. */
export function parseTheme(value: unknown): Theme | null {
  return value === 'dark' || value === 'light' ? value : null
}

/** L'ultimo tema visto, o `dark` — quello con cui `index.html` parte — se non c'è niente di salvato. */
export function loadTheme(file: string): Theme {
  try {
    return parseTheme(readFileSync(file, 'utf8').trim()) ?? 'dark'
  } catch {
    return 'dark'
  }
}

/**
 * Ricorda il tema fra un avvio e l'altro, così la barra del titolo ha il colore giusto già al primo
 * disegno e non dopo che l'archivio si è aperto. **Silenzio dichiarato**: è una comodità, e se il
 * disco non lo permette la barra segue il tema appena la pagina lo comunica.
 */
export function saveTheme(file: string, theme: Theme): void {
  try {
    writeFileSync(file, theme, 'utf8')
  } catch {
    // vedi sopra
  }
}
