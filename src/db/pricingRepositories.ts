import { db } from './db'
import { DEFAULT_COMPANY_SETTINGS, DEFAULT_FUEL_PRICES, FUEL_TYPES } from './pricingMigration'
import { isoDay } from '@/lib/day'
import { newId, nowIso } from '@/lib/id'
import type { CompanySettings, FuelPrice } from '@/entities/pricing'
import type { FuelType, ID, IsoDate } from '@/entities/types'
import type { CompanyKind } from '@/entities/company'

/**
 * I repository di ciò che un'azienda paga: lo storico dei prezzi e le tariffe operative.
 *
 * Stanno in un file proprio come già fanno la manutenzione e le impostazioni globali, e il percorso
 * di import resta uno solo — `@/db/repositories` — perché due strade per la stessa cosa diventano
 * due stili nel giro di un blocco.
 */

export const companySettingsRepo = {
  /**
   * Le tariffe dell'azienda, **fuse con i predefiniti**, esattamente come fa `settingsRepo.get`.
   *
   * Una riga che manca non è un errore da segnalare: un backup di un archivio più vecchio, o
   * un'azienda nata da un percorso che non passa da `companyRepo.create`, non devono lasciare
   * l'applicazione senza tariffe — un costo dell'autista a zero sarebbe un consuntivo sbagliato che
   * nessuno nota.
   */
  async get(companyId: ID): Promise<CompanySettings> {
    const stored = await db.companySettings.get(companyId)
    return { ...DEFAULT_COMPANY_SETTINGS, ...stored, companyId }
  },

  /**
   * Legge e riscrive la riga intera dentro una transazione, come `settingsRepo.update`: due
   * modifiche partite insieme — il costo dell'autista da un lato, i pedaggi dall'altro — senza
   * transazione ne perderebbero una.
   */
  async update(companyId: ID, patch: Partial<Omit<CompanySettings, 'companyId'>>) {
    return db.transaction('rw', db.companySettings, async () => {
      const current = await companySettingsRepo.get(companyId)
      const next: CompanySettings = { ...current, ...patch, companyId }
      await db.companySettings.put(next)
      return next
    })
  },
}

export const fuelPriceRepo = {
  listByCompany: (companyId: ID) => db.fuelPrices.where('companyId').equals(companyId).toArray(),

  /**
   * Scrive un prezzo che vale **da un certo giorno in poi**.
   *
   * **Riscrivere il prezzo di un giorno già scritto sostituisce quella voce**, invece di
   * accodarne una seconda con la stessa data. Chi corregge un numero appena inserito sta
   * correggendo un errore di battitura, non registrando un rincaro avvenuto lo stesso giorno: due
   * righe identiche nella data lascerebbero allo storico una scaletta di ripensamenti che nessuno
   * vuole rileggere. Le date diverse invece si accumulano, ed è tutto il punto di questa tabella.
   *
   * La transazione non è cerimonia: legge-poi-scrive, e senza di essa due salvataggi partiti
   * insieme sullo stesso carburante lascerebbero due righe per lo stesso giorno.
   */
  async setPrice(
    companyId: ID,
    fuelType: FuelType,
    price: number,
    validFrom: IsoDate,
  ): Promise<FuelPrice> {
    const day = isoDay(validFrom)
    return db.transaction('rw', db.fuelPrices, async () => {
      const existing = await db.fuelPrices
        .where('[companyId+fuelType]')
        .equals([companyId, fuelType])
        .toArray()
      const sameDay = existing.find((row) => isoDay(row.validFrom) === day)
      const saved: FuelPrice = {
        id: sameDay?.id ?? newId('fp'),
        companyId,
        fuelType,
        price,
        validFrom: day,
        // Il momento della scrittura si aggiorna anche su una correzione: è il criterio con cui
        // `priceAt` scioglie la parità fra due voci dello stesso giorno.
        createdAt: nowIso(),
      }
      await db.fuelPrices.put(saved)
      return saved
    })
  },

  remove: (id: ID) => db.fuelPrices.delete(id),
}

/**
 * I prezzi e le tariffe con cui un'azienda **nasce**.
 *
 * Senza, un'azienda nuova non avrebbe nessun prezzo e ogni suo viaggio costerebbe zero di
 * carburante — il caso 3 di `priceAt`, che è onesto ma che l'applicazione non deve produrre da
 * sola. Lo chiama `companyRepo.create`, e lo chiama anche il seme dei dati dimostrativi, che scrive
 * le aziende in blocco senza passare dal repository.
 *
 * Il giorno di validità è **oggi**: è il giorno da cui quei prezzi valgono davvero, e i viaggi che
 * si registrassero con una data precedente ricadono sul ripiego di `priceAt`, che è la stessa
 * risposta che riceve l'intero storico dopo la migrazione.
 *
 * **Un garage personale nasce con il costo dell'autista a zero**, e non è la stessa cosa che
 * dichiararlo inattivo. Chi rende **corretto il calcolo** è `activeCostItems` in
 * `src/services/costs.ts`, che spegne la voce a prescindere da che cosa ci sia scritto — anche su
 * un garage arrivato da un backup più vecchio, dove quel numero può valere 22. Questo zero rende
 * invece **onesto il dato scritto**: la schermata dei costi operativi non mostra affatto quel campo
 * a un garage, e un 22 nascosto lì sotto sarebbe un numero che nessuno può né vedere né correggere.
 * I pedaggi restano: un'autostrada la paga anche chi va in vacanza.
 */
export function initialPricing(
  companyId: ID,
  now: IsoDate,
  kind: CompanyKind = 'business',
): { fuelPrices: FuelPrice[]; companySettings: CompanySettings } {
  return {
    fuelPrices: FUEL_TYPES.map((fuelType) => ({
      id: newId('fp'),
      companyId,
      fuelType,
      price: DEFAULT_FUEL_PRICES[fuelType],
      validFrom: isoDay(now),
      createdAt: now,
    })),
    companySettings: {
      ...DEFAULT_COMPANY_SETTINGS,
      ...(kind === 'personal' ? { defaultDriverCostPerHour: 0 } : {}),
      companyId,
    },
  }
}
