// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { loadTheme, parseTheme, saveTheme } from './themeState'

describe('parseTheme', () => {
  it('accetta solo i due temi noti', () => {
    expect(parseTheme('dark')).toBe('dark')
    expect(parseTheme('light')).toBe('light')
    expect(parseTheme('system')).toBeNull()
    expect(parseTheme('DARK')).toBeNull()
    expect(parseTheme(undefined)).toBeNull()
    expect(parseTheme(1)).toBeNull()
    expect(parseTheme({ theme: 'dark' })).toBeNull()
  })
})

describe('loadTheme / saveTheme', () => {
  let dir: string
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'truck-track-theme-'))
  })
  afterEach(() => rmSync(dir, { recursive: true, force: true }))

  it('parte dallo scuro, come index.html, se non c’è niente di salvato', () => {
    expect(loadTheme(join(dir, 'theme.txt'))).toBe('dark')
  })

  it('ricorda l’ultimo tema', () => {
    const file = join(dir, 'theme.txt')
    saveTheme(file, 'light')
    expect(loadTheme(file)).toBe('light')
    saveTheme(file, 'dark')
    expect(loadTheme(file)).toBe('dark')
  })

  it('ripiega sullo scuro se il file è rovinato', () => {
    const file = join(dir, 'theme.txt')
    writeFileSync(file, 'quello che capita')
    expect(loadTheme(file)).toBe('dark')
  })

  it('non lancia se non riesce a scrivere', () => {
    expect(() =>
      saveTheme(join(dir, 'cartella', 'inesistente', 'theme.txt'), 'light'),
    ).not.toThrow()
  })
})
