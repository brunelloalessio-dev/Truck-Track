import { describe, expect, it } from 'vitest'
import { roundCents } from './money'

describe('roundCents', () => {
  it('arrotonda al centesimo', () => {
    expect(roundCents(1.234)).toBe(1.23)
    expect(roundCents(1.236)).toBe(1.24)
    expect(roundCents(0)).toBe(0)
  })

  it('regge la rappresentazione binaria: 201 × 0,29 fa 58,29 come in fattura', () => {
    expect(roundCents(201 * 0.29)).toBe(58.29)
  })

  it("DICHIARA il cambio sui report: sul limite del centesimo vale l'addendo, non Math.round puro", () => {
    // Prima `analytics.ts` aveva un suo arrotondamento senza addendo: 1.005 (che in binario è
    // 1.00499999…) diventava 1, ora diventa 1,01 come in fattura. È l'unica differenza, ed è
    // voluta: un solo arrotondamento per tutto il progetto.
    expect(Math.round(1.005 * 100) / 100).toBe(1)
    expect(roundCents(1.005)).toBe(1.01)
  })
})
