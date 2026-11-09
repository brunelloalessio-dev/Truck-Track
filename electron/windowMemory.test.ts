// @vitest-environment node
import type { BrowserWindow } from 'electron'
import { EventEmitter } from 'node:events'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { Rect, SavedWindow } from './windowBounds'
import { rememberWindow } from './windowMemory'

/**
 * Una finestra finta: solo ciò che `rememberWindow` usa. Il comportamento di Electron — l'arrotondamento
 * di `getNormalBounds` allo schermo al 110% — si simula con `inflate`, perché è quello il difetto.
 */
class FakeWindow extends EventEmitter {
  normal: Rect
  maximized = false
  constructor(normal: Rect) {
    super()
    this.normal = normal
  }
  getNormalBounds(): Rect {
    return { ...this.normal }
  }
  isMaximized(): boolean {
    return this.maximized
  }
}

const asWindow = (win: FakeWindow): BrowserWindow => win as unknown as BrowserWindow
const read = (file: string): SavedWindow => JSON.parse(readFileSync(file, 'utf8')) as SavedWindow

describe('rememberWindow', () => {
  let dir: string
  let file: string
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'truck-track-window-'))
    file = join(dir, 'window-state.json')
  })
  afterEach(() => rmSync(dir, { recursive: true, force: true }))

  const onFile: SavedWindow = {
    bounds: { x: 100, y: 80, width: 1200, height: 800 },
    maximized: false,
  }

  it('non scrive niente se la finestra non è stata toccata', () => {
    const win = new FakeWindow({ x: 100, y: 80, width: 1202, height: 802 }) // rilettura gonfiata
    rememberWindow(asWindow(win), file, onFile)
    win.emit('ready-to-show')
    win.emit('close')
    expect(existsSync(file)).toBe(false)
  })

  it('scrive quando la finestra è stata spostata, tenendo i lati che non si sono mossi', () => {
    const win = new FakeWindow({ x: 100, y: 80, width: 1202, height: 802 })
    rememberWindow(asWindow(win), file, onFile)
    win.emit('ready-to-show')
    win.normal = { x: 400, y: 80, width: 1202, height: 802 }
    win.emit('close')
    expect(read(file).bounds).toEqual({ x: 400, y: 80, width: 1200, height: 800 })
  })

  it('scrive quando la finestra è stata massimizzata', () => {
    const win = new FakeWindow({ x: 100, y: 80, width: 1202, height: 802 })
    rememberWindow(asWindow(win), file, onFile)
    win.emit('ready-to-show')
    win.maximized = true
    win.emit('close')
    expect(read(file).maximized).toBe(true)
  })

  it('senza uno stato precedente, e con la finestra mai toccata, non scrive', () => {
    const win = new FakeWindow({ x: 20, y: 0, width: 1360, height: 860 })
    rememberWindow(asWindow(win), file, null)
    win.emit('ready-to-show')
    win.emit('close')
    expect(existsSync(file)).toBe(false)
  })

  it('se il primo disegno non è mai arrivato salva ciò che c’è', () => {
    const win = new FakeWindow({ x: 50, y: 50, width: 1000, height: 700 })
    rememberWindow(asWindow(win), file, null)
    win.emit('close') // nessun `ready-to-show`
    expect(read(file).bounds).toEqual({ x: 50, y: 50, width: 1000, height: 700 })
  })

  it('quattro sessioni di fila non fanno crescere la misura', () => {
    // Ogni sessione: il sistema rilegge la finestra 2 px più grande, l'utente la sposta di 30 px.
    let current: SavedWindow = onFile
    for (let session = 0; session < 4; session++) {
      const win = new FakeWindow({
        x: current.bounds.x,
        y: current.bounds.y,
        width: current.bounds.width + 2,
        height: current.bounds.height + 2,
      })
      rememberWindow(asWindow(win), file, current)
      win.emit('ready-to-show')
      win.normal = { ...win.normal, x: win.normal.x + 30 }
      win.emit('close')
      current = read(file)
    }
    expect(current.bounds.width).toBe(1200)
    expect(current.bounds.height).toBe(800)
    expect(current.bounds.x).toBe(220)
  })
})
