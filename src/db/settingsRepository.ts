import { db } from './db'
import type { Settings } from '@/entities/company'
/**
 * **Restano tre campi**, e la brevità è il risultato del blocco 5: prezzi dei carburanti e tariffe
 * operative sono diventati righe per azienda — `DEFAULT_FUEL_PRICES` e `DEFAULT_COMPANY_SETTINGS`
 * in `pricingMigration.ts`. Qui sta solo ciò che non cambia cambiando azienda.
 */
export const DEFAULT_SETTINGS: Settings = {
  id: 'global',
  currency: 'EUR',
  theme: 'dark',
}

/**
 * La riga delle impostazioni com'era prima del blocco 2 bis, quando la chiave del servizio di
 * routing viveva ancora qui dentro — e quindi dentro il file di backup.
 *
 * Il tipo esiste solo per poter leggere quel campo senza fingere che sia ancora nel modello:
 * `Settings` non lo dichiara più, e va bene così.
 */
interface LegacySettingsRow extends Settings {
  orsApiKey?: string
}

export const settingsRepo = {
  /**
   * Prende la vecchia chiave e la toglie dalla riga, una volta sola.
   *
   * Senza questo passaggio la promessa «la chiave non è nel backup» sarebbe falsa proprio per chi
   * la chiave ce l'ha già: `exportAll()` legge le righe così come sono scritte, e un campo
   * dimenticato nell'archivio continuerebbe a viaggiare nel file. Chi non l'ha mai inserita non
   * paga niente — la lettura costa una riga.
   */
  async takeLegacyOrsApiKey(): Promise<string | undefined> {
    // La transazione non è cerimonia: questa manutenzione gira mentre l'interfaccia è già viva, e
    // legge-poi-riscrive l'intera riga. Senza, un cambio di tema arrivato nel frattempo verrebbe
    // sovrascritto da chi salva per ultimo, in silenzio. Dexie accoda le transazioni `rw` sulla
    // stessa tabella, quindi una `update` concorrente aspetta invece di perdersi.
    return db.transaction('rw', db.settings, async () => {
      const stored = (await db.settings.get('global')) as LegacySettingsRow | undefined
      if (!stored || typeof stored.orsApiKey !== 'string') return undefined
      const { orsApiKey, ...rest } = stored
      await db.settings.put(rest)
      return orsApiKey
    })
  },
  async get(): Promise<Settings> {
    const stored = await db.settings.get('global')
    return { ...DEFAULT_SETTINGS, ...stored, id: 'global' }
  },
  async update(patch: Partial<Settings>): Promise<Settings> {
    // Anche qui si legge e si riscrive la riga intera: due modifiche partite insieme — il tema da
    // un lato, un prezzo del carburante dall'altro — senza transazione ne perderebbero una.
    return db.transaction('rw', db.settings, async () => {
      const current = await settingsRepo.get()
      const next = { ...current, ...patch, id: 'global' as const }
      await db.settings.put(next)
      return next
    })
  },
}
