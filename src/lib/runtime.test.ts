import { afterEach, describe, expect, it, vi } from 'vitest'
import { currentRuntime, runtimeOf } from './runtime'

const CHROME =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.8078.80 Safari/537.36'
// Misurato su Electron 45.2.3 con uno script isolato: è lo user agent che il guscio presenta.
const ELECTRON = `${CHROME.replace(' Safari/537.36', '')} Electron/45.2.3 Safari/537.36`

afterEach(() => {
  vi.restoreAllMocks()
})

describe('runtimeOf', () => {
  it('un browser qualunque, su http o https, è «browser»', () => {
    expect(runtimeOf({ protocol: 'https:', userAgent: CHROME })).toBe('browser')
    expect(runtimeOf({ protocol: 'http:', userAgent: CHROME })).toBe('browser')
  })

  it('lo schema del programma installato basta, qualunque sia lo user agent', () => {
    expect(runtimeOf({ protocol: 'app:', userAgent: CHROME })).toBe('desktop')
    expect(runtimeOf({ protocol: 'app:', userAgent: '' })).toBe('desktop')
  })

  it('in sviluppo il guscio mostra http://localhost: lo riconosce lo user agent', () => {
    expect(runtimeOf({ protocol: 'http:', userAgent: ELECTRON })).toBe('desktop')
  })

  it('la parola «Electron» senza un numero di versione non basta', () => {
    expect(runtimeOf({ protocol: 'https:', userAgent: `${CHROME} Electron` })).toBe('browser')
    expect(runtimeOf({ protocol: 'https:', userAgent: `${CHROME} NotElectron/1` })).toBe('browser')
  })

  it('lo user agent del browser integrato di Claude non è il guscio', () => {
    const embedded =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/4.23118.0 Chrome/152.0.7977.167 Safari/537.36 MSIX'
    expect(runtimeOf({ protocol: 'http:', userAgent: embedded })).toBe('browser')
  })
})

describe('currentRuntime', () => {
  it('in jsdom, che non è Electron, è «browser»', () => {
    expect(currentRuntime()).toBe('browser')
  })

  it('legge lo user agent a ogni chiamata, non una volta sola', () => {
    const agent = vi.spyOn(window.navigator, 'userAgent', 'get')
    agent.mockReturnValue(ELECTRON)
    expect(currentRuntime()).toBe('desktop')
    agent.mockReturnValue(CHROME)
    expect(currentRuntime()).toBe('browser')
  })
})
