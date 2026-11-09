// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { loadWindowState, saveWindowState } from './windowStateFile'

describe('windowStateFile', () => {
  let dir: string
  let file: string
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'truck-track-state-'))
    file = join(dir, 'window-state.json')
  })
  afterEach(() => rmSync(dir, { recursive: true, force: true }))

  const state = { bounds: { x: 12, y: 34, width: 1100, height: 700 }, maximized: true }

  it('scrive e rilegge la stessa finestra', () => {
    saveWindowState(file, state)
    expect(loadWindowState(file)).toEqual(state)
  })

  it('un file che non c’è vuol dire «niente di salvato»', () => {
    expect(loadWindowState(file)).toBeNull()
  })

  it('un file rovinato non impedisce l’avvio', () => {
    writeFileSync(file, '{"bounds": {"x": 1, "y"')
    expect(loadWindowState(file)).toBeNull()
    writeFileSync(file, 'non è JSON')
    expect(loadWindowState(file)).toBeNull()
  })

  it('un file con la forma sbagliata viene scartato', () => {
    writeFileSync(file, JSON.stringify({ bounds: { x: 'a', y: 1, width: 1000, height: 700 } }))
    expect(loadWindowState(file)).toBeNull()
  })

  it('non lancia se non riesce a scrivere', () => {
    expect(() => saveWindowState(join(dir, 'non', 'esiste', 'w.json'), state)).not.toThrow()
  })

  it('scrive JSON leggibile', () => {
    saveWindowState(file, state)
    expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual(state)
  })
})
