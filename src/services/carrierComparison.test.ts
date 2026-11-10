import { describe, expect, it } from 'vitest'
import {
  compareCarrierWithOwn,
  OVER_DAY_LIMIT_MESSAGE,
  type CarrierComparisonInput,
} from './carrierComparison'
import { exceedsCapacity } from './assignmentConstraints'
import { computeCost } from './costs'
import { testRateCard } from '@/entities/carrier.fixtures'
import { sampleCompanySettings, sampleFuelPrice, sampleVehicle } from '@/entities/schemas.fixtures'

/**
 * Il caso del foglio: un viaggio verso Firenze, 737 kg, un furgone da 1.820 kg di portata.
 *
 * **Chilometri, ore, consumo e listino sono RICAVATI ALL'INDIETRO, e va detto.** Il foglio dà solo
 * tre numeri — vettore 224,08 € imponibile, mezzo proprio 266,65 €, con autista 403,83 € — e i suoi
 * ingressi non sono in repository (contengono prezzi e targhe di un'azienda vera). Qui si è
 * scelto un insieme di ingressi **inventato ma coerente** che li riproduce al centesimo:
 *
 * - il foglio calcola la durata a una velocità fissa di 85 km/h, quindi 487,5 km durano 5,735 h, più
 *   mezz'ora di sosta; a 22 €/h fanno 137,18 € di autista;
 * - 12,5 km/L e 1,75 €/L di gasolio fanno 68,25 €, più 0,12 €/km di usura (58,50 €);
 * - il pedaggio è **un importo inserito**, 139,90 €: nel foglio è il pedaggio reale della tratta;
 * - il listino ha 0,27 €/kg oltre i 500 kg (198,99 €), il 10 % di carburante (19,90 €) e 5,19 € di
 *   diritto fisso, senza assicurazione: 224,08 €.
 *
 * **Con un itinerario calcolato il caso NON tornerebbe**, ed è la differenza dichiarata dello Step
 * 19: il prodotto stima il pedaggio con una tariffa piatta al chilometro (487,5 km × 0,08 €/km fanno
 * 39,00 €, non 139,90 €) e prende la durata dall'itinerario invece che da 85 km/h. Il test
 * lo verifica sotto, invece di lasciarlo scritto soltanto qui.
 */

const KM = 487.5
const DURATION_S = (KM / 85) * 3600
const SERVICE_MINUTES = 30

function sheetRateCard() {
  const base = testRateCard()
  return testRateCard({
    fuelSurchargeRate: 0.1,
    ddtFee: 5.19,
    insurancePerKg: 0,
    zones: base.zones,
  })
}

function sheetInput(overrides: Partial<CarrierComparisonInput> = {}): CarrierComparisonInput {
  return {
    rateCards: [sheetRateCard()],
    region: 'Toscana',
    weightKg: 737,
    cashOnDelivery: false,
    date: '2026-03-10',
    vehicle: {
      ...sampleVehicle(),
      capacityKg: 1820,
      consumptionKmPerL: 12.5,
      costPerKmExtra: 0.12,
      fixedCostPerTrip: 0,
      driverCostPerHour: 22,
    },
    rates: { ...sampleCompanySettings(), tollPerKm: 0.08 },
    fuelPrices: [{ ...sampleFuelPrice(), price: 1.75 }],
    distanceM: KM * 1000,
    durationS: DURATION_S,
    serviceMinutes: SERVICE_MINUTES,
    tollEntered: 139.9,
    ...overrides,
  }
}

describe('il caso del foglio: Firenze, 737 kg, furgone da 1.820 kg', () => {
  const result = compareCarrierWithOwn(sheetInput())
  const [carrier, own, ownWithDriver] = result.lines

  it('torna al centesimo: 224,08 / 266,65 / 403,83', () => {
    expect(carrier.cost).toBe(224.08)
    expect(own.cost).toBe(266.65)
    expect(ownWithDriver.cost).toBe(403.83)
  })

  it('il vettore si mostra escluso e incluso IVA, e il confronto è sull’imponibile', () => {
    expect(result.carrierVat).toBe(49.3)
    expect(result.carrierGross).toBe(273.38)
    // Il lordo (273,38) sarebbe PIÙ caro del mezzo proprio (266,65): confrontarlo col netto darebbe
    // ragione al mezzo proprio in silenzio. Sull'imponibile vince il vettore.
    expect(result.winner).toBe('carrier')
    expect(carrier.cheapest).toBe(true)
  })

  it('dice quale conviene e di quanto, in euro e in percentuale', () => {
    expect(own.extraCost).toBe(42.57)
    expect(own.extraRatio).toBeCloseTo(42.57 / 224.08, 6)
    expect(ownWithDriver.extraCost).toBe(179.75)
    expect(carrier.extraCost).toBe(0)
  })

  it('costo al chilo sullo stesso imponibile', () => {
    expect(carrier.costPerKg).toBeCloseTo(224.08 / 737, 9)
    expect(own.costPerKg).toBeCloseTo(266.65 / 737, 9)
  })

  it('il pedaggio è quello inserito, e lo dice', () => {
    expect(result.tollSource).toBe('entered')
    expect(result.own?.tollCost).toBe(139.9)
  })

  it('con un itinerario calcolato NON tornerebbe: pedaggio a tariffa piatta, e il confronto cambia', () => {
    const estimated = compareCarrierWithOwn(sheetInput({ tollEntered: undefined }))
    expect(estimated.tollSource).toBe('estimated')
    expect(estimated.own?.tollCost).toBeCloseTo(KM * 0.08, 9) // 39,00 €, non 139,90 €
    expect(estimated.lines[1].cost).not.toBe(266.65)
    expect(estimated.lines[1].cost).toBeCloseTo(266.65 - 139.9 + 39, 2)
  })

  it('la formula del mezzo proprio è computeCost, non una copia', () => {
    const vehicle = sheetInput().vehicle!
    const direct = computeCost({
      vehicle,
      rates: sheetInput().rates,
      fuelPrices: [{ ...sampleFuelPrice(), price: 1.75 }],
      date: '2026-03-10',
      distanceM: KM * 1000,
      durationS: DURATION_S,
      serviceMinutes: SERVICE_MINUTES,
    })
    const estimated = compareCarrierWithOwn(sheetInput({ tollEntered: undefined }))
    expect(estimated.own?.total).toBeCloseTo(direct.total, 9)
    expect(estimated.own?.driverCost).toBeCloseTo(direct.driverCost, 9)
  })

  it('6,2 ore: sotto il limite di dieci, nessun avviso', () => {
    expect(result.workedHours).toBeCloseTo(6.235, 3)
    expect(result.overDayLimit).toBe(false)
    expect(result.maxDayHours).toBe(10)
  })
})

