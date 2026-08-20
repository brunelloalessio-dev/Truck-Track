import { describe, expect, it } from 'vitest'
import { compareVehicles } from './vehicleComparison'
import { PERSONAL_COST_ITEMS } from './costs'
import { sampleCompanySettings, sampleVehicle } from '@/entities/schemas.fixtures'
import type { FuelPrice } from '@/entities/pricing'
import type { Vehicle } from '@/entities/types'

/**
 * Il comparatore: funzione pura, quindi qui non c'è niente da montare.
 *
 * I valori attesi sono calcolati a mano nei commenti. Con il gasolio a 2 €/l e la corrente a
 * 0,25 €/kWh, su 100 km e senza pedaggi né usura, i conti restano leggibili a occhio.
 */

const RATES = { ...sampleCompanySettings(), avoidTolls: true, tollPerKm: 0 }

const PRICES: FuelPrice[] = [
  {
    id: 'fp_d',
    companyId: 'co_demo1',
    fuelType: 'diesel',
    price: 2,
    validFrom: '2020-01-01',
    createdAt: '2020-01-01T00:00:00.000Z',
  },
  {
    id: 'fp_e',
    companyId: 'co_demo1',
    fuelType: 'electric',
    price: 0.25,
    validFrom: '2020-01-01',
    createdAt: '2020-01-01T00:00:00.000Z',
  },
]

function vehicle(name: string, overrides: Partial<Vehicle> = {}): Vehicle {
  return {
    ...sampleVehicle(),
    id: `veh_${name}`,
    name,
    powertrain: 'combustion',
    fuelType: 'diesel',
    consumptionKmPerL: 10,
    costPerKmExtra: 0,
    fixedCostPerTrip: 0,
    driverCostPerHour: 0,
    ...overrides,
  }
}

/** 100 km in un'ora, viaggio personale: niente fisso e niente autista. */
function input(vehicles: Vehicle[], people?: number) {
  return {
    vehicles,
    rates: RATES,
    fuelPrices: PRICES,
    activeItems: PERSONAL_COST_ITEMS,
    date: '2026-06-15',
    distanceM: 100_000,
    durationS: 3600,
    people,
  }
}

