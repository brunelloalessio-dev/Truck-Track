import type { FuelType, ID, IsoDate } from './types'

/**
 * Ciò che l'azienda paga: il prezzo dell'energia nel tempo, e i costi operativi che valevano per
 * tutte insieme.
 *
 * **Stanno fuori da `Settings`, ed è il difetto che il blocco 5 chiude.** `Settings` è una riga
 * sola, `id: 'global'`, condivisa da ogni azienda dell'archivio: finché il prezzo del gasolio
 * viveva lì dentro, due aziende che comprano dallo stesso distributore a due prezzi diversi ne
 * avevano uno solo, e la seconda a salvare sovrascriveva la prima. Non era un dettaglio prima e
 * diventa un errore adesso, perché da oggi quel prezzo ha una data e vale all'indietro su mesi di
 * consuntivo.
 *
 * Vivono in un file proprio per la stessa ragione di `maintenance.ts`: `types.ts` è vicino alle
 * 350 righe di H3, e la divisione cade dove il dominio si divide già — qui c'è tutto e solo ciò
 * che ha un **prezzo** e un'**azienda**.
 */

/**
 * Il prezzo di un vettore energetico, **da una certa data in poi**.
 *
 * Non è un campo che si aggiorna: è una riga che si aggiunge. Correggere il numero di ieri
 * riscriverebbe il costo di ogni viaggio già chiuso — che è esattamente ciò che questo modello
 * esiste per impedire.
 *
 * `price` è in **€ per litro**, e in **€ per kWh** quando `fuelType` è `'electric'`. È l'unità in
 * cui il prezzo si legge alla pompa e in bolletta, e la conversione in euro avviene tutta dentro
 * `computeCost`: qui non c'è nessuna grandezza da convertire, quindi S1 non è in gioco.
 *
 * `validFrom` è un **giorno** (`YYYY-MM-DD`) e non un istante: un prezzo entra in vigore la
 * mattina, non alle 14:32. Il confronto con la data di un viaggio è quindi fra due giorni, ed è
 * il motivo per cui `priceAt` di `src/services/fuelPrices.ts` taglia gli istanti ISO a dieci
 * caratteri prima di confrontarli.
 */
export interface FuelPrice {
  id: ID
  companyId: ID
  fuelType: FuelType
  price: number
  validFrom: IsoDate
  createdAt: IsoDate
}

/**
 * I costi operativi **di un'azienda**, non di tutte.
 *
 * Sono le tre voci che stavano in `Settings` e che descrivono come lavora una flotta: quanto costa
 * un'ora di guida, quanto si stima di pedaggio al chilometro, e se l'itinerario deve evitare le
 * strade a pedaggio. Nessuna delle tre è una preferenza dell'applicazione — il tema lo è, la
 * lingua lo sarebbe — quindi nessuna delle tre appartiene alla riga globale.
 *
 * **La chiave primaria è `companyId`**, non un `id` proprio: la riga *è* l'azienda vista dal lato
 * dei costi, e un secondo identificativo permetterebbe di scriverne due per la stessa azienda
 * senza che nulla lo impedisca.
 *
 * Una riga mancante non è un errore: `companySettingsRepo.get` fonde con i predefiniti, come fa
 * già `settingsRepo.get`. Serve perché un backup di un archivio più vecchio, o un'azienda creata
 * da un percorso che non passa dal repository, non devono lasciare l'applicazione senza tariffe.
 */
export interface CompanySettings {
  companyId: ID
  avoidTolls: boolean
  tollPerKm: number
  defaultDriverCostPerHour: number
  /**
   * Quante ore dura al massimo la giornata di un autista, **opzionale**. Oltre, il confronto con il
   * vettore avvisa che servono pernottamento o secondo autista (Step 19).
   *
   * **Assente vuol dire `DEFAULT_MAX_DAY_HOURS`, e non si scrive mai sulle righe già esistenti**:
   * è il criterio di D39 — un campo opzionale non vuole né migrazione né rialzo di
   * `BACKUP_SCHEMA_VERSION`, e un backup di prima resta apribile com'è. Si legge solo con
   * `maxDayHoursOf`, l'unico posto che conosce il predefinito.
   */
  maxDayHours?: number
}

