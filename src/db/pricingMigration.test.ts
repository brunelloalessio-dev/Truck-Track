import { describe, expect, it } from 'vitest'
import {
  DEFAULT_COMPANY_SETTINGS,
  DEFAULT_FUEL_PRICES,
  FUEL_TYPES,
  migratedVehiclePowertrain,
  pricingFromSettingsRow,
  settingsRowWithoutPricing,
} from './pricingMigration'
import { priceAt } from '@/services/fuelPrices'

/**
 * Le funzioni pure su cui poggiano **due** percorsi che non si conoscono: l'`upgrade()` di Dexie e
 * il passo `3→4` della catena del backup. Si collaudano qui, una volta sola, ed è ciò che impedisce
 * alla riga che esce dall'archivio e a quella che esce dal file di divergere.
 *
 * Il caso che conta più di tutti è l'ultimo blocco: **dopo la migrazione i costi già consuntivati
 * non cambiano di un centesimo.** Tutto ciò che questo blocco tocca è un numero che qualcuno ha
 * già visto.
 */

const NOW = '2026-08-19T10:00:00.000Z'

/** Identificativi prevedibili: un test non deve dipendere da `Math.random()`. */
function counter(): (prefix: string) => string {
  let seq = 0
  return (prefix) => `${prefix}_${++seq}`
}

const COMPANIES = [
  { id: 'co_1', name: 'Prima' },
  { id: 'co_2', name: 'Seconda' },
]

const LEGACY_SETTINGS = {
  id: 'global',
  fuelPrices: { diesel: 1.72, petrol: 1.81, lpg: 0.79, cng: 1.35, electric: 0.28 },
  currency: 'EUR',
  avoidTolls: true,
  tollPerKm: 0.09,
  defaultDriverCostPerHour: 26,
  theme: 'dark',
  activeCompanyId: 'co_1',
}

describe('pricingFromSettingsRow', () => {
  it('dà a ogni azienda una copia dei prezzi che erano di tutte', () => {
    const plan = pricingFromSettingsRow(LEGACY_SETTINGS, COMPANIES, counter(), NOW)

    expect(plan.fuelPrices).toHaveLength(COMPANIES.length * FUEL_TYPES.length)
    for (const company of COMPANIES) {
      const mine = plan.fuelPrices.filter((row) => row.companyId === company.id)
      expect(mine.map((row) => row.fuelType).sort()).toEqual([...FUEL_TYPES].sort())
      expect(mine.find((row) => row.fuelType === 'diesel')?.price).toBe(1.72)
    }
  })

  it('dà a ogni azienda una copia delle tariffe operative', () => {
    const plan = pricingFromSettingsRow(LEGACY_SETTINGS, COMPANIES, counter(), NOW)

    expect(plan.companySettings).toEqual([
      { companyId: 'co_1', avoidTolls: true, tollPerKm: 0.09, defaultDriverCostPerHour: 26 },
      { companyId: 'co_2', avoidTolls: true, tollPerKm: 0.09, defaultDriverCostPerHour: 26 },
    ])
  })

  it('data i prezzi al giorno della migrazione, senza la parte oraria', () => {
    const plan = pricingFromSettingsRow(LEGACY_SETTINGS, COMPANIES, counter(), NOW)
    for (const row of plan.fuelPrices) expect(row.validFrom).toBe('2026-08-19')
  })

  it('ripiega sui predefiniti quando la riga non ha nulla da cui copiare', () => {
    // Un'azienda senza prezzo non calcola nessun costo di carburante, e un costo mancante è
    // peggio di un costo predefinito: sparisce dal rendiconto invece di essere discutibile.
    for (const rotta of [undefined, null, 'testo', {}, { fuelPrices: 'non un oggetto' }]) {
      const plan = pricingFromSettingsRow(rotta, [COMPANIES[0]], counter(), NOW)
      const diesel = plan.fuelPrices.find((row) => row.fuelType === 'diesel')
      expect(diesel?.price).toBe(DEFAULT_FUEL_PRICES.diesel)
      expect(plan.companySettings[0]).toEqual({
        companyId: 'co_1',
        ...DEFAULT_COMPANY_SETTINGS,
      })
    }
  })

  it('ignora un prezzo che non è un numero e le righe che non sono aziende', () => {
    const plan = pricingFromSettingsRow(
      { ...LEGACY_SETTINGS, fuelPrices: { ...LEGACY_SETTINGS.fuelPrices, diesel: 'caro' } },
      [COMPANIES[0], null, 'testo', { name: 'senza identificativo' }],
      counter(),
      NOW,
    )

    expect(plan.companySettings).toHaveLength(1)
    expect(plan.fuelPrices.find((row) => row.fuelType === 'diesel')?.price).toBe(
      DEFAULT_FUEL_PRICES.diesel,
    )
  })

  it('senza aziende non produce niente, e non è un errore', () => {
    const plan = pricingFromSettingsRow(LEGACY_SETTINGS, [], counter(), NOW)
    expect(plan).toEqual({ fuelPrices: [], companySettings: [] })
  })

  it('non tocca la riga ricevuta', () => {
    const original = structuredClone(LEGACY_SETTINGS)
    pricingFromSettingsRow(LEGACY_SETTINGS, COMPANIES, counter(), NOW)
    expect(LEGACY_SETTINGS).toEqual(original)
  })
})

