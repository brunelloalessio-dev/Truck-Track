import { describe, expect, it } from 'vitest'
import { carrierRateCardSchema, carrierSchema } from './carrierSchemas'
import { canHaveCarriers } from './carrier'
import { testCarrier, testRateCard } from '@/entities/carrier.fixtures'
import type { CarrierRateCard, CarrierZone } from './carrier'

function withZone(patch: Partial<CarrierZone>, index = 0): CarrierRateCard {
  const card = testRateCard()
  return { ...card, zones: card.zones.map((z, i) => (i === index ? { ...z, ...patch } : z)) }
}

describe('carrierSchema', () => {
  it('accetta un vettore completo, attivo o archiviato', () => {
    expect(carrierSchema.safeParse(testCarrier()).success).toBe(true)
    const archived = testCarrier({ archivedAt: '2026-03-01T00:00:00.000Z' })
    expect(carrierSchema.safeParse(archived).success).toBe(true)
  })

  it('respinge un vettore senza nome', () => {
    expect(carrierSchema.safeParse(testCarrier({ name: '' })).success).toBe(false)
  })
})

describe('carrierRateCardSchema', () => {
  it('accetta il listino di prova', () => {
    expect(carrierRateCardSchema.safeParse(testRateCard()).success).toBe(true)
  })

  it('una tariffa vuota è ammessa, una negativa no', () => {
    expect(carrierRateCardSchema.safeParse(withZone({ flatRate: null })).success).toBe(true)
    expect(carrierRateCardSchema.safeParse(withZone({ flatRate: -1 })).success).toBe(false)
  })

  it('una voce accessoria può mancare; l’IVA no', () => {
    const card = testRateCard({ ddtFee: null, insurancePerKg: null, fuelSurchargeRate: null })
    expect(carrierRateCardSchema.safeParse(card).success).toBe(true)
    expect(carrierRateCardSchema.safeParse({ ...testRateCard(), vatRate: null }).success).toBe(
      false,
    )
  })

  it('una percentuale scritta per intero non è una frazione', () => {
    expect(carrierRateCardSchema.safeParse(testRateCard({ vatRate: 22 })).success).toBe(false)
    expect(carrierRateCardSchema.safeParse(testRateCard({ fuelSurchargeRate: 12 })).success).toBe(
      false,
    )
  })

  it('le fasce si susseguono, e il forfait ha un peso', () => {
    const inverted = testRateCard({ flatRateMaxKg: 500, secondBandMaxKg: 200 })
    expect(carrierRateCardSchema.safeParse(inverted).success).toBe(false)
    expect(carrierRateCardSchema.safeParse(testRateCard({ flatRateMaxKg: 0 })).success).toBe(false)
  })

  it('una validità che finisce prima di cominciare è respinta', () => {
    const card = testRateCard({ validFrom: '2026-06-01', validUntil: '2026-05-31' })
    expect(carrierRateCardSchema.safeParse(card).success).toBe(false)
    const sameDay = testRateCard({ validFrom: '2026-06-01', validUntil: '2026-06-01' })
    expect(carrierRateCardSchema.safeParse(sameDay).success).toBe(true)
  })

  it('una regione sta in una zona sola', () => {
    const twice = withZone({ regions: ['Toscana'] }, 1)
    expect(carrierRateCardSchema.safeParse(twice).success).toBe(false)
  })

  it('una regione scritta male è respinta subito, non diventa una zona irraggiungibile', () => {
    expect(carrierRateCardSchema.safeParse(withZone({ regions: ['Tosacna'] })).success).toBe(false)
  })

  it('due zone con lo stesso identificativo sono respinte', () => {
    expect(carrierRateCardSchema.safeParse(withZone({ id: 'puglia' })).success).toBe(false)
  })
})

describe('canHaveCarriers', () => {
  it('solo le aziende hanno vettori', () => {
    expect(canHaveCarriers('business')).toBe(true)
    expect(canHaveCarriers('personal')).toBe(false)
  })
})
