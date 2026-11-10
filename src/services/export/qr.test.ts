// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { QR_QUIET_ZONE, qrDrawing, qrMatrix } from './qr'

/**
 * Il QR si calcola in Node **senza DOM** (ambiente `node` qui sopra): è la prova che la libreria non
 * tocca `document` né `window`. Uno scanner reale non si prova da qui — vedi D49 —: i test
 * verificano la **struttura** del disegno (quadrato, versione, tre riquadri di posizione, tracciato
 * coerente con la matrice), che è ciò che uno scanner cerca per primo.
 */

const MAPS_URL =
  'https://www.google.com/maps/dir/?api=1&origin=45.4384,10.9916&destination=45.5,11.1'

function url(length: number): string {
  const base = `https://www.google.com/maps/dir/?api=1&waypoints=`
  return base + '45.43840,10.99160|'.repeat(Math.ceil(length / 18)).slice(0, length - base.length)
}

/** Il riquadro di posizione: anello scuro 7×7, anello chiaro 5×5, centro scuro 3×3. */
function hasFinder(matrix: boolean[][], x0: number, y0: number): boolean {
  for (let dy = 0; dy < 7; dy++) {
    for (let dx = 0; dx < 7; dx++) {
      const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3))
      const dark = ring !== 2
      if (matrix[y0 + dy][x0 + dx] !== dark) return false
    }
  }
  return true
}

describe('qrMatrix', () => {
  it('è quadrata, di lato 4·versione + 17, con i tre riquadri di posizione', () => {
    const matrix = qrMatrix(MAPS_URL)
    const size = matrix.length
    expect((size - 17) % 4).toBe(0)
    expect(matrix.every((row) => row.length === size)).toBe(true)
    expect(hasFinder(matrix, 0, 0)).toBe(true)
    expect(hasFinder(matrix, size - 7, 0)).toBe(true)
    expect(hasFinder(matrix, 0, size - 7)).toBe(true)
  })

  it('è deterministica: lo stesso testo dà lo stesso disegno, un altro testo no', () => {
    expect(qrMatrix(MAPS_URL)).toEqual(qrMatrix(MAPS_URL))
    expect(qrMatrix(MAPS_URL)).not.toEqual(qrMatrix(`${MAPS_URL}&x=1`))
  })

  it('un collegamento da circa 2000 caratteri entra, con correzione media', () => {
    const long = url(2000)
    expect(long).toHaveLength(2000)
    const matrix = qrMatrix(long)
    // Versione alta ma entro la 40 (lato 177).
    expect(matrix.length).toBeGreaterThan(100)
    expect(matrix.length).toBeLessThanOrEqual(177)
    expect(hasFinder(matrix, 0, 0)).toBe(true)
  })

  it('un testo oltre la capienza della versione 40 fa errore invece di tacere', () => {
    expect(() => qrMatrix(url(3000))).toThrow()
  })
})

describe('qrDrawing', () => {
  const drawing = qrDrawing(MAPS_URL)
  const matrix = qrMatrix(MAPS_URL)

  it('ha la zona di quiete di quattro moduli per lato', () => {
    expect(drawing.modules).toBe(matrix.length)
    expect(drawing.size).toBe(matrix.length + 2 * QR_QUIET_ZONE)
  })

  it('il tracciato copre esattamente i moduli scuri: nessuno in più, nessuno in meno', () => {
    const painted = new Set<string>()
    for (const [, x, y, width] of drawing.path.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
      for (let i = 0; i < Number(width); i++) painted.add(`${Number(x) + i},${y}`)
    }
    const dark = new Set<string>()
    matrix.forEach((row, y) =>
      row.forEach((on, x) => {
        if (on) dark.add(`${x + QR_QUIET_ZONE},${y + QR_QUIET_ZONE}`)
      }),
    )
    expect(painted).toEqual(dark)
  })

  it('non dichiara colori: lo decide il contenitore', () => {
    expect(drawing.path).not.toMatch(/#|rgb|fill|stroke/)
  })
})
