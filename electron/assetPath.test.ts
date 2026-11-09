import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { isRouterPath, resolveAssetPath } from './assetPath'

const ROOT = resolve('dist')

describe('resolveAssetPath', () => {
  it('risolve un file dentro la radice', () => {
    expect(resolveAssetPath(ROOT, '/assets/app.js')).toBe(join(ROOT, 'assets', 'app.js'))
  })

  it('risolve la radice stessa', () => {
    expect(resolveAssetPath(ROOT, '/')).toBe(ROOT)
  })

  it('rifiuta la risalita con ..', () => {
    expect(resolveAssetPath(ROOT, '/../package.json')).toBeNull()
    expect(resolveAssetPath(ROOT, '/assets/../../package.json')).toBeNull()
  })

  it('rifiuta la risalita codificata', () => {
    expect(resolveAssetPath(ROOT, '/%2e%2e/package.json')).toBeNull()
    expect(resolveAssetPath(ROOT, '/assets/%2E%2E/%2E%2E/package.json')).toBeNull()
  })

  it('rifiuta le barre rovesce, anche codificate: su Windows ..\\ risale come ../', () => {
    expect(resolveAssetPath(ROOT, '/..\\package.json')).toBeNull()
    expect(resolveAssetPath(ROOT, '/%5c..%5cpackage.json')).toBeNull()
    expect(resolveAssetPath(ROOT, '/assets%5capp.js')).toBeNull()
  })

  it("rifiuta una lettera d'unità", () => {
    expect(resolveAssetPath(ROOT, '/C:/Windows/win.ini')).toBeNull()
    expect(resolveAssetPath(ROOT, 'C:/Windows/win.ini')).toBeNull()
  })

  it('rifiuta il byte nullo e una codifica rotta', () => {
    expect(resolveAssetPath(ROOT, '/index.html%00.png')).toBeNull()
    expect(resolveAssetPath(ROOT, '/%E0%A4%A')).toBeNull()
  })

  it('non confonde una cartella sorella con lo stesso prefisso', () => {
    // `dist-evil` comincia come `dist` ma è un'altra cartella: il confronto è sul separatore.
    expect(resolveAssetPath(ROOT, '/../dist-evil/x.js')).toBeNull()
  })
})

describe('isRouterPath', () => {
  it('riconosce i percorsi del router', () => {
    expect(isRouterPath('/')).toBe(true)
    expect(isRouterPath('/fleet')).toBe(true)
    expect(isRouterPath('/fleet/veh_abc123')).toBe(true)
    expect(isRouterPath('/trips/')).toBe(true)
  })

  it('non riconosce i file: uno script mancante non deve rispondere con la pagina HTML', () => {
    expect(isRouterPath('/assets/index-abc.js')).toBe(false)
    expect(isRouterPath('/logo-mark.svg')).toBe(false)
    expect(isRouterPath('/favicon.ico')).toBe(false)
  })
})
