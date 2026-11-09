// Il preload gira nella pagina e ne vede il documento: è l'unico file di `electron/` che ha bisogno
// dei tipi del browser, e dichiararlo qui lo lascia fuori dal resto.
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
 * Costruito in CommonJS (`electron.vite.config.ts`): un preload in finestra isolata non può essere
 * un modulo ES.
 */
function report(): void {
  const dark = document.documentElement.classList.contains('dark')
  ipcRenderer.send(THEME_CHANNEL, dark ? 'dark' : 'light')
}

window.addEventListener('DOMContentLoaded', () => {
  report()
  new MutationObserver(report).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })
})