describe('portata', () => {
  it('un mezzo oltre portata ha il costo ma non entra nel più economico', () => {
    const small = sheetInput().vehicle!
    const result = compareCarrierWithOwn(sheetInput({ vehicle: { ...small, capacityKg: 700 } }))
    const [carrier, own, ownWithDriver] = result.lines
    expect(own.overCapacity).toBe(true)
    expect(ownWithDriver.overCapacity).toBe(true)
    expect(own.cost).toBe(266.65)
    expect(own.cheapest).toBe(false)
    expect(own.extraCost).toBeNull()
    expect(carrier.cheapest).toBe(true)
  })

  it('il vincolo è quello condiviso con la ripartizione: il peso pari alla portata ci sta', () => {
    expect(exceedsCapacity({ capacityKg: 737 }, 737)).toBe(false)
    expect(exceedsCapacity({ capacityKg: 737 }, 737.5)).toBe(true)
    const result = compareCarrierWithOwn(
      sheetInput({ vehicle: { ...sheetInput().vehicle!, capacityKg: 737 } }),
    )
    expect(result.lines[1].overCapacity).toBe(false)
  })
})

describe('quando manca qualcosa, lo dice invece di inventare', () => {
  it('senza regione: il vettore non ha un prezzo, e vince il mezzo proprio', () => {
    const result = compareCarrierWithOwn(sheetInput({ region: undefined }))
    expect(result.lines[0].unavailable).toBe('no_region')
    expect(result.lines[0].cost).toBeNull()
    expect(result.lines[1].cheapest).toBe(true)
    expect(result.winner).toBe('own')
  })

  it('senza listino alla data', () => {
    const result = compareCarrierWithOwn(sheetInput({ date: '2025-01-01' }))
    expect(result.lines[0].unavailable).toBe('no_rate_card')
  })

  it('zona senza tariffa: «tariffa mancante», non zero', () => {
    const result = compareCarrierWithOwn(sheetInput({ region: 'Lombardia', weightKg: 100 }))
    expect(result.lines[0].unavailable).toBe('missing_rate')
    expect(result.lines[0].cost).toBeNull()
  })

  it('senza mezzo: le due righe del mezzo proprio non hanno un conto', () => {
    const result = compareCarrierWithOwn(sheetInput({ vehicle: undefined }))
    expect(result.lines[1].unavailable).toBe('no_vehicle')
    expect(result.own).toBeNull()
    expect(result.winner).toBe('carrier')
  })

  it('una voce accessoria non nota rende il costo del vettore un minimo', () => {
    const result = compareCarrierWithOwn(
      sheetInput({ rateCards: [{ ...sheetRateCard(), ddtFee: null }] }),
    )
    expect(result.lines[0].partial).toBe(true)
    expect(result.lines[0].cost).toBe(218.89)
  })
})

describe('autista a zero: le due righe del mezzo proprio sono un candidato solo', () => {
  it('vince il mezzo proprio, non una parità', () => {
    const base = sheetInput()
    const result = compareCarrierWithOwn({
      ...base,
      vehicle: { ...base.vehicle!, driverCostPerHour: 0 },
      rates: { ...base.rates, defaultDriverCostPerHour: 0 },
      rateCards: [{ ...sheetRateCard(), ddtFee: 500 }],
    })
    expect(result.lines[1].cost).toBe(result.lines[2].cost)
    expect(result.winner).toBe('own')
  })
})

describe('limite ore della giornata', () => {
  it('oltre il limite avvisa: pernottamento o secondo autista, costi non inclusi', () => {
    const result = compareCarrierWithOwn(sheetInput({ durationS: 11 * 3600 }))
    expect(result.overDayLimit).toBe(true)
    expect(OVER_DAY_LIMIT_MESSAGE).toMatch(/pernottamento o secondo autista/)
  })

  it('il limite è quello dell’azienda, e vale 10 solo se non dichiarato', () => {
    const rates = { ...sampleCompanySettings(), maxDayHours: 12 }
    const result = compareCarrierWithOwn(sheetInput({ rates, durationS: 11 * 3600 }))
    expect(result.maxDayHours).toBe(12)
    expect(result.overDayLimit).toBe(false)
  })
})
