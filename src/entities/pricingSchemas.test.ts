import { describe, expect, it } from 'vitest'
import { companySettingsSchema, fuelPriceSchema } from './pricingSchemas'
import { sampleCompanySettings, sampleFuelPrice } from './schemas.fixtures'

/**
 * Le due entità del blocco 5. Qui vivono anche i due casi che stavano in `schemas.test.ts` sul
 * listino carburanti: i prezzi hanno cambiato casa, e le regole che li riguardano si collaudano
 * dove vivono.
 */

describe('fuelPriceSchema', () => {
  it('accetta una voce di prezzo completa', () => {
    expect(fuelPriceSchema.safeParse(sampleFuelPrice()).success).toBe(true)
  })

  it('accetta lo zero: un carburante può essere gratuito per chi se lo produce', () => {
    // È il caso della corrente autoprodotta, e non è teorico in un piazzale con i pannelli. Zero è
    // un prezzo; a essere impossibile è il negativo.
    expect(fuelPriceSchema.safeParse({ ...sampleFuelPrice(), price: 0 }).success).toBe(true)
  })

  it('respinge un prezzo negativo', () => {
    expect(fuelPriceSchema.safeParse({ ...sampleFuelPrice(), price: -1 }).success).toBe(false)
  })

  it('respinge un carburante che non è dei cinque', () => {
    expect(fuelPriceSchema.safeParse({ ...sampleFuelPrice(), fuelType: 'idrogeno' }).success).toBe(
      false,
    )
    // «Ibrido» è una motorizzazione e non un carburante: non ha un prezzo, e non entra qui.
    expect(fuelPriceSchema.safeParse({ ...sampleFuelPrice(), fuelType: 'hybrid' }).success).toBe(
      false,
    )
  })

  it('respinge una data di validità che non è una data', () => {
    for (const validFrom of ['2026-02-30', '01/04/2026', '']) {
      expect(fuelPriceSchema.safeParse({ ...sampleFuelPrice(), validFrom }).success).toBe(false)
    }
  })

  it("respinge una voce senza l'azienda a cui appartiene", () => {
    // Una riga senza azienda è un prezzo di nessuno: nella tabella nuova l'appartenenza è il punto.
    const { companyId, ...orfana } = sampleFuelPrice()
    expect(fuelPriceSchema.safeParse(orfana).success).toBe(false)
    expect(fuelPriceSchema.safeParse({ ...sampleFuelPrice(), companyId: '' }).success).toBe(false)
  })
})

describe('companySettingsSchema', () => {
  it('accetta le tariffe predefinite', () => {
    expect(companySettingsSchema.safeParse(sampleCompanySettings()).success).toBe(true)
  })

  it('respinge una tariffa negativa', () => {
    for (const patch of [{ tollPerKm: -0.01 }, { defaultDriverCostPerHour: -5 }]) {
      expect(
        companySettingsSchema.safeParse({ ...sampleCompanySettings(), ...patch }).success,
      ).toBe(false)
    }
  })

  it('respinge una riga senza azienda: la chiave primaria è quella', () => {
    const { companyId, ...orfana } = sampleCompanySettings()
    expect(companySettingsSchema.safeParse(orfana).success).toBe(false)
  })

  it('respinge un interruttore che non è un booleano', () => {
    expect(
      companySettingsSchema.safeParse({ ...sampleCompanySettings(), avoidTolls: 'sì' }).success,
    ).toBe(false)
  })
})
