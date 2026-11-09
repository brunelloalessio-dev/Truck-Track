import { describe, expect, it } from 'vitest'
import { bandFor, carrierCost, rateCardAt, type CarrierCostInput } from './carrierCost'
import { testRateCard } from '@/entities/carrier.fixtures'

/** Il listino è di prova: vedi `src/entities/carrier.fixtures.ts`, che dichiara quali numeri sono veri. */

function input(overrides: Partial<CarrierCostInput> = {}): CarrierCostInput {
  return {
    rateCards: [testRateCard()],
    date: '2026-06-15',
    region: 'Toscana',
    weightKg: 390,
    cashOnDelivery: false,
    ...overrides,
  }
}

function ok(overrides: Partial<CarrierCostInput> = {}) {
  const result = carrierCost(input(overrides))
  if (result.status !== 'ok') throw new Error(`atteso ok, ottenuto ${result.status}`)
  return result
}

describe('carrierCost: i valori confermati dalla fattura', () => {
  it('390 kg in Toscana a 0,29 €/kg fanno 113,10 € di trasporto', () => {
    const result = ok()
    expect(result.band).toBe('second')
    expect(result.breakdown.transport).toBe(113.1)
  })

  it('550 kg in Puglia fanno 159,50 € di trasporto', () => {
    const result = ok({ region: 'Puglia', weightKg: 550 })
    expect(result.band).toBe('over')
    expect(result.breakdown.transport).toBe(159.5)
  })

  it('il prezzo al chilo si applica a tutto il peso, non a scaglioni', () => {
    // A scaglioni, 390 kg costerebbero 60 € di forfait più 190 kg a 0,29: 115,10 €, non 113,10.
    expect(ok().breakdown.transport).not.toBe(115.1)
    // E sopra la seconda soglia lo stesso: 550 kg tutti a 0,29, nessun pezzo a 0,32.
    expect(ok({ region: 'Puglia', weightKg: 550 }).breakdown.transport).not.toBe(166.9)
  })

  it('le soglie sono comprese nella fascia che chiudono', () => {
    const card = testRateCard()
    expect(bandFor(card, 200)).toBe('flat')
    expect(bandFor(card, 200.5)).toBe('second')
    expect(bandFor(card, 500)).toBe('second')
    expect(bandFor(card, 501)).toBe('over')
  })
})

describe('carrierCost: la soglia non continua', () => {
  it('Toscana: 201 kg costano 58,29 € e 200 kg 60 €', () => {
    expect(ok({ weightKg: 201 }).breakdown.transport).toBe(58.29)
    expect(ok({ weightKg: 200 }).breakdown.transport).toBe(60)
  })

  it('Puglia: 201 kg costano 64,32 € e 200 kg 80 €', () => {
    expect(ok({ region: 'Puglia', weightKg: 201 }).breakdown.transport).toBe(64.32)
    expect(ok({ region: 'Puglia', weightKg: 200 }).breakdown.transport).toBe(80)
  })

  it("l'avviso lo restituisce la funzione, con la soglia e l'estremo inferiore sopra", () => {
    // 0,29 × 200 = 58,00: da 200 kg in su si paga almeno questo, cioè meno dei 60 del forfait.
    expect(ok({ weightKg: 200 }).warnings).toContainEqual({
      kind: 'cheaper_above_threshold',
      thresholdKg: 200,
      transportAtThreshold: 58,
    })
    expect(ok({ region: 'Puglia', weightKg: 200 }).warnings).toContainEqual({
      kind: 'cheaper_above_threshold',
      thresholdKg: 200,
      transportAtThreshold: 64,
    })
  })

  it('vale anche lontano dalla soglia: 150 kg pagano più di quanto ne pagherebbero 201', () => {
    expect(ok({ weightKg: 150 }).warnings.map((w) => w.kind)).toContain('cheaper_above_threshold')
  })

  it('e lo stesso fra 500 e 501', () => {
    const at500 = ok({ region: 'Puglia', weightKg: 500 })
    const at501 = ok({ region: 'Puglia', weightKg: 501 })
    expect(at500.breakdown.transport).toBe(160)
    expect(at501.breakdown.transport).toBe(145.29)
    expect(at500.warnings).toContainEqual({
      kind: 'cheaper_above_threshold',
      thresholdKg: 500,
      transportAtThreshold: 145,
    })
  })

  it('nessun avviso dove la soglia sale', () => {
    // 390 kg in seconda fascia: 0,27 × 500 = 135 € è più di 113,10, quindi niente da dire.
    expect(ok().warnings).toEqual([])
  })
})

