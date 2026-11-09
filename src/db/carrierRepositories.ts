import { db } from './db'
import { isoDay } from '@/lib/day'
import { newId, nowIso } from '@/lib/id'
import { canHaveCarriers, type Carrier, type CarrierRateCard } from '@/entities/carrier'
import type { ID } from '@/entities/types'

/**
 * Il repository del vettore e dei suoi listini — Step 19.
 *
 * File proprio per H3, come le altre uscite di `repositories.ts`, e il percorso di import resta
 * quello: `@/db/repositories`.
 */

export const carrierRepo = {
  listByCompany: (companyId: ID) => db.carriers.where('companyId').equals(companyId).toArray(),
  get: (id: ID) => db.carriers.get(id),

  /**
   * **Un vettore nasce solo sotto un'azienda che esiste ed è un'azienda**: un garage personale non
   * ha merci da spedire (decisione 5). La regola si legge da `canHaveCarriers`, non si riscrive.
   *
   * Il limite va conosciuto: questa è l'unica porta che la applica. Un file di backup che portasse
   * vettori sotto un garage entrerebbe lo stesso, perché `importAll` riversa le tabelle intere; non
   * è un caso che l'applicazione produca da sola.
   */
  async create(data: Omit<Carrier, 'id' | 'archivedAt' | 'createdAt' | 'updatedAt'>) {
    return db.transaction('rw', [db.companies, db.carriers], async () => {
      const company = await db.companies.get(data.companyId)
      if (!company) throw new Error("L'azienda a cui aggiungere il vettore non esiste più.")
      if (!canHaveCarriers(company.kind)) {
        throw new Error('Un garage personale non ha vettori: la voce vale solo per le aziende.')
      }
      const now = nowIso()
      const carrier: Carrier = {
        ...data,
        id: newId('car'),
        archivedAt: null,
        createdAt: now,
        updatedAt: now,
      }
      await db.carriers.add(carrier)
      return carrier
    })
  },

  update: (id: ID, patch: Partial<Omit<Carrier, 'id' | 'companyId'>>) =>
    db.carriers.update(id, { ...patch, updatedAt: nowIso() }),
  archive: (id: ID) => db.carriers.update(id, { archivedAt: nowIso(), updatedAt: nowIso() }),
  unarchive: (id: ID) => db.carriers.update(id, { archivedAt: null, updatedAt: nowIso() }),

  /**
   * Cancella il vettore **con i suoi listini**, in una transazione sola.
   *
   * Non c'è un `dependents`, ed è voluto: i listini sono **figli** del vettore, non citazioni. Le
   * schermate usano `dependents().total > 0` per offrire «archivia» al posto di «cancella», e
   * contarci i listini renderebbe incancellabile ogni vettore che ne abbia uno. Oggi nessuno cita
   * un vettore; il giorno in cui un confronto si registra (quarta casella fuori sequenza dello Step
   * 19), quella è la citazione da contare.
   */
  async remove(id: ID) {
    await db.transaction('rw', [db.carriers, db.carrierRateCards], async () => {
      await db.carrierRateCards.where('carrierId').equals(id).delete()
      await db.carriers.delete(id)
    })
  },

  /** I listini del vettore, non ordinati: la scelta di quello in vigore è di `rateCardAt`. */
  listRateCards: (carrierId: ID) =>
    db.carrierRateCards.where('carrierId').equals(carrierId).toArray(),

  /**
   * Scrive un listino che vale **da un certo giorno in poi** — riga che si aggiunge, decisione 3.
   *
   * Come `fuelPriceRepo.setPrice`, **riscrivere lo stesso giorno sostituisce quella voce**: è una
   * correzione di battitura, non un'offerta nuova. Le date diverse si accumulano. La transazione
   * c'è perché legge-poi-scrive.
   */
  async saveRateCard(card: Omit<CarrierRateCard, 'id' | 'createdAt'>): Promise<CarrierRateCard> {
    const day = isoDay(card.validFrom)
    return db.transaction('rw', [db.carriers, db.carrierRateCards], async () => {
      if (!(await db.carriers.get(card.carrierId))) {
        throw new Error('Il vettore a cui aggiungere il listino non esiste più.')
      }
      const existing = await db.carrierRateCards.where('carrierId').equals(card.carrierId).toArray()
      const sameDay = existing.find((row) => isoDay(row.validFrom) === day)
      const saved: CarrierRateCard = {
        ...card,
        id: sameDay?.id ?? newId('crc'),
        validFrom: day,
        // Si aggiorna anche sulla correzione: è il criterio con cui `rateCardAt` scioglie la parità.
        createdAt: nowIso(),
      }
      await db.carrierRateCards.put(saved)
      return saved
    })
  },

  removeRateCard: (id: ID) => db.carrierRateCards.delete(id),
}
