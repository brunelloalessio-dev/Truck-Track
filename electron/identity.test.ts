// @vitest-environment node
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'
import { APP_HOST, APP_ID, APP_ORIGIN, APP_SCHEME, DEV_DATA_FOLDER, PRODUCT_NAME } from './identity'

const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as {
  productName?: string
  main?: string
}

const builder = createRequire(import.meta.url)('../electron-builder.config.cjs') as {
  appId?: string
  productName?: string
}

/**
 * Questi valori sono i nomi con cui il sistema ritrova i dati dell'utente. Un cambio non dà nessun
 * errore: il programma riparte vuoto, con l'archivio vecchio ancora sul disco e irraggiungibile. Il
 * test non esiste per impedire di cambiarli, ma perché farlo costi una decisione e non una svista.
 */
describe('i nomi che non si cambiano', () => {
  it('l’origine di IndexedDB è app://truck-track', () => {
    expect(APP_SCHEME).toBe('app')
    expect(APP_HOST).toBe('truck-track')
    expect(APP_ORIGIN).toBe('app://truck-track')
  })

  it('la cartella dei dati si chiama «Truck Track»: Electron la legge da productName di package.json', () => {
    expect(PRODUCT_NAME).toBe('Truck Track')
    expect(pkg.productName).toBe(PRODUCT_NAME)
  })

  it('in sviluppo i dati stanno altrove, e non si può scambiare l’una con l’altra', () => {
    expect(DEV_DATA_FOLDER).not.toBe(PRODUCT_NAME)
    expect(DEV_DATA_FOLDER.startsWith(PRODUCT_NAME)).toBe(true)
  })

  it('l’identificativo di Windows è lo stesso nel programma e nell’installatore', () => {
    expect(builder.appId).toBe(APP_ID)
  })

  it('il nome del programma si dichiara in un posto solo: package.json, non la configurazione dell’installatore', () => {
    expect(builder.productName).toBeUndefined()
  })

  it('package.json punta al file che electron-vite produce', () => {
    expect(pkg.main).toBe('out/main/main.js')
  })
})
