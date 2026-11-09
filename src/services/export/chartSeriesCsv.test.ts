import { describe, expect, it } from 'vitest'
import { seriesToCsv, type SeriesColumn } from './chartSeriesCsv'
import { readCsv } from './csvTestHelpers'

/** Una serie con la forma di `MonthlyPoint` dei report: il tipo vero sta in una feature. */
interface Point {
  month: string
  costo: number
  km: number
  nota?: string
}

const COLUMNS: SeriesColumn<Point>[] = [
  { header: 'Mese', value: (p) => p.month },
  { header: 'Costo (€)', value: (p) => p.costo },
  { header: 'Distanza (km)', decimals: 1, value: (p) => p.km },
  { header: 'Nota', value: (p) => p.nota },
]

describe('seriesToCsv', () => {
  const points: Point[] = [
    { month: '2026-06', costo: 1234.5, km: 980.25 },
    { month: '2026-07', costo: -80, km: 0, nota: '=cmd' },
  ]
  const csv = seriesToCsv(COLUMNS, points)

  it('scrive le intestazioni con le unità e un punto per riga, con la virgola decimale', () => {
    expect(readCsv(csv)).toEqual([
      ['Mese', 'Costo (€)', 'Distanza (km)', 'Nota'],
      ['2026-06', '1234,50', '980,3', ''],
      ['2026-07', '-80,00', '0,0', "'=cmd"],
    ])
  })

  it('il numero negativo di una serie resta un numero, il testo che sembra una formula no', () => {
    // `-80,00` senza apostrofo: sarebbe stato testo e non si sarebbe sommato.
    expect(csv).toContain(';-80,00;')
    expect(csv).toContain("'=cmd")
  })

  it('una serie vuota è la sola intestazione', () => {
    expect(readCsv(seriesToCsv(COLUMNS, []))).toEqual([
      ['Mese', 'Costo (€)', 'Distanza (km)', 'Nota'],
    ])
  })

  it('i decimali predefiniti sono due, e quelli di una colonna li cambiano', () => {
    expect(readCsv(seriesToCsv([{ header: 'x', value: () => 1 / 3 }], [1]))[1][0]).toBe('0,33')
    expect(
      readCsv(seriesToCsv([{ header: 'x', decimals: 4, value: () => 1 / 3 }], [1]))[1][0],
    ).toBe('0,3333')
  })
})
