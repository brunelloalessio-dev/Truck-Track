import { describe, expect, it } from 'vitest'
import { sumServiceMinutes } from './vehicleCosts'
import { sampleStop } from '@/entities/schemas.fixtures'
import type { Stop } from '@/entities/types'

/**
 * `sumServiceMinutes` è la riduzione che sei chiamanti scrivevano a mano e uno ometteva del tutto —
 * vedi il commento in `vehicleCosts.ts`. Funzione pura su un array: niente da montare, niente da
 * simulare, come `costs.test.ts`.
 *
 * I valori attesi sono calcolati a mano nei commenti, e non ripresi dal codice.
 */

function stop(overrides: Partial<Stop> = {}): Stop {
  return { ...sampleStop(), ...overrides }
}

describe('sumServiceMinutes', () => {
  it('un elenco vuoto non ha minuti di sosta', () => {
    expect(sumServiceMinutes([])).toBe(0)
  })

  it('una sola tappa vale i suoi minuti', () => {
    const stops = [stop({ serviceMinutes: 25 })]
    expect(sumServiceMinutes(stops)).toBe(25)
  })

  it('più tappe sommano i propri minuti', () => {
    // 25 + 10 + 40 = 75.
    const stops = [
      stop({ id: 's1', serviceMinutes: 25 }),
      stop({ id: 's2', serviceMinutes: 10 }),
      stop({ id: 's3', serviceMinutes: 40 }),
    ]
    expect(sumServiceMinutes(stops)).toBe(75)
  })

  it('una tappa a zero minuti non sposta il totale', () => {
    // 25 + 0 + 15 = 40.
    const stops = [
      stop({ id: 's1', serviceMinutes: 25 }),
      stop({ id: 's2', serviceMinutes: 0 }),
      stop({ id: 's3', serviceMinutes: 15 }),
    ]
    expect(sumServiceMinutes(stops)).toBe(40)
  })
})
