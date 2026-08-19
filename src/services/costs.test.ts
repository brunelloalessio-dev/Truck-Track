import { describe, expect, it } from 'vitest'
import { computeCost, emptyCost, sumCosts } from './costs'
import { sampleCompanySettings, sampleVehicle } from '@/entities/schemas.fixtures'
import type { CompanySettings, FuelPrice } from '@/entities/pricing'
import type { Vehicle } from '@/entities/types'

/**
 * Il calcolo dei costi, che fino al blocco 5 non aveva **un solo test** pur decidendo ogni numero
 * mostrato dall'applicazione. È il posto in cui costano meno e valgono di più: la funzione è pura,
 * quindi qui non c'è niente da montare e niente da simulare.
 *
 * I valori attesi sono calcolati a mano nei commenti, e non ripresi dal codice: un test che
 * ricalcola con la stessa formula della funzione verifica soltanto che la funzione sia sé stessa.
 */

/** Prezzi senza storia: una voce per carburante, valida da sempre nel periodo dei casi. */
function prices(overrides: Partial<Record<string, number>> = {}): FuelPrice[] {
  const base: Record<string, number> = {
    diesel: 1.75,
    petrol: 1.82,
    lpg: 0.72,
    cng: 1.35,
    electric: 0.28,
    ...overrides,
  }
  return Object.entries(base).map(([fuelType, price], index) => ({
    id: `fp_${index}`,
    companyId: 'co_demo1',
    fuelType: fuelType as FuelPrice['fuelType'],
    price,
    validFrom: '2026-01-01',
    createdAt: '2026-01-01T06:00:00.000Z',
  }))
}

const RATES: CompanySettings = { ...sampleCompanySettings(), tollPerKm: 0.08 }

/** Un mezzo senza costi accessori: isola la voce che il caso vuole misurare. */
function bareVehicle(overrides: Partial<Vehicle> = {}): Vehicle {
  return {
    ...sampleVehicle(),
    costPerKmExtra: 0,
    fixedCostPerTrip: 0,
    driverCostPerHour: 0,
    ...overrides,
  }
}

function cost(
  vehicle: Vehicle,
  distanceM: number,
  extra: Partial<Parameters<typeof computeCost>[0]> = {},
) {
  return computeCost({
    vehicle,
    rates: RATES,
    fuelPrices: prices(),
    date: '2026-06-15',
    distanceM,
    durationS: 0,
    ...extra,
  })
}

describe('computeCost — la definizione di completato dello Step 08', () => {
  it('300 km con un camion da 3,5 km/l e gasolio a 1,75 €/l costano circa 150 € di carburante', () => {
    // 300 / 3,5 = 85,714 litri · 1,75 = 150,00 €. È il numero scritto nel piano di lavoro, e
    // questo test è ciò che lo rende una promessa invece di un'aspirazione.
    const truck = bareVehicle({ consumptionKmPerL: 3.5 })
    const result = cost(truck, 300_000)

    expect(result.fuelLiters).toBeCloseTo(85.714, 3)
    expect(result.fuelCost).toBeCloseTo(150, 2)
    expect(result.energyKwh).toBe(0)
  })

  it('somma le cinque voci nel totale, e non una di più', () => {
    // 100 km · 0,09 €/km = 9 € di usura; 20 € fissi; 2 ore a 22 €/h = 44 €; 100 · 0,08 = 8 € di
    // pedaggio; carburante 100 / 10,2 · 1,75 = 17,157 €. Totale 98,157 €.
    const result = computeCost({
      vehicle: sampleVehicle(),
      rates: RATES,
      fuelPrices: prices(),
      date: '2026-06-15',
      distanceM: 100_000,
      durationS: 7200,
    })

    expect(result.kmCost).toBeCloseTo(9, 6)
    expect(result.fixedCost).toBe(20)
    expect(result.driverCost).toBeCloseTo(44, 6)
    expect(result.tollCost).toBeCloseTo(8, 6)
    expect(result.fuelCost).toBeCloseTo(17.157, 3)
    expect(result.total).toBeCloseTo(98.157, 3)
    expect(result.total).toBeCloseTo(
      result.fuelCost + result.kmCost + result.fixedCost + result.driverCost + result.tollCost,
      9,
    )
  })

  it('conta i tempi di servizio come ore pagate, oltre alla guida', () => {
    // 1 ora di guida più 90 minuti di servizio = 2,5 ore a 22 €/h = 55 €.
    const result = computeCost({
      vehicle: bareVehicle({ driverCostPerHour: 22 }),
      rates: RATES,
      fuelPrices: prices(),
      date: '2026-06-15',
      distanceM: 0,
      durationS: 3600,
      serviceMinutes: 90,
    })
    expect(result.driverCost).toBeCloseTo(55, 6)
  })

  it("ripiega sulla tariffa dell'azienda quando il mezzo non ha un costo autista proprio", () => {
    const result = computeCost({
      vehicle: bareVehicle({ driverCostPerHour: 0 }),
      rates: { ...RATES, defaultDriverCostPerHour: 30 },
      fuelPrices: prices(),
      date: '2026-06-15',
      distanceM: 0,
      durationS: 3600,
    })
    expect(result.driverCost).toBeCloseTo(30, 6)
  })

  it('azzera i pedaggi quando l’azienda dichiara di evitarli', () => {
    const result = cost(bareVehicle(), 100_000, { rates: { ...RATES, avoidTolls: true } })
    expect(result.tollCost).toBe(0)
  })
})

