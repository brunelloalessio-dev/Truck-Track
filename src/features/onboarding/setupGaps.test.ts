import { describe, expect, it } from 'vitest'
import type { SetupProgress } from '@/app/data'
import {
  SETUP_ACTION_RESUME,
  SETUP_ACTION_START,
  SETUP_GAP_WORDS,
  gatedBySetup,
  missingGaps,
  setupActionLabel,
} from './setupGaps'

function progress(partial: Partial<SetupProgress> = {}): SetupProgress {
  return { hasCompany: true, hasDepot: true, hasVehicle: true, ...partial }
}

describe('missingGaps', () => {
  it('senza niente, per un pulsante che pretende il titolare, dice solo il titolare', () => {
    const gaps = missingGaps(progress({ hasCompany: false, hasDepot: false, hasVehicle: false }), [
      'company',
    ])
    expect(gaps.map((gap) => gap.gap)).toEqual(['company'])
    expect(gaps[0].missing).toBe('Un’azienda o il tuo garage')
  })

  it('non nomina ciò che il pulsante non pretende: manca anche il mezzo, ma non lo blocca', () => {
    const gaps = missingGaps(progress({ hasDepot: false, hasVehicle: false }), ['depot'])
    expect(gaps.map((gap) => gap.gap)).toEqual(['depot'])
    expect(gaps[0].missing).toBe('La sede da cui partono i viaggi')
  })

  it('è vuoto quando ciò che serve c’è, anche se altro manca', () => {
    expect(missingGaps(progress({ hasVehicle: false }), ['company', 'depot'])).toEqual([])
  })

  it('tiene l’ordine in cui il percorso guidato le chiede, qualunque sia quello di `needs`', () => {
    const none = progress({ hasCompany: false, hasDepot: false, hasVehicle: false })
    expect(missingGaps(none, ['vehicle', 'company']).map((gap) => gap.gap)).toEqual([
      'company',
      'vehicle',
    ])
  })
})

describe('setupActionLabel', () => {
  it('comincia chi non ha un titolare, riprende chi ce l’ha già', () => {
    expect(setupActionLabel(progress({ hasCompany: false }))).toBe(SETUP_ACTION_START)
    expect(setupActionLabel(progress({ hasDepot: false }))).toBe(SETUP_ACTION_RESUME)
  })
})

describe('le parole', () => {
  it('sono tre, una per cosa, e ognuna ha la forma «c’è» e la forma «manca»', () => {
    expect(SETUP_GAP_WORDS.map((words) => words.gap)).toEqual(['company', 'depot', 'vehicle'])
    for (const words of SETUP_GAP_WORDS) {
      expect(words.done.length).toBeGreaterThan(0)
      expect(words.missing.length).toBeGreaterThan(0)
    }
  })
})

describe('gatedBySetup', () => {
  it('spegne e spiega insieme: lo stesso valore decide entrambe le prop', () => {
    expect(gatedBySetup(true, 'nota')).toEqual({ disabled: true, 'aria-describedby': 'nota' })
  })

  it('con ciò che serve il pulsante è acceso e non rimanda a una riga che non c’è', () => {
    expect(gatedBySetup(false, 'nota')).toEqual({
      disabled: false,
      'aria-describedby': undefined,
    })
  })
})
