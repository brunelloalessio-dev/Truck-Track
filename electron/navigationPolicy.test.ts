// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { externalTarget, isInternalUrl } from './navigationPolicy'

describe('isInternalUrl', () => {
  it('accetta il programma in produzione', () => {
    expect(isInternalUrl('app://truck-track/')).toBe(true)
    expect(isInternalUrl('app://truck-track/fleet/veh_1?tab=costi')).toBe(true)
  })

  it('non accetta un altro host sullo stesso schema', () => {
    expect(isInternalUrl('app://altro-host/')).toBe(false)
  })

  it('accetta il server di sviluppo solo se è stato dichiarato', () => {
    expect(isInternalUrl('http://localhost:5173/trips')).toBe(false)
    expect(isInternalUrl('http://localhost:5173/trips', 'http://localhost:5173/')).toBe(true)
    expect(isInternalUrl('http://localhost:5174/', 'http://localhost:5173/')).toBe(false)
  })

  it('non accetta nient’altro', () => {
    expect(isInternalUrl('https://example.com/')).toBe(false)
    expect(isInternalUrl('file:///C:/Windows/win.ini')).toBe(false)
    expect(isInternalUrl('javascript:alert(1)')).toBe(false)
    expect(isInternalUrl('non un indirizzo')).toBe(false)
  })
})

describe('externalTarget', () => {
  it('lascia passare solo https', () => {
    expect(externalTarget('https://www.openstreetmap.org/copyright')).toBe(
      'https://www.openstreetmap.org/copyright',
    )
    expect(externalTarget('http://example.com/')).toBeNull()
    expect(externalTarget('file:///C:/Windows/win.ini')).toBeNull()
    expect(externalTarget('javascript:alert(1)')).toBeNull()
    expect(externalTarget('ms-settings:network')).toBeNull()
    expect(externalTarget('')).toBeNull()
  })
})