describe('computeCost — il prezzo è quello della data del viaggio', () => {
  const history: FuelPrice[] = [
    {
      id: 'fp_gen',
      companyId: 'co_demo1',
      fuelType: 'diesel',
      price: 1.5,
      validFrom: '2026-01-01',
      createdAt: '2026-01-01T06:00:00.000Z',
    },
    {
      id: 'fp_giu',
      companyId: 'co_demo1',
      fuelType: 'diesel',
      price: 2,
      validFrom: '2026-06-01',
      createdAt: '2026-06-01T06:00:00.000Z',
    },
  ]

  const truck = bareVehicle({ consumptionKmPerL: 10 })

  it('un viaggio di marzo si paga al prezzo di marzo, non a quello di oggi', () => {
    // 100 km / 10 = 10 litri · 1,50 = 15 €. È il difetto che questo blocco esiste per togliere:
    // prima dello storico questo stesso viaggio sarebbe costato 20 €, cioè il prezzo di giugno.
    const marzo = computeCost({
      vehicle: truck,
      rates: RATES,
      fuelPrices: history,
      date: '2026-03-12',
      distanceM: 100_000,
      durationS: 0,
    })
    expect(marzo.fuelCost).toBeCloseTo(15, 6)
  })

  it('lo stesso viaggio fatto a luglio costa il prezzo di giugno', () => {
    const luglio = computeCost({
      vehicle: truck,
      rates: RATES,
      fuelPrices: history,
      date: '2026-07-04',
      distanceM: 100_000,
      durationS: 0,
    })
    expect(luglio.fuelCost).toBeCloseTo(20, 6)
  })

  it('un rincaro alla pompa non riscrive il costo di un viaggio già chiuso', () => {
    // Lo stesso viaggio di marzo, ricalcolato dopo che è comparso il prezzo di giugno: è la
    // proprietà che rende affidabile un consuntivo, e senza di essa i grafici mensili non
    // significano niente.
    const soloGennaio = computeCost({
      vehicle: truck,
      rates: RATES,
      fuelPrices: [history[0]],
      date: '2026-03-12',
      distanceM: 100_000,
      durationS: 0,
    })
    const conRincaro = computeCost({
      vehicle: truck,
      rates: RATES,
      fuelPrices: history,
      date: '2026-03-12',
      distanceM: 100_000,
      durationS: 0,
    })
    expect(conRincaro.fuelCost).toBeCloseTo(soloGennaio.fuelCost, 9)
  })
})

describe('computeCost — le quattro motorizzazioni', () => {
  it('un ibrido semplice si calcola come un termico: una fonte sola', () => {
    const termico = cost(bareVehicle({ powertrain: 'combustion' }), 100_000)
    const ibrido = cost(bareVehicle({ powertrain: 'hybrid' }), 100_000)
    expect(ibrido.fuelCost).toBeCloseTo(termico.fuelCost, 9)
    expect(ibrido.energyKwh).toBe(0)
  })

  it('un elettrico paga kilowattora e non brucia niente', () => {
    // 100 km · 22 kWh/100 km = 22 kWh · 0,28 = 6,16 €. Nessun litro, nessuna CO₂ allo scarico.
    const ev = bareVehicle({
      powertrain: 'electric',
      fuelType: 'electric',
      consumptionKwhPer100Km: 22,
    })
    const result = cost(ev, 100_000)

    expect(result.energyKwh).toBeCloseTo(22, 6)
    expect(result.fuelLiters).toBe(0)
    expect(result.fuelCost).toBeCloseTo(6.16, 6)
    expect(result.co2Kg).toBe(0)
  })

  function plugin(): Vehicle {
    return bareVehicle({
      powertrain: 'plugin_hybrid',
      fuelType: 'diesel',
      consumptionKmPerL: 10,
      consumptionKwhPer100Km: 20,
      electricRangeKm: 60,
    })
  }

  it('tratta interamente elettrica: sotto l’autonomia non si accende il termico', () => {
    // 40 km · 20 kWh/100 = 8 kWh · 0,28 = 2,24 €.
    const result = cost(plugin(), 40_000)
    expect(result.fuelLiters).toBe(0)
    expect(result.energyKwh).toBeCloseTo(8, 6)
    expect(result.fuelCost).toBeCloseTo(2.24, 6)
    expect(result.co2Kg).toBe(0)
  })

  it('tratta a cavallo del punto di passaggio: si paga in due valute', () => {
    // 200 km = 60 elettrici + 140 termici.
    // Elettrico: 60 · 20/100 = 12 kWh · 0,28 = 3,36 €.
    // Termico: 140 / 10 = 14 litri · 1,75 = 24,50 €. Totale 27,86 €.
    const result = cost(plugin(), 200_000)
    expect(result.energyKwh).toBeCloseTo(12, 6)
    expect(result.fuelLiters).toBeCloseTo(14, 6)
    expect(result.fuelCost).toBeCloseTo(27.86, 6)
  })

  it('la CO₂ del plug-in esce solo dai chilometri termici', () => {
    // 14 litri di gasolio · 2,64 kg/l = 36,96 kg. I 60 km elettrici non emettono allo scarico.
    const result = cost(plugin(), 200_000)
    expect(result.co2Kg).toBeCloseTo(36.96, 6)

    // La prova che la ripartizione è quella: lo stesso mezzo senza autonomia elettrica brucia
    // 20 litri e emette 52,8 kg.
    const tuttoTermico = cost({ ...plugin(), electricRangeKm: 0 }, 200_000)
    expect(tuttoTermico.fuelLiters).toBeCloseTo(20, 6)
    expect(tuttoTermico.co2Kg).toBeCloseTo(52.8, 6)
  })

  it('esattamente all’autonomia il termico non è ancora partito', () => {
    const result = cost(plugin(), 60_000)
    expect(result.fuelLiters).toBe(0)
    expect(result.energyKwh).toBeCloseTo(12, 6)
  })
})

