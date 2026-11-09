import { db } from './db'
import { initialPricing } from './pricingRepositories'
import { newId, nowIso } from '@/lib/id'
import type { ID } from '@/entities/types'
import type { Company } from '@/entities/company'

/**
 * Il repository del **titolare dei mezzi**, azienda o garage personale che sia.
 *
 * Sta in un file proprio per H3, come le cinque uscite precedenti di `repositories.ts`, e il
 * percorso di import resta quello: chi ha bisogno di `companyRepo` continua a scriverlo da
 * `@/db/repositories`, perché due strade per la stessa cosa diventano due stili nel giro di un
 * blocco.
 */

export const companyRepo = {
  list: () => db.companies.orderBy('name').toArray(),
  get: (id: ID) => db.companies.get(id),
  /**
   * **Un'azienda nasce con i propri prezzi e le proprie tariffe**, e le tre scritture stanno in una
   * transazione sola.
   *
   * Senza, ogni viaggio della nuova azienda costerebbe zero di carburante fino a quando qualcuno
   * non se ne accorge — e il caso 3 di `priceAt` esiste per il file di backup di qualcun altro,
   * non per un'azienda che questa applicazione ha appena creato. Un'azienda scritta a metà, con i
   * prezzi ma senza tariffe, sarebbe peggio di nessuna azienda: per questo la transazione.
   */
  async create(data: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>): Promise<Company> {
    const now = nowIso()
    const company: Company = { ...data, id: newId('co'), createdAt: now, updatedAt: now }
    const pricing = initialPricing(company.id, now, company.kind)
    await db.transaction('rw', [db.companies, db.fuelPrices, db.companySettings], async () => {
      await db.companies.add(company)
      await db.fuelPrices.bulkAdd(pricing.fuelPrices)
      await db.companySettings.add(pricing.companySettings)
    })
    return company
  },
  update: (id: ID, patch: Partial<Company>) =>
    db.companies.update(id, { ...patch, updatedAt: nowIso() }),
  async remove(id: ID) {
    const trips = await db.trips.where('companyId').equals(id).toArray()
    const tripIds = trips.map((t) => t.id)
    await db.transaction(
      'rw',
      [
        db.companies,
        db.depots,
        db.vehicles,
        db.places,
        db.trips,
        db.stops,
        db.routes,
        db.drivers,
        db.maintenanceRecords,
        db.maintenanceSchedules,
        db.fuelPrices,
        db.companySettings,
        db.carriers,
        db.carrierRateCards,
      ],
      async () => {
        // I listini non portano `companyId`: si raggiungono dai vettori, che non cambiano azienda.
        const carrierIds = await db.carriers.where('companyId').equals(id).primaryKeys()
        await db.carrierRateCards.where('carrierId').anyOf(carrierIds).delete()
        await db.carriers.where('companyId').equals(id).delete()
        await db.stops.where('tripId').anyOf(tripIds).delete()
        await db.routes.where('tripId').anyOf(tripIds).delete()
        await db.trips.where('companyId').equals(id).delete()
        // Le tre tabelle nuove portano `companyId` proprio per poter essere raggiunte qui senza
        // risalire all'intestatario: una scadenza di un mezzo cancellato con la sua azienda non
        // ha nessuno che la citi, e resterebbe a comparire fra le incombenze di tutte le aziende.
        await db.maintenanceRecords.where('companyId').equals(id).delete()
        await db.maintenanceSchedules.where('companyId').equals(id).delete()
        await db.drivers.where('companyId').equals(id).delete()
        await db.vehicles.where('companyId').equals(id).delete()
        await db.places.where('companyId').equals(id).delete()
        await db.depots.where('companyId').equals(id).delete()
        // Prezzi e tariffe se ne vanno con l'azienda: nessun altro li cita, e restare sarebbe solo
        // un modo per far ricomparire vecchi numeri sotto un'azienda nuova con lo stesso nome.
        await db.fuelPrices.where('companyId').equals(id).delete()
        await db.companySettings.delete(id)
        await db.companies.delete(id)
      },
    )
  },
}
