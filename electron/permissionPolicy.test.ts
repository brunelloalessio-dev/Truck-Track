// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { ALLOWED_PERMISSIONS, isPermissionAllowed } from './permissionPolicy'

const ORIGIN = 'app://truck-track/'

describe('isPermissionAllowed', () => {
  it('concede la conservazione dell archivio al programma', () => {
    expect(isPermissionAllowed('persistent-storage', ORIGIN)).toBe(true)
  })

  it('concede la scrittura negli appunti, che serve alla copia degli indirizzi', () => {
    expect(isPermissionAllowed('clipboard-sanitized-write', ORIGIN)).toBe(true)
  })

  it('nega tutto il resto: ciò che il programma non usa non si concede', () => {
    for (const permission of [
      'geolocation',
      'media',
      'notifications',
      'clipboard-read',
      'fullscreen',
      'automatic-fullscreen',
      'midi',
      'midiSysex',
      'hid',
      'usb',
      'serial',
      'openExternal',
      'display-capture',
      'idle-detection',
      'pointerLock',
      'fileSystem',
      'unknown',
      '',
    ]) {
      expect(isPermissionAllowed(permission, ORIGIN), permission).toBe(false)
    }
  })

  it('nega anche un permesso dell elenco a chi non è il programma', () => {
    expect(isPermissionAllowed('persistent-storage', 'https://example.com/')).toBe(false)
    expect(isPermissionAllowed('persistent-storage', 'app://altro-host/')).toBe(false)
    expect(isPermissionAllowed('persistent-storage', 'file:///C:/pagina.html')).toBe(false)
    expect(isPermissionAllowed('persistent-storage', '')).toBe(false)
    expect(isPermissionAllowed('persistent-storage', 'non un indirizzo')).toBe(false)
  })

  it('in sviluppo concede al server di Vite, ma solo se è stato dichiarato', () => {
    const dev = 'http://localhost:5173/'
    expect(isPermissionAllowed('persistent-storage', dev)).toBe(false)
    expect(isPermissionAllowed('persistent-storage', dev, dev)).toBe(true)
    expect(isPermissionAllowed('persistent-storage', 'http://localhost:5174/', dev)).toBe(false)
    expect(isPermissionAllowed('geolocation', dev, dev)).toBe(false)
  })
})

describe('ALLOWED_PERMISSIONS', () => {
  it('contiene `persistent-storage`: negarla spegne `navigator.storage.persisted()`', () => {
    // Misurato su Electron 45.2.3: con un gestore che nega tutto, `persisted()` e `persist()` valgono
    // `false`. L'archivio perderebbe la conservazione in silenzio, senza nessun errore. Chi toglie
    // questa riga deve prima rifare la misura, e cambiare questo test con il numero nuovo.
    expect(ALLOWED_PERMISSIONS).toContain('persistent-storage')
  })

  it('è corto: ogni permesso in più è una superficie in più', () => {
    expect(ALLOWED_PERMISSIONS).toHaveLength(2)
  })
})