describe('compareVehicles', () => {
  it('un elenco vuoto non è un errore: è un elenco vuoto', () => {
    expect(compareVehicles(input([]))).toEqual([])
  })

  it('ordina dal più conveniente e dice **di quanto**, in euro', () => {
    // Bevona: 100 km / 5 km/l = 20 l × 2 € = 40 €. Parca: 100 / 20 = 5 l × 2 € = 10 €.
    const rows = compareVehicles(
      input([
        vehicle('Bevona', { consumptionKmPerL: 5 }),
        vehicle('Parca', { consumptionKmPerL: 20 }),
      ]),
    )

    expect(rows.map((r) => r.vehicle.name)).toEqual(['Parca', 'Bevona'])
    expect(rows[0].cost.total).toBeCloseTo(10, 10)
    expect(rows[0].extraCost).toBe(0)
    expect(rows[0].cheapest).toBe(true)
    expect(rows[1].extraCost).toBeCloseTo(30, 10)
    expect(rows[1].cheapest).toBe(false)
  })

  it('confronta motorizzazioni diverse in **euro**, non in litri', () => {
    /*
     * È la casella per cui il comparatore esiste: un elettrico non consuma litri, quindi in litri
     * non è confrontabile con niente. Il termico fa 5 l × 2 € = 10 €; l'elettrico 20 kWh/100 km =
     * 20 kWh × 0,25 € = 5 €. In euro l'elettrico vince, e in litri la domanda non si può porre.
     */
    const rows = compareVehicles(
      input([
        vehicle('Diesel', { consumptionKmPerL: 20 }),
        vehicle('Elettrica', { powertrain: 'electric', consumptionKwhPer100Km: 20 }),
      ]),
    )

    expect(rows[0].vehicle.name).toBe('Elettrica')
    expect(rows[0].cost.total).toBeCloseTo(5, 10)
    expect(rows[0].cost.fuelLiters).toBe(0)
    expect(rows[0].cost.energyKwh).toBeCloseTo(20, 10)
    expect(rows[1].cost.energyKwh).toBe(0)
    expect(rows[1].extraCost).toBeCloseTo(5, 10)
  })

  it('il plug-in **sotto** la propria autonomia elettrica costa come un elettrico', () => {
    // 100 km con 150 km di autonomia: tutto elettrico, 20 kWh × 0,25 € = 5 €, zero litri.
    const rows = compareVehicles(
      input([
        vehicle('Plugin', {
          powertrain: 'plugin_hybrid',
          electricRangeKm: 150,
          consumptionKwhPer100Km: 20,
          consumptionKmPerL: 10,
        }),
      ]),
    )
    expect(rows[0].cost.fuelLiters).toBe(0)
    expect(rows[0].cost.total).toBeCloseTo(5, 10)
    // Nessuna CO₂ allo scarico finché non si accende il termico.
    expect(rows[0].cost.co2Kg).toBe(0)
  })

  it('lo stesso plug-in **sopra** l’autonomia perde il primo posto: è il caso limite', () => {
    /*
     * Il caso in cui il comparatore serve di più, e l'unico che richiede il modello a due tratti.
     * Con 40 km di autonomia su 100: 40 km elettrici = 8 kWh × 0,25 € = 2 €, più 60 km termici
     * a 10 km/l = 6 l × 2 € = 12 €. Totale 14 €, contro i 10 € della diesel parca.
     */
    const rows = compareVehicles(
      input([
        vehicle('Plugin', {
          powertrain: 'plugin_hybrid',
          electricRangeKm: 40,
          consumptionKwhPer100Km: 20,
          consumptionKmPerL: 10,
        }),
        vehicle('Diesel', { consumptionKmPerL: 20 }),
      ]),
    )

    expect(rows[0].vehicle.name).toBe('Diesel')
    expect(rows[1].cost.total).toBeCloseTo(14, 10)
    expect(rows[1].extraCost).toBeCloseTo(4, 10)
  })

  it('due mezzi identici sono pari, e nessuno dei due è «il vincitore»', () => {
    const rows = compareVehicles(input([vehicle('Uno'), vehicle('Due')]))
    expect(rows.every((r) => r.cheapest)).toBe(true)
    expect(rows.every((r) => r.extraCost === 0)).toBe(true)
  })

  it('il costo a persona si calcola solo se le persone sono dichiarate', () => {
    // 100 km / 10 km/l = 10 l × 2 € = 20 €, in tre: 6,666… a testa.
    const [alone] = compareVehicles(input([vehicle('Auto')]))
    expect(alone.costPerPerson).toBeNull()

    const [shared] = compareVehicles(input([vehicle('Auto')], 3))
    expect(shared.costPerPerson).toBeCloseTo(20 / 3, 10)
  })

  it('il €/km è su **questo** itinerario, e su distanza zero non si inventa', () => {
    const [row] = compareVehicles(input([vehicle('Auto')]))
    expect(row.costPerKm).toBeCloseTo(0.2, 10)

    const [still] = compareVehicles({ ...input([vehicle('Auto')]), distanceM: 0, durationS: 0 })
    expect(still.costPerKm).toBeNull()
  })

  it('paga le voci che le voci attive dichiarano, e non altre', () => {
    // Con il fisso e l'autista **spenti** dal titolare personale, un mezzo che li ha configurati
    // non li paga: è ciò che impedisce al comparatore di dire che conviene sempre il più veloce.
    const costly = vehicle('Auto', { fixedCostPerTrip: 50, driverCostPerHour: 100 })
    const [row] = compareVehicles(input([costly]))
    expect(row.cost.fixedCost).toBe(0)
    expect(row.cost.driverCost).toBe(0)
    expect(row.cost.total).toBeCloseTo(20, 10)
  })

  it('usa il consumo **misurato** quando c’è, e può ribaltare la classifica', () => {
    /*
     * Sulla carta la «Parca» dichiara 20 km/l e la «Onesta» 12; misurati, la prima ne fa 8. In
     * euro: Parca 100/8 = 12,5 l × 2 € = 25 €, Onesta 100/12 = 8,33 l × 2 € = 16,67 €. Il
     * confronto sui dati dichiarati direbbe il contrario, ed è il motivo per cui il campo esiste.
     */
    const rows = compareVehicles(
      input([
        vehicle('Parca', { consumptionKmPerL: 20, actualConsumptionKmPerL: 8 }),
        vehicle('Onesta', { consumptionKmPerL: 12 }),
      ]),
    )
    expect(rows[0].vehicle.name).toBe('Onesta')
    expect(rows[0].cost.total).toBeCloseTo((100 / 12) * 2, 10)
    expect(rows[1].cost.total).toBeCloseTo(25, 10)
  })
})
