// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  CHANGE_TOLERANCE,
  DEFAULT_SIZE,
  hasChanged,
  planOpening,
  settleBounds,
  type Rect,
  type SavedWindow,
} from './windowBounds'

const PRIMARY: Rect = { x: 0, y: 0, width: 1920, height: 1040 }
const WIDE_SECOND: Rect = { x: 1920, y: 0, width: 1280, height: 1024 }

const saved = (bounds: Rect, maximized = false): SavedWindow => ({ bounds, maximized })

describe('planOpening', () => {
  it('senza niente di salvato apre alla misura predefinita, senza posizione', () => {
    const plan = planOpening(null, [PRIMARY], PRIMARY)
    expect(plan.bounds).toBeNull()
    expect(plan.size).toEqual(DEFAULT_SIZE)
    expect(plan.maximized).toBe(false)
  })

  it('stringe la misura predefinita all’area di lavoro: su 1366×768 860 di altezza esce dallo schermo', () => {
    const low: Rect = { x: 0, y: 0, width: 1366, height: 728 }
    expect(planOpening(null, [low], low).size).toEqual({ width: 1360, height: 728 })
    const narrow: Rect = { x: 0, y: 0, width: 1100, height: 900 }
    expect(planOpening(null, [narrow], narrow).size).toEqual({ width: 1100, height: 860 })
  })

  it('riporta dentro uno schermo la finestra salvata', () => {
    const plan = planOpening(saved({ x: 100, y: 80, width: 1300, height: 800 }), [PRIMARY], PRIMARY)
    expect(plan.bounds).toEqual({ x: 100, y: 80, width: 1300, height: 800 })
  })

  it('ricorda «massimizzata»', () => {
    const plan = planOpening(
      saved({ x: 0, y: 0, width: 1500, height: 900 }, true),
      [PRIMARY],
      PRIMARY,
    )
    expect(plan.maximized).toBe(true)
  })

  it('una finestra massimizzata su un monitor scollegato si apre comunque massimizzata', () => {
    // Era il difetto: «massimizzata» dipendeva da `bounds`, che qui è `null`.
    const onSecond = saved({ x: 2100, y: 100, width: 1000, height: 700 }, true)
    const plan = planOpening(onSecond, [PRIMARY], PRIMARY)
    expect(plan.bounds).toBeNull()
    expect(plan.maximized).toBe(true)
  })

  it('con lo schermo ancora collegato la stessa finestra resta dov’era', () => {
    const onSecond = saved({ x: 2100, y: 100, width: 1000, height: 700 }, true)
    expect(planOpening(onSecond, [PRIMARY, WIDE_SECOND], PRIMARY).bounds).toEqual(onSecond.bounds)
  })
})

describe('hasChanged, il confine della tolleranza', () => {
  const opened = saved({ x: 100, y: 100, width: 1200, height: 800 })
  const moved = (dx: number): SavedWindow => saved({ ...opened.bounds, x: 100 + dx })

  it('la tolleranza è di 4 px: fino a 4 non è cambiata, da 5 sì', () => {
    expect(CHANGE_TOLERANCE).toBe(4)
    expect(hasChanged(opened, moved(4))).toBe(false)
    expect(hasChanged(opened, moved(-4))).toBe(false)
    expect(hasChanged(opened, moved(5))).toBe(true)
    expect(hasChanged(opened, moved(-5))).toBe(true)
  })
})

describe('settleBounds', () => {
  const inflate = (w: SavedWindow, by: number): SavedWindow =>
    saved({ ...w.bounds, width: w.bounds.width + by, height: w.bounds.height + by }, w.maximized)

  it('tiene i valori del file per i lati che non si sono mossi', () => {
    const file = saved({ x: 100, y: 100, width: 1200, height: 800 })
    const opening = inflate(file, 2) // la rilettura gonfiata dall'arrotondamento
    const now = saved({ ...opening.bounds, x: 400 }) // l'utente ha spostato solo x
    const result = settleBounds(file, opening, now)
    expect(result.bounds).toEqual({ x: 400, y: 100, width: 1200, height: 800 })
  })

  it('salva i lati che sono cambiati davvero', () => {
    const file = saved({ x: 100, y: 100, width: 1200, height: 800 })
    const opening = inflate(file, 2)
    const now = saved({ ...opening.bounds, width: 1500 })
    expect(settleBounds(file, opening, now).bounds.width).toBe(1500)
  })

  it('senza un file precedente salva la rilettura', () => {
    const opening = saved({ x: 10, y: 10, width: 1360, height: 860 })
    const now = saved({ x: 300, y: 10, width: 1360, height: 860 })
    expect(settleBounds(null, opening, now).bounds).toEqual(now.bounds)
  })

  it('porta con sé lo stato massimizzata di adesso', () => {
    const file = saved({ x: 100, y: 100, width: 1200, height: 800 })
    expect(settleBounds(file, file, { ...file, maximized: true }).maximized).toBe(true)
  })

  it('quattro aperture, ognuna con uno spostamento, non fanno crescere larghezza e altezza', () => {
    // Il difetto misurato: 1073 → 1079 in quattro cicli. Qui l'arrotondamento aggiunge 2 px a ogni
    // rilettura, e l'utente sposta la finestra di 50 px a ogni sessione.
    let file = saved({ x: 100, y: 100, width: 1073, height: 692 })
    for (let session = 1; session <= 4; session++) {
      const opening = inflate(file, 2)
      const now = saved({ ...opening.bounds, x: opening.bounds.x + 50 })
      expect(hasChanged(opening, now)).toBe(true)
      file = settleBounds(file, opening, now)
    }
    expect(file.bounds.width).toBe(1073)
    expect(file.bounds.height).toBe(692)
    expect(file.bounds.x).toBe(300)
  })
})
