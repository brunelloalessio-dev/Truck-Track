import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import { carrierRepo, companyRepo } from './repositories'
import { resetDatabase } from './seed'
import { testRateCard } from '@/entities/carrier.fixtures'
import type { CarrierRateCard } from '@/entities/carrier'

/** Il repository del vettore su Dexie vero, sopra `fake-indexeddb`. Il listino è di prova. */

function rateCardInput(
  carrierId: string,
  overrides: Partial<CarrierRateCard> = {},
): Omit<CarrierRateCard, 'id' | 'createdAt'> {
  const { id: _id, createdAt: _c, ...rest } = testRateCard({ carrierId, ...overrides })
  return rest
}

async function businessWithCarrier() {
  const company = await companyRepo.create({ name: 'Ditta di prova', kind: 'business' })
  const carrier = await carrierRepo.create({ companyId: company.id, name: 'Vettore di prova' })
  return { company, carrier }
}

beforeEach(async () => {
  await resetDatabase()
})

describe('carrierRepo.create', () => {
  it('un vettore nasce attivo sotto la sua azienda', async () => {
    const { company, carrier } = await businessWithCarrier()
    expect(carrier).toMatchObject({ companyId: company.id, archivedAt: null })
    expect(await carrierRepo.listByCompany(company.id)).toHaveLength(1)
  })

  it('un garage personale non ha vettori', async () => {
    const garage = await companyRepo.create({ name: 'Auto di casa', kind: 'personal' })
    await expect(carrierRepo.create({ companyId: garage.id, name: 'X' })).rejects.toThrow(
      'garage personale',
    )
    expect(await db.carriers.count()).toBe(0)
  })

  it("un'azienda che non esiste è respinta come un garage", async () => {
    await expect(carrierRepo.create({ companyId: 'co_fantasma', name: 'X' })).rejects.toThrow(
      'non esiste più',
    )
  })

  it('si archivia e si ripristina', async () => {
    const { carrier } = await businessWithCarrier()
    await carrierRepo.archive(carrier.id)
    expect((await carrierRepo.get(carrier.id))?.archivedAt).not.toBeNull()
    await carrierRepo.unarchive(carrier.id)
    expect((await carrierRepo.get(carrier.id))?.archivedAt).toBeNull()
  })
})

describe('carrierRepo.saveRateCard', () => {
  it('un listino con una data nuova si aggiunge, non sovrascrive', async () => {
    const { carrier } = await businessWithCarrier()
    await carrierRepo.saveRateCard(rateCardInput(carrier.id, { validFrom: '2026-01-01' }))
    await carrierRepo.saveRateCard(rateCardInput(carrier.id, { validFrom: '2026-06-01' }))
    expect(await carrierRepo.listRateCards(carrier.id)).toHaveLength(2)
  })

  it('lo stesso giorno sostituisce: è una correzione, non un’offerta nuova', async () => {
    const { carrier } = await businessWithCarrier()
    const first = await carrierRepo.saveRateCard(rateCardInput(carrier.id, { ddtFee: 2 }))
    const fixed = await carrierRepo.saveRateCard(
      rateCardInput(carrier.id, { validFrom: '2026-01-01T10:00:00Z', ddtFee: 3 }),
    )
    expect(fixed.id).toBe(first.id)
    expect(fixed.validFrom).toBe('2026-01-01')
    const cards = await carrierRepo.listRateCards(carrier.id)
    expect(cards).toHaveLength(1)
    expect(cards[0]?.ddtFee).toBe(3)
  })

  it('un listino senza vettore è respinto', async () => {
    await expect(carrierRepo.saveRateCard(rateCardInput('car_fantasma'))).rejects.toThrow(
      'non esiste più',
    )
  })
})

describe('le cancellazioni portano via i listini', () => {
  it('cancellare il vettore cancella i suoi listini, e solo quelli', async () => {
    const { company, carrier } = await businessWithCarrier()
    const other = await carrierRepo.create({ companyId: company.id, name: 'Altro vettore' })
    await carrierRepo.saveRateCard(rateCardInput(carrier.id))
    await carrierRepo.saveRateCard(rateCardInput(other.id))

    await carrierRepo.remove(carrier.id)

    expect(await carrierRepo.get(carrier.id)).toBeUndefined()
    expect(await db.carrierRateCards.toArray()).toEqual([
      expect.objectContaining({ carrierId: other.id }),
    ])
  })

  it("cancellare l'azienda cancella vettori e listini", async () => {
    const { company, carrier } = await businessWithCarrier()
    await carrierRepo.saveRateCard(rateCardInput(carrier.id))
    const kept = await businessWithCarrier()
    await carrierRepo.saveRateCard(rateCardInput(kept.carrier.id))

    await companyRepo.remove(company.id)

    expect(await db.carriers.toArray()).toEqual([expect.objectContaining({ id: kept.carrier.id })])
    expect(await db.carrierRateCards.toArray()).toEqual([
      expect.objectContaining({ carrierId: kept.carrier.id }),
    ])
  })

  it('«Azzera» svuota anche vettori e listini', async () => {
    // Prima del blocco 10 bis `resetDatabase` elencava le tabelle a mano: queste due ne sarebbero
    // rimaste fuori, con i prezzi di un'azienda vera dentro al backup successivo.
    const { carrier } = await businessWithCarrier()
    await carrierRepo.saveRateCard(rateCardInput(carrier.id))
    await resetDatabase()
    expect(await db.carriers.count()).toBe(0)
    expect(await db.carrierRateCards.count()).toBe(0)
  })
})
