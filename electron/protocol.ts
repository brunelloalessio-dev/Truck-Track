import { net, protocol } from 'electron'
import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { isRouterPath, resolveAssetPath } from './assetPath'
import { APP_HOST, APP_SCHEME } from './identity'

/**
 * Dichiara lo schema `app://`. **Va chiamata prima di `ready`**, e una volta sola: dopo, Electron
 * ignora la dichiarazione.
 *
 * Perché uno schema nostro e non `file://`: IndexedDB è indicizzato per origine, e `file://` ne ha una
 * per ogni percorso — spostare la cartella del programma farebbe sparire i dati. `app://truck-track`
 * è un'origine sola e stabile, `standard` perché il router usa la cronologia del browser, `secure`
 * perché MapLibre vuole un contesto sicuro per i suoi worker.
 */
export function registerAppScheme(): void {
  protocol.registerSchemesAsPrivileged([
    { scheme: APP_SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true } },
  ])
}

/**
 * «Non esiste» e «non è un file» sono `false`; ogni altro errore — permessi, troppi file aperti —
 * **si propaga**: trasformarlo in «non è un file» farebbe rispondere con la pagina HTML a uno script
 * che c'è ma non si riesce a leggere, e l'errore vero andrebbe perso.
 */
async function isFile(file: string): Promise<boolean> {
  try {
    return (await stat(file)).isFile()
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code
    if (code === 'ENOENT' || code === 'ENOTDIR') return false
    throw error
  }
}

/** Serve la build di Vite (`root`, cioè `dist/`) agli indirizzi `app://truck-track/…`. */
export function serveApp(root: string): void {
  const index = pathToFileURL(join(root, 'index.html')).toString()

  protocol.handle(APP_SCHEME, async (request) => {
    try {
      const url = new URL(request.url)
      if (url.host !== APP_HOST) return new Response('Non trovato', { status: 404 })

      const file = resolveAssetPath(root, url.pathname)
      if (file === null) return new Response('Vietato', { status: 403 })
      if (await isFile(file)) return net.fetch(pathToFileURL(file).toString())
      if (isRouterPath(url.pathname)) return net.fetch(index)
      return new Response('Non trovato', { status: 404 })
    } catch (error) {
      return new Response(`Errore nel leggere il file: ${String(error)}`, { status: 500 })
    }
  })
}