describe('carrierCost: voce per voce', () => {
  it('adeguamento sul solo trasporto, poi DDT, assicurazione, imponibile e IVA', () => {
    expect(ok().breakdown).toEqual({
      transport: 113.1,
      fuelSurcharge: 11.31, // 10 % di 113,10, non dell'imponibile
      ddtFee: 2,
      insurance: 3.9, // 0,01 €/kg × 390 kg
      cashOnDelivery: 0,
      taxable: 130.31,
      vat: 28.67, // 22 % di 130,31 = 28,6682
      total: 158.98,
      complete: true,
    })
  })

  it('il contrassegno si paga solo se chiesto', () => {
    const result = ok({ cashOnDelivery: true })
    expect(result.breakdown.cashOnDelivery).toBe(5)
    expect(result.breakdown.taxable).toBe(135.31)
  })

  it('una voce accessoria non nota resta fuori, e lo dice', () => {
    const rateCards = [testRateCard({ ddtFee: null, cashOnDeliveryFee: null })]
    const result = ok({ rateCards, cashOnDelivery: true })
    expect(result.breakdown.ddtFee).toBeNull()
    expect(result.breakdown.cashOnDelivery).toBeNull()
    expect(result.breakdown.taxable).toBe(128.31)
    // Il totale è un minimo, e il conto stesso lo dice: non serve leggere gli avvisi per saperlo.
    expect(result.breakdown.complete).toBe(false)
    expect(result.warnings).toContainEqual({
      kind: 'unknown_accessories',
      items: ['ddtFee', 'cashOnDelivery'],
    })
  })

  it('il contrassegno non chiesto non è una voce ignota, anche se il listino non lo conosce', () => {
    const rateCards = [testRateCard({ cashOnDeliveryFee: null })]
    expect(ok({ rateCards }).warnings).toEqual([])
  })
})

describe('carrierCost: gli stati che non sono un numero', () => {
  it('una tariffa vuota è «tariffa mancante», non zero', () => {
    const result = carrierCost(input({ region: 'Lombardia', weightKg: 150 }))
    expect(result).toMatchObject({ status: 'missing_rate', band: 'flat', zone: { id: 'nord' } })
  })

  it('la stessa zona ha però le fasce che conosce', () => {
    expect(ok({ region: 'Piemonte', weightKg: 300 }).breakdown.transport).toBe(60)
  })

  it('un luogo senza regione non dà una tariffa inventata', () => {
    expect(carrierCost(input({ region: undefined })).status).toBe('no_region')
    expect(carrierCost(input({ region: '' })).status).toBe('no_region')
    // Una provincia non è una regione: Pelias la mette in `region`, e non deve passare.
    expect(carrierCost(input({ region: 'Firenze' })).status).toBe('no_region')
  })

  it('una regione che nessuna zona contiene', () => {
    expect(carrierCost(input({ region: 'Sicilia' }))).toMatchObject({
      status: 'no_zone',
      region: 'Sicilia',
    })
    // Scritta come la scrive Pelias, torna col nome canonico: la schermata non mostra «Sicily».
    expect(carrierCost(input({ region: 'Sicily' }))).toMatchObject({
      status: 'no_zone',
      region: 'Sicilia',
    })
  })

  it('riconosce la regione anche scritta come la scrive il geocoder', () => {
    expect(ok({ region: 'Tuscany' }).zone.id).toBe('toscana')
    expect(ok({ region: 'Apulia', weightKg: 550 }).breakdown.transport).toBe(159.5)
  })

  it('un peso nullo o assurdo non ha un prezzo', () => {
    for (const weightKg of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(carrierCost(input({ weightKg })).status).toBe('invalid_weight')
    }
  })
})

describe('rateCardAt: il listino alla data', () => {
  const january = testRateCard({ id: 'gen', validFrom: '2026-01-01' })
  const june = testRateCard({ id: 'giu', validFrom: '2026-06-01' })

  it('prende la voce più recente fra quelle che precedono la data', () => {
    expect(rateCardAt([june, january], '2026-05-31')?.id).toBe('gen')
    expect(rateCardAt([january, june], '2026-06-01')?.id).toBe('giu')
    expect(rateCardAt([january, june], '2026-06-01T15:30:00Z')?.id).toBe('giu')
  })

  it('prima del primo listino non ripiega: il prezzo non esiste', () => {
    expect(rateCardAt([january, june], '2025-12-31')).toBeUndefined()
    expect(carrierCost(input({ rateCards: [june], date: '2026-05-01' })).status).toBe(
      'no_rate_card',
    )
  })

  it('a parità di giorno vince la voce scritta per ultima', () => {
    const fixed = testRateCard({ id: 'b', createdAt: '2026-01-05T10:00:00.000Z' })
    const typo = testRateCard({ id: 'a', createdAt: '2026-01-05T09:00:00.000Z' })
    expect(rateCardAt([fixed, typo], '2026-02-01')?.id).toBe('b')
    expect(rateCardAt([typo, fixed], '2026-02-01')?.id).toBe('b')
  })

  it("un'offerta scaduta dà il prezzo e dice che è scaduta", () => {
    const rateCards = [testRateCard({ validUntil: '2026-03-31' })]
    expect(ok({ rateCards, date: '2026-04-01' }).warnings).toContainEqual({
      kind: 'rate_card_expired',
      validUntil: '2026-03-31',
    })
    expect(ok({ rateCards, date: '2026-03-31' }).warnings).toEqual([])
  })
})