describe('la migrazione non cambia i costi già consuntivati', () => {
  it('un viaggio di marzo, dopo la migrazione, si valorizza al prezzo che aveva prima', () => {
    // È la proprietà per cui la data di validità è **il giorno della migrazione** e non una
    // sentinella nel passato: ogni viaggio in archivio è anteriore, quindi cade sul ripiego di
    // `priceAt` — «il prezzo più vecchio conosciuto» — che è esattamente il valore con cui era
    // già valorizzato. Senza questa riga il blocco 5 riscriverebbe mesi di consuntivo chiuso.
    const plan = pricingFromSettingsRow(LEGACY_SETTINGS, [COMPANIES[0]], counter(), NOW)
    const primaDellaMigrazione = LEGACY_SETTINGS.fuelPrices.diesel

    for (const giorno of ['2025-12-31', '2026-01-15', '2026-03-12', '2026-08-18', '2026-08-19']) {
      expect(priceAt(plan.fuelPrices, 'diesel', giorno)).toBe(primaDellaMigrazione)
    }
  })

  it('vale per ogni carburante, non solo per il gasolio', () => {
    const plan = pricingFromSettingsRow(LEGACY_SETTINGS, [COMPANIES[0]], counter(), NOW)
    for (const fuel of FUEL_TYPES) {
      expect(priceAt(plan.fuelPrices, fuel, '2026-02-01')).toBe(LEGACY_SETTINGS.fuelPrices[fuel])
    }
  })

  it('e le due aziende restano separate da qui in poi', () => {
    // Il difetto che il blocco chiude: fino a ieri il secondo a salvare sovrascriveva il primo.
    const plan = pricingFromSettingsRow(LEGACY_SETTINGS, COMPANIES, counter(), NOW)
    const prima = plan.fuelPrices.filter((row) => row.companyId === 'co_1')
    const seconda = plan.fuelPrices.filter((row) => row.companyId === 'co_2')

    expect(prima.map((row) => row.id)).not.toEqual(seconda.map((row) => row.id))
    expect(priceAt(prima, 'diesel', '2026-02-01')).toBe(priceAt(seconda, 'diesel', '2026-02-01'))
  })
})

describe('settingsRowWithoutPricing', () => {
  it('toglie le quattro chiavi che sono diventate righe di altre tabelle', () => {
    expect(settingsRowWithoutPricing(LEGACY_SETTINGS)).toEqual({
      id: 'global',
      currency: 'EUR',
      theme: 'dark',
      activeCompanyId: 'co_1',
    })
  })

  it('lascia stare ciò che non è un oggetto', () => {
    expect(settingsRowWithoutPricing(null)).toBeNull()
    expect(settingsRowWithoutPricing('testo')).toBe('testo')
  })

  it('non modifica la riga ricevuta', () => {
    const original = structuredClone(LEGACY_SETTINGS)
    settingsRowWithoutPricing(LEGACY_SETTINGS)
    expect(LEGACY_SETTINGS).toEqual(original)
  })
})

describe('migratedVehiclePowertrain', () => {
  it('un mezzo a gasolio diventa termico e non cambia altro', () => {
    const row = { id: 'veh_1', fuelType: 'diesel', consumptionKmPerL: 10.2 }
    expect(migratedVehiclePowertrain(row)).toEqual({ ...row, powertrain: 'combustion' })
  })

  it('un mezzo elettrico porta il consumo nell’unità che il campo nuovo dichiara', () => {
    // Prima l'elettrico riusava `consumptionKmPerL` come «km per kWh», perché il prezzo era in
    // €/kWh: 5 km/kWh sono 20 kWh/100 km, e i kWh che ne escono sono gli stessi di prima.
    const migrated = migratedVehiclePowertrain({
      id: 'veh_2',
      fuelType: 'electric',
      consumptionKmPerL: 5,
    }) as Record<string, unknown>

    expect(migrated.powertrain).toBe('electric')
    expect(migrated.consumptionKwhPer100Km).toBe(20)
    // 100 km consumavano 100 / 5 = 20 kWh, e continuano a consumarne 20.
    expect((100 / 100) * (migrated.consumptionKwhPer100Km as number)).toBe(100 / 5)
  })

  it('un elettrico con consumo assurdo non produce un infinito', () => {
    const migrated = migratedVehiclePowertrain({
      id: 'veh_3',
      fuelType: 'electric',
      consumptionKmPerL: 0,
    }) as Record<string, unknown>

    expect(migrated.powertrain).toBe('electric')
    expect(migrated).not.toHaveProperty('consumptionKwhPer100Km')
  })

  it('non ritocca una riga che la motorizzazione ce l’ha già', () => {
    // La catena può ripassare sulla stessa riga — un file già innalzato, un archivio già migrato —
    // e riscriverla la seconda volta significherebbe ricalcolare il consumo di un elettrico su un
    // campo che non è più quello che era.
    const row = { id: 'veh_4', powertrain: 'plugin_hybrid', fuelType: 'diesel' }
    expect(migratedVehiclePowertrain(row)).toBe(row)
  })

  it('lascia stare ciò che non è una riga', () => {
    expect(migratedVehiclePowertrain(null)).toBeNull()
    expect(migratedVehiclePowertrain(['non', 'un', 'oggetto'])).toEqual(['non', 'un', 'oggetto'])
  })
})

describe('gli elenchi condivisi', () => {
  it('i predefiniti coprono tutti i carburanti dichiarati', () => {
    // Un carburante senza prezzo predefinito darebbe costo zero a un'azienda appena creata.
    for (const fuel of FUEL_TYPES) expect(DEFAULT_FUEL_PRICES[fuel]).toBeGreaterThan(0)
    expect(Object.keys(DEFAULT_FUEL_PRICES).sort()).toEqual([...FUEL_TYPES].sort())
  })
})
