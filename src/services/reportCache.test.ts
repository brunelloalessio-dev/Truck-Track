import { describe, expect, it } from 'vitest'
import { memoize, refTag } from './reportCache'

describe('memoize', () => {
  it('richiama compute la prima volta e restituisce il valore memorizzato la seconda, a parità di chiave', () => {
    let calls = 0
    const compute = () => {
      calls++
      return { total: 42 }
    }

    const first = memoize(['a', 1], compute)
    const second = memoize(['a', 1], compute)

    expect(calls).toBe(1)
    expect(second).toBe(first)
  })

  it('ricalcola quando anche una sola parte della chiave cambia', () => {
    let calls = 0
    const compute = () => {
      calls++
      return calls
    }

    memoize(['b', 1], compute)
    memoize(['b', 2], compute)

    expect(calls).toBe(2)
  })
})

describe('refTag', () => {
  it('dà lo stesso tag allo stesso riferimento, e un tag diverso a un riferimento diverso', () => {
    const arrayA: unknown[] = []
    const arrayB: unknown[] = []

    expect(refTag(arrayA)).toBe(refTag(arrayA))
    expect(refTag(arrayA)).not.toBe(refTag(arrayB))
  })

  it('due array con lo stesso contenuto ma riferimenti diversi hanno tag diversi', () => {
    const first = [1, 2, 3]
    const second = [1, 2, 3]

    expect(refTag(first)).not.toBe(refTag(second))
  })
})