describe('computeCost — i casi limite', () => {
  it('distanza nulla: nessun litro, nessun pedaggio, ma il costo fisso resta', () => {
    // Il costo fisso è **per viaggio**: un giro annullato dopo il carico è comunque costato.
    const result = cost(sampleVehicle(), 0)
    expect(result.fuelLiters).toBe(0)
    expect(result.tollCost).toBe(0)
    expect(result.fixedCost).toBe(20)
    expect(Number.isFinite(result.total)).toBe(true)
  })

  it('consumo a zero non manda il costo a infinito', () => {
    // `positiveNumber` lo impedisce all'ingresso, ma un archivio più vecchio o un file manomesso
    // possono contenerlo: un `Infinity` qui si propagherebbe in ogni totale dei report senza che
    // nulla lo segnali, e `euro()` mostrerebbe soltanto un trattino.
    const result = cost(bareVehicle({ consumptionKmPerL: 0 }), 100_000)
    expect(Number.isFinite(result.fuelCost)).toBe(true)
    expect(Number.isFinite(result.total)).toBe(true)
  })

  it('un elettrico senza consumo dichiarato consuma zero invece di inventare', () => {
    const ev = bareVehicle({ powertrain: 'electric', fuelType: 'electric' })
    const result = cost(ev, 100_000)
    expect(result.energyKwh).toBe(0)
    expect(result.fuelCost).toBe(0)
  })

  it('un carburante senza prezzo costa zero, e si vede', () => {
    // Il caso 3 di `priceAt`: non c'è niente da cui dedurre un prezzo. Lo zero è onesto e visibile
    // — la voce carburante sparisce dal rendiconto — mentre un valore di ripiego sarebbe
    // plausibile e sbagliato.
    const result = computeCost({
      vehicle: bareVehicle(),
      rates: RATES,
      fuelPrices: [],
      date: '2026-06-15',
      distanceM: 100_000,
      durationS: 0,
    })
    expect(result.fuelCost).toBe(0)
    expect(result.fuelLiters).toBeGreaterThan(0)
  })
})

describe('emptyCost e sumCosts', () => {
  it('il costo vuoto è zero su ogni campo, energia compresa', () => {
    // Non è pedanteria: `summarizeTrip` prende questo ramo quando il mezzo non c'è, e un campo
    // dimenticato qui diventerebbe un `NaN` propagato in tutti i totali dei report.
    for (const value of Object.values(emptyCost())) expect(value).toBe(0)
  })

  it('la somma di due costi somma anche i kilowattora', () => {
    const a = cost(bareVehicle({ consumptionKmPerL: 10 }), 100_000)
    const b = cost(
      bareVehicle({ powertrain: 'electric', fuelType: 'electric', consumptionKwhPer100Km: 20 }),
      100_000,
    )
    const total = sumCosts([a, b])

    expect(total.fuelLiters).toBeCloseTo(10, 6)
    expect(total.energyKwh).toBeCloseTo(20, 6)
    expect(total.total).toBeCloseTo(a.total + b.total, 9)
  })

  it('la somma di un elenco vuoto è il costo vuoto', () => {
    expect(sumCosts([])).toEqual(emptyCost())
  })
})
