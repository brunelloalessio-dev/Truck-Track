import { describe, expect, it } from 'vitest'
import { activeCostItems, BUSINESS_COST_ITEMS, computeCost, PERSONAL_COST_ITEMS } from './costs'
import { sampleCompanySettings, sampleVehicle } from '@/entities/schemas.fixtures'
import type { FuelPrice } from '@/entities/pricing'

/**
 * Le due novità del blocco 9 nel calcolo dei costi: le **voci attive** e il **consumo misurato**.
 *
 * Stanno in un file proprio e non dentro `costs.test.ts` perché quello è a 342 righe su 350 di H3,
 * e perché sono un argomento loro: là si verifica quanto costa un viaggio, qui **quali voci quel
 * viaggio paga** e **da quale numero escono i litri**.
 *
 * I valori attesi sono calcolati a mano, come nel file gemello: un test che ricalcola con la stessa
 * formula della funzione verifica soltanto che la funzione sia sé stessa.
 */

const RATES = { ...sampleCompanySettings(), avoidTolls: true, defaultDriverCostPerHour: 30 }

/** Un prezzo solo, il gasolio a 2 €/l, per rendere i conti a mano leggibili. */
const PRICES: FuelPrice[] = [
  {
    id: 'fp_d',
    companyId: 'co_demo1',
    fuelType: 'diesel',
    price: 2,
    validFrom: '2020-01-01',
    createdAt: '2020-01-01T00:00:00.000Z',
  },
]

/** 100 km in un'ora, 10 km/l dichiarati, 20 € di fisso, 40 €/h di autista. */
function input(overrides: Partial<Parameters<typeof computeCost>[0]> = {}) {
  return {
    vehicle: {
      ...sampleVehicle(),
      powertrain: 'combustion' as const,
      fuelType: 'diesel' as const,
      consumptionKmPerL: 10,
      costPerKmExtra: 0,
      fixedCostPerTrip: 20,
      driverCostPerHour: 40,
    },
    rates: RATES,
    fuelPrices: PRICES,
    date: '2026-06-15',
    distanceM: 100_000,
    durationS: 3600,
    ...overrides,
  }
}

describe('activeCostItems', () => {
  it("un'azienda paga tutte le voci", () => {
    expect(activeCostItems('business')).toEqual(BUSINESS_COST_ITEMS)
    expect(BUSINESS_COST_ITEMS).toEqual({ fixedCost: true, driverCost: true })
  })

  it('un garage personale non paga né il fisso né chi guida', () => {
    expect(activeCostItems('personal')).toEqual(PERSONAL_COST_ITEMS)
    expect(PERSONAL_COST_ITEMS).toEqual({ fixedCost: false, driverCost: false })
  })
})

describe('computeCost con le voci attive', () => {
  it('senza il parametro paga tutto: è il comportamento di prima del blocco 9', () => {
    // 100 km / 10 km/l = 10 l × 2 € = 20 € di carburante, + 20 € di fisso, + 1 h × 40 € = 40 €.
    const cost = computeCost(input())
    expect(cost.fuelCost).toBeCloseTo(20, 10)
    expect(cost.fixedCost).toBe(20)
    expect(cost.driverCost).toBeCloseTo(40, 10)
    expect(cost.total).toBeCloseTo(80, 10)
  })

  it('sul personale restano carburante, usura e pedaggi — e il totale cala di 60 €', () => {
    const cost = computeCost(input({ activeItems: PERSONAL_COST_ITEMS }))
    expect(cost.fixedCost).toBe(0)
    expect(cost.driverCost).toBe(0)
    // Il carburante non si tocca: è la voce che chiunque si muova paga.
    expect(cost.fuelCost).toBeCloseTo(20, 10)
    expect(cost.total).toBeCloseTo(20, 10)
  })

  it('spegne il costo autista anche quando il mezzo ha zero, che è la trappola del `||`', () => {
    // `hourlyRate = vehicle.driverCostPerHour || rates.defaultDriverCostPerHour`: con lo zero sul
    // mezzo, l'operatore ripiega sui 30 €/h dell'azienda. È il motivo per cui azzerare il campo
    // **non** basta e serve il parametro — misurato qui invece che dedotto.
    const zeroed = input({
      vehicle: { ...input().vehicle, driverCostPerHour: 0 },
    })
    expect(computeCost(zeroed).driverCost).toBeCloseTo(30, 10)
    expect(computeCost({ ...zeroed, activeItems: PERSONAL_COST_ITEMS }).driverCost).toBe(0)
  })

  it('i pedaggi restano una scelta delle tariffe, non delle voci attive', () => {
    // Un'autostrada la paga anche chi va in vacanza: a spegnerli resta `avoidTolls`.
    const withTolls = { ...RATES, avoidTolls: false, tollPerKm: 0.1 }
    const cost = computeCost(input({ rates: withTolls, activeItems: PERSONAL_COST_ITEMS }))
    expect(cost.tollCost).toBeCloseTo(10, 10)
  })
})

describe('computeCost con il consumo misurato', () => {
  it('preferisce il consumo reale a quello dichiarato', () => {
    // Dichiarati 10 km/l, misurati 8: 100 km / 8 = 12,5 l × 2 € = 25 €, contro i 20 € di prima.
    const cost = computeCost(input({ vehicle: { ...input().vehicle, actualConsumptionKmPerL: 8 } }))
    expect(cost.fuelLiters).toBeCloseTo(12.5, 10)
    expect(cost.fuelCost).toBeCloseTo(25, 10)
  })

  it('senza il misurato vale il dichiarato, e non cambia un centesimo rispetto a ieri', () => {
    expect(computeCost(input()).fuelLiters).toBeCloseTo(10, 10)
  })

  it('rompe la tautologia del confronto dichiarato/effettivo', () => {
    /*
     * È il punto per cui questi campi esistono. `consumptionAnomaly` divide i km per i litri che
     * `computeCost` ha calcolato: finché quei litri uscivano dal **dichiarato**, il «reale»
     * ricostruito era il dichiarato stesso e lo scarto era zero su ogni mezzo termico. Con il
     * misurato in mezzo, i km per litro ricostruiti sono quelli **veri**.
     */
    const declaredOnly = computeCost(input())
    const measured = computeCost(
      input({ vehicle: { ...input().vehicle, actualConsumptionKmPerL: 8 } }),
    )

    expect(100 / declaredOnly.fuelLiters).toBeCloseTo(10, 10) // = il dichiarato: tautologia
    expect(100 / measured.fuelLiters).toBeCloseTo(8, 10) // = il misurato: informazione vera
  })

  it('vale anche sui kilowattora di un elettrico', () => {
    const electric = {
      ...input().vehicle,
      powertrain: 'electric' as const,
      consumptionKwhPer100Km: 20,
      actualConsumptionKwhPer100Km: 25,
    }
    // 100 km al consumo **misurato**: 25 kWh, non 20.
    expect(computeCost(input({ vehicle: electric })).energyKwh).toBeCloseTo(25, 10)
  })

  it('uno zero misurato non manda i litri a infinito', () => {
    // Lo schema lo vieta in scrittura, ma una riga arrivata da un file può portarlo: il ripiego a
    // 1 km/l è lo stesso che il dichiarato ha da sempre — un numero alto e visibile, non un `NaN`.
    const cost = computeCost(input({ vehicle: { ...input().vehicle, actualConsumptionKmPerL: 0 } }))
    expect(Number.isFinite(cost.fuelLiters)).toBe(true)
    expect(cost.fuelLiters).toBeCloseTo(100, 10)
  })
})
