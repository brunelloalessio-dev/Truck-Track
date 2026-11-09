// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { fitToDisplays, hasChanged, MIN_SIZE, parseSavedWindow, type Rect } from './windowBounds'

const SCREEN: Rect = { x: 0, y: 0, width: 1920, height: 1040 }
const SECOND: Rect = { x: 1920, y: 0, width: 1280, height: 1024 }

describe('parseSavedWindow', () => {
  const valid = { bounds: { x: 100, y: 50, width: 1200, height: 800 }, maximized: true }

  it('rilegge un file buono', () => {
    expect(parseSavedWindow(valid)).toEqual(valid)
  })

  it('tratta «massimizzata» come falso se non è esattamente true', () => {
    expect(parseSavedWindow({ ...valid, maximized: 'sì' })?.maximized).toBe(false)
    expect(parseSavedWindow({ bounds: valid.bounds })?.maximized).toBe(false)
  })

  it('scarta tutto ciò che non è una finestra', () => {
    expect(parseSavedWindow(null)).toBeNull()
    expect(parseSavedWindow('testo')).toBeNull()
    expect(parseSavedWindow({})).toBeNull()
    expect(parseSavedWindow({ bounds: null })).toBeNull()
    expect(parseSavedWindow({ bounds: { x: 1, y: 2, width: 'larga', height: 800 } })).toBeNull()
    expect(parseSavedWindow({ bounds: { x: NaN, y: 0, width: 1200, height: 800 } })).toBeNull()
  })

  it('scarta una finestra minimizzata: le sue coordinate sono -32000', () => {
    const minimized = { bounds: { x: -32000, y: -32000, width: 160, height: 28 }, maximized: false }
    expect(parseSavedWindow(minimized)).toBeNull()
  })

  it('scarta una finestra sotto la misura minima', () => {
    const tiny = { x: 0, y: 0, width: MIN_SIZE.width - 1, height: 900 }
    expect(parseSavedWindow({ bounds: tiny })).toBeNull()
  })
})

describe('hasChanged', () => {
  const opened = { bounds: { x: 127, y: 82, width: 1073, height: 692 }, maximized: false }

  it('non considera cambiata una finestra rilevata con un arrotondamento di 1-2 px', () => {
    // Il difetto misurato: 1073 → 1074 → 1076 → 1078 → 1079 senza che nessuno toccasse niente.
    const rounded = { ...opened, bounds: { ...opened.bounds, width: 1075, height: 694 } }
    expect(hasChanged(opened, rounded)).toBe(false)
    expect(hasChanged(opened, opened)).toBe(false)
  })

  it('considera cambiata una finestra spostata o ridimensionata davvero', () => {
    const moved = { ...opened, bounds: { ...opened.bounds, x: 300 } }
    const resized = { ...opened, bounds: { ...opened.bounds, height: 900 } }
    expect(hasChanged(opened, moved)).toBe(true)
    expect(hasChanged(opened, resized)).toBe(true)
  })

  it('considera cambiata una finestra massimizzata o ripristinata', () => {
    expect(hasChanged(opened, { ...opened, maximized: true })).toBe(true)
    expect(hasChanged({ ...opened, maximized: true }, opened)).toBe(true)
  })
})

describe('fitToDisplays', () => {
  it('lascia com’è una finestra già dentro uno schermo', () => {
    const saved = { x: 100, y: 80, width: 1300, height: 800 }
    expect(fitToDisplays(saved, [SCREEN])).toEqual(saved)
  })

  it('restituisce null se lo schermo su cui stava non c’è più', () => {
    const onSecond = { x: 2100, y: 100, width: 1000, height: 700 }
    expect(fitToDisplays(onSecond, [SCREEN])).toBeNull()
    expect(fitToDisplays(onSecond, [SCREEN, SECOND])).toEqual(onSecond)
  })

  it('restituisce null se ne resta visibile troppo poco', () => {
    // Solo 40 px dentro lo schermo: non si riuscirebbe ad afferrare la barra del titolo.
    expect(fitToDisplays({ x: 1880, y: 100, width: 1000, height: 700 }, [SCREEN])).toBeNull()
  })

  it('restringe una finestra più grande dello schermo', () => {
    const huge = { x: 0, y: 0, width: 2600, height: 1500 }
    expect(fitToDisplays(huge, [SCREEN])).toEqual({ x: 0, y: 0, width: 1920, height: 1040 })
  })

  it('riporta dentro uno schermo una finestra che ne esce a destra e in basso', () => {
    const spilling = { x: 1000, y: 600, width: 1300, height: 800 }
    expect(fitToDisplays(spilling, [SCREEN])).toEqual({ x: 620, y: 240, width: 1300, height: 800 })
  })

  it('sceglie lo schermo in cui la finestra è più visibile', () => {
    // A cavallo: 300 px sul primo, 700 sul secondo → sta sul secondo.
    const straddling = { x: 1620, y: 100, width: 1000, height: 700 }
    const fitted = fitToDisplays(straddling, [SCREEN, SECOND])
    expect(fitted?.x).toBeGreaterThanOrEqual(SECOND.x)
  })
})