/** Le ore massime di una giornata di guida e consegne quando l'azienda non ne ha dichiarate. */
export const DEFAULT_MAX_DAY_HOURS = 10
export const MIN_MAX_DAY_HOURS = 1
export const MAX_MAX_DAY_HOURS = 24

/** Il limite ore della giornata di un titolare: l'unico punto che applica il predefinito. */
export function maxDayHoursOf(rates: Pick<CompanySettings, 'maxDayHours'>): number {
  return rates.maxDayHours ?? DEFAULT_MAX_DAY_HOURS
}

/**
 * Il conto di un viaggio, voce per voce. **Le voci di costo sono cinque e la loro somma è
 * `total`**: chi ne aggiunge una la somma anche lì, o il totale smette di essere il totale.
 */
export interface CostBreakdown {
  distanceM: number
  durationS: number
  /**
   * I litri bruciati dal motore termico. **Solo litri**: fino al blocco 5 questo campo conteneva i
   * kWh di un mezzo elettrico, perché un mezzo aveva una fonte di energia sola e il numero non
   * poteva essere ambiguo. Con il plug-in le fonti sono due nello stesso viaggio, e un campo che
   * cambia unità a seconda del mezzo diventerebbe un litro sommato a un kilowattora.
   */
  fuelLiters: number
  /** I kWh presi dalla rete. Zero su un mezzo che non si ricarica dalla presa. */
  energyKwh: number
  /**
   * Il costo dell'energia di trazione: gasolio, benzina, GPL, metano **e** corrente, sommati.
   *
   * Resta una voce sola perché è una voce sola nel rendiconto — «quanto è costato muoversi» — e
   * perché spezzarla in due obbligherebbe ogni lettore dei report a ricordarsi di sommarle. Quanta
   * parte venga da dove lo dicono `fuelLiters` ed `energyKwh`, che sono le quantità fisiche.
   */
  fuelCost: number
  kmCost: number
  fixedCost: number
  driverCost: number
  tollCost: number
  total: number
  co2Kg: number
}

/**
 * Quali voci di costo un titolare paga davvero.
 *
 * **Le voci del rendiconto sono cinque, e due sole possono essere spente**: il costo fisso di
 * missione e il costo orario di chi guida. Carburante, usura al chilometro e pedaggi li paga
 * chiunque si muova — un'autostrada la paga anche chi va in vacanza.
 *
 * Il tipo sta qui, fra le entità, e le costanti che lo popolano stanno in `src/services/costs.ts`
 * insieme alla funzione che le deduce dalla specie: **il verso della dipendenza va dai servizi alle
 * entità e mai al contrario**, e un tipo dichiarato di là avrebbe costretto questo file a importare
 * da un servizio per descrivere un proprio campo.
 */
export interface ActiveCostItems {
  fixedCost: boolean
  driverCost: boolean
}

/**
 * Le tariffe, i prezzi e le voci attive con cui si valorizza: viaggiano insieme perché insieme
 * dicono **che cosa paga questo titolare**, e perché passarli come tre argomenti in fila lungo
 * quattro funzioni li avrebbe fatti scambiare di posto prima o poi.
 *
 * **Sta qui e non in `analytics.ts`, dove è nato**, per due motivi che vanno insieme: è un concetto
 * di prezzo e non di analisi — accanto a `CostBreakdown`, che è l'altro tipo calcolato e mai
 * persistito di questo file — e `analytics.ts` è a ridosso delle 350 righe di H3, dove il campo
 * nuovo del blocco 9 non ci sarebbe entrato con la sua documentazione.
 */
export interface PricingContext {
  rates: CompanySettings
  fuelPrices: readonly FuelPrice[]
  /**
   * Le voci che questo titolare paga, dedotte dalla sua specie con `activeCostItems`. Viaggiano
   * qui e non come argomento a parte perché **cambiano con il titolare esattamente come le
   * tariffe**: sono la stessa risposta alla stessa domanda.
   */
  activeItems: ActiveCostItems
}
