import { describe, expect, it } from 'vitest'
import {
  draftFromRateCard,
  emptyRateCardDraft,
  emptyZoneDraft,
  rateCardFromDraft,
  zonesPerRegion,
} from './rateCardDraft'
import { carrierRateCardSchema } from '@/entities/carrierSchemas'
import { testRateCard } from '@/entities/carrier.fixtures'

function filled() {
  const draft = emptyRateCardDraft('2026-03-01')
  draft.flatRateMaxKg = '200'
  draft.secondBandMaxKg = '500'
  draft.fuelSurchargePercent = '12,5'
  draft.zones = [
    {
      ...emptyZoneDraft('Toscana', ['Toscana']),
      flatRate: '60',
      secondBandPerQuintal: '29',
      overPerQuintal: '27',
    },
  ]
  return draft
}

function card(draft = filled()) {
  const result = rateCardFromDraft(draft, 'car_1')
  if (!result.ok) throw new Error(result.error)
  return result.card
}

describe('rateCardFromDraft: unità di schermo → unità di base', () => {
  it('€/q.le diventano €/kg e le percentuali frazioni, senza rumore binario', () => {
    const { zones, fuelSurchargeRate, vatRate } = card()
    expect(zones[0].secondBandPerKg).toBe(0.29)
    expect(zones[0].overPerKg).toBe(0.27)
    expect(zones[0].flatRate).toBe(60)
    expect(fuelSurchargeRate).toBe(0.125)
    expect(vatRate).toBe(0.22)
  })

  it('un campo vuoto è null — «mancante» o «non nota» — e non zero', () => {
    const built = card()
    expect(built.ddtFee).toBeNull()
    expect(built.insurancePerKg).toBeNull()
    expect(built.cashOnDeliveryFee).toBeNull()
    const draft = filled()
    draft.zones[0].flatRate = ''
    expect(card(draft).zones[0].flatRate).toBeNull()
    // Zero scritto è zero: «non applicata».
    draft.ddtFee = '0'
    expect(card(draft).ddtFee).toBe(0)
  })

  it('il risultato passa lo schema del repository', () => {
    const built = { ...card(), id: 'crc_1', createdAt: '2026-03-01T08:00:00.000Z' }
    expect(carrierRateCardSchema.safeParse(built).success).toBe(true)
  })

  it('dice il primo campo che non si legge', () => {
    const draft = filled()
    draft.zones[0].overPerQuintal = 'tanto'
    const result = rateCardFromDraft(draft, 'car_1')
    expect(result).toEqual({ ok: false, error: 'Toscana, oltre: non è un numero' })
    const noThreshold = { ...filled(), flatRateMaxKg: '' }
    expect(rateCardFromDraft(noThreshold, 'car_1').ok).toBe(false)
  })

  it('accetta la virgola decimale', () => {
    const draft = filled()
    draft.zones[0].overPerQuintal = '27,5'
    expect(card(draft).zones[0].overPerKg).toBe(0.275)
  })
})

describe('draftFromRateCard: partire dal listino di prima', () => {
  it('andata e ritorno tornano al dato di partenza', () => {
    const original = testRateCard()
    const back = rateCardFromDraft(draftFromRateCard(original, '2026-06-01'), original.carrierId)
    expect(back.ok).toBe(true)
    if (!back.ok) return
    expect(back.card.validFrom).toBe('2026-06-01')
    expect(back.card.fuelSurchargeRate).toBe(original.fuelSurchargeRate)
    expect(back.card.vatRate).toBe(original.vatRate)
    expect(back.card.zones.map((zone) => zone.secondBandPerKg)).toEqual(
      original.zones.map((zone) => zone.secondBandPerKg),
    )
    // La zona senza forfait resta senza forfait: null non diventa zero nel giro.
    expect(back.card.zones[2].flatRate).toBeNull()
  })

  it('a schermo il quintale: 0,29 €/kg si legge 29', () => {
    const draft = draftFromRateCard(testRateCard(), '2026-06-01')
    expect(draft.zones[0].secondBandPerQuintal).toBe('29')
    expect(draft.vatPercent).toBe('22')
  })
})

describe('zonesPerRegion', () => {
  it('una zona per regione libera, saltando quelle già in una zona', () => {
    const zones = zonesPerRegion(['Toscana'])
    expect(zones).toHaveLength(19)
    expect(zones.some((zone) => zone.name === 'Toscana')).toBe(false)
    expect(zones.every((zone) => zone.regions.length === 1)).toBe(true)
  })
})
