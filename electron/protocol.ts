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
    const code = error instanceof Error && 'code' in error ? error.code : undefined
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

/**
 * Legge un file del disco. **L'unico punto** in cui il processo principale usa `net.fetch`, e sempre
 * su un indirizzo `file://` costruito da un percorso: `scripts/guardrails.mjs` dichiara proprio
 * questa forma (`DECLARED_CALLS`), e una chiamata diversa resta una violazione di H5.
 */
const serveFile = (file: string): Promise<Response> => net.fetch(pathToFileURL(file).toString())

/** Serve la build di Vite (`root`, cioè `dist/`) agli indirizzi `app://truck-track/…`. */
export function serveApp(root: string): void {
  const index = join(root, 'index.html')

  protocol.handle(APP_SCHEME, async (request) => {
    try {
      const url = new URL(request.url)
      if (url.host !== APP_HOST) return new Response('Non trovato', { status: 404 })

      const file = resolveAssetPath(root, url.pathname)
      if (file === null) return new Response('Vietato', { status: 403 })
      if (await isFile(file)) {
        const response = await serveFile(file)
        // Minuscole: su NTFS `INDEX.HTML` apre lo stesso file, e senza questo passerebbe senza CSP.
        return extname(file).toLowerCase() === '.html' ? withPolicy(response) : response
      }
      if (isRouterPath(url.pathname)) return withPolicy(await serveFile(index))
      return new Response('Non trovato', { status: 404 })
    } catch (error) {
      return new Response(`Errore nel leggere il file: ${String(error)}`, { status: 500 })
    }
  })
}
