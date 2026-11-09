// Il preload gira nella pagina e ne vede il documento, quindi ha bisogno dei tipi del browser. Una
// `lib` referenziata vale però per tutta `electron/`: il processo principale non deve usare i
// globali del DOM, e il compilatore non lo segnalerebbe.
/// <reference lib="dom" />
import { ipcRenderer } from 'electron'
import { THEME_CHANNEL } from './identity'

/**
 * Il preload non espone **niente** alla pagina: nessun `window.qualcosa`, quindi nessuna superficie
 * da cui il codice dell'interfaccia possa chiedere cose al sistema. Fa una cosa sola, in senso
 * contrario: guarda il tema dell'applicazione e lo dice al processo principale, che colora di
 * conseguenza la barra del titolo.
 *
 * Il tema è la classe `dark` sull'elemento radice (`src/app/layout/useThemeClass.ts`). Osservarla da
 * qui vuol dire che `src/` non sa di Electron e non cambia una riga.
 *
 * **Non riferisce lo stato iniziale.** `index.html` parte con `class="dark"` fisso, e l'applicazione
 * lo cambia solo dopo aver aperto l'archivio: riferirlo subito direbbe «scuro» a chi ha scelto il
 * chiaro, e la barra del titolo farebbe chiaro, scuro, chiaro a ogni avvio. All'avvio la barra ha
 * già il tema giusto, perché il processo principale lo ricorda; qui si riferiscono i **cambi**, e
 * una volta sola, a cose assestate, lo stato vero — che corregge il caso raro in cui il tema
 * ricordato e quello dell'archivio divergono (un backup ripristinato, per esempio).
 *
 * Costruito in CommonJS (`electron.vite.config.ts`): un preload in finestra isolata non può essere
 * un modulo ES.
 */
const SETTLE_MS = 2000

let last: 'dark' | 'light' | null = null

function report(): void {
  const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  if (theme === last) return
  last = theme
  ipcRenderer.send(THEME_CHANNEL, theme)
}

window.addEventListener('DOMContentLoaded', () => {
  new MutationObserver(report).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })
  setTimeout(report, SETTLE_MS)
})
