import { net, protocol } from 'electron'
import { stat } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { isRouterPath, resolveAssetPath } from './assetPath'
import { buildContentSecurityPolicy } from './contentSecurityPolicy'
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

/**
 * Aggiunge la CSP a una risposta HTML. La politica vale **dal documento**: script e fogli di stile
 * non ne hanno bisogno, e le sole risposte HTML sono la pagina d'ingresso e il suo ripiego. Si
 * sceglie dal percorso e non dal `content-type`: se un giorno il tipo mancasse, la politica
 * sparirebbe in silenzio.
 */
function withPolicy(response: Response): Response {
  const headers = new Headers(response.headers)
  headers.set('Content-Security-Policy', buildContentSecurityPolicy())
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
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
      if (await isFile(file)) {
        const response = await net.fetch(pathToFileURL(file).toString())
        return extname(file) === '.html' ? withPolicy(response) : response
      }
      if (isRouterPath(url.pathname)) return withPolicy(await net.fetch(index))
      return new Response('Non trovato', { status: 404 })
    } catch (error) {
      return new Response(`Errore nel leggere il file: ${String(error)}`, { status: 500 })
    }
  })
}
