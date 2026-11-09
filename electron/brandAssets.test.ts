// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (name: string): Buffer => readFileSync(`resources/${name}`)

/**
 * Le immagini dell'installer le genera `scripts/make-brand-assets.mjs` e si giudicano a occhio, ma
 * la **misura** no: NSIS le vuole esatte, e una barra laterale di 166×316 viene stirata o rifiutata
 * in silenzio. Qui si controlla quello che una macchina può controllare.
 */
describe('immagini del marchio', () => {
  const bmp = (name: string) => {
    const file = read(name)
    return {
      magic: file.toString('ascii', 0, 2),
      width: file.readInt32LE(18),
      height: file.readInt32LE(22),
      bits: file.readUInt16LE(28),
    }
  }

  it('la barra laterale dell’installer è un BMP a 24 bit di 164×314', () => {
    expect(bmp('installerSidebar.bmp')).toEqual({ magic: 'BM', width: 164, height: 314, bits: 24 })
  })

  it('l’intestazione dell’installer è un BMP a 24 bit di 150×57', () => {
    expect(bmp('installerHeader.bmp')).toEqual({ magic: 'BM', width: 150, height: 57, bits: 24 })
  })

  it('l’icona è un ICO con le sette misure che Windows chiede', () => {
    const ico = read('icon.ico')
    expect(ico.readUInt16LE(2)).toBe(1) // tipo: icona
    const count = ico.readUInt16LE(4)
    expect(count).toBe(7)
    const sizes = Array.from({ length: count }, (_, i) => ico[6 + i * 16] || 256)
    expect(sizes).toEqual([16, 24, 32, 48, 64, 128, 256])
  })

  it('ogni voce dell’ICO è un PNG', () => {
    const ico = read('icon.ico')
    for (let i = 0; i < ico.readUInt16LE(4); i++) {
      const offset = ico.readUInt32LE(6 + i * 16 + 12)
      expect(ico.toString('ascii', offset + 1, offset + 4)).toBe('PNG')
    }
  })

  it('icon.png è un PNG di 512×512', () => {
    const png = read('icon.png')
    expect(png.toString('ascii', 1, 4)).toBe('PNG')
    expect(png.readUInt32BE(16)).toBe(512)
    expect(png.readUInt32BE(20)).toBe(512)
  })
})
