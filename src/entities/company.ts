import type { ID, IsoDate } from './types'

/**
 * Di che specie è il titolare dei mezzi.
 *
 * **Non sono due entità diverse, ed è il punto di [D23](../../docs/work-plan/00-decisioni-tecniche.md).**
 * Il proprietario polimorfo è stato valutato e cancellato: un garage personale possiede mezzi,
 * manutenzioni, scadenze, viaggi e costi con **esattamente la stessa struttura** di un'azienda, e
 * dove una forma sola descrive due casi le specie non descrivono niente. Resta un contrassegno, che
 * dice come si parla a chi guarda — non come si è fatti dentro.
 *
 * **Che cosa cambia davvero, ed è poco ma va saputo:**
 *
 * - `business` — paga costo fisso di missione e costo orario di chi guida, tiene una rubrica di
 *   autisti, e le sue schermate parlano la lingua di un'organizzazione;
 * - `personal` — non paga nessuna delle due voci (nessuno paga sé stesso per guidare, e non esiste
 *   una missione da aprire), non ha autisti, e le sue schermate parlano all'utente singolo.
 *
 * **Il contrassegno non separa i conti: lo fa già `companyId`.** Ogni lettura del progetto scende da
 * `useActiveCompanyId`, quindi cambiando titolare cambiano flotta, viaggi, costi e report senza che
 * nessun filtro nuovo esista. La regola «il garage non entra nelle somme aziendali» è quindi una
 * conseguenza dello scoping che c'era già, **con una sola eccezione dichiarata**: il riquadro delle
 * incombenze, che legge le scadenze di tutte le aziende apposta.
 */
export type CompanyKind = 'business' | 'personal'

/**
 * Il titolare dei mezzi: un'azienda, oppure il garage di casa.
 *
 * **`kind` è obbligatorio e non facoltativo**, e la scelta ha un costo — una `version(4)` di Dexie e
 * un passo di innalzamento del file di backup — che vale la pena spendere una volta sola. Un campo
 * facoltativo avrebbe messo il valore predefinito **dentro ogni lettore**, e il primo lettore che se
 * ne fosse dimenticato avrebbe visto un garage come un'azienda: cioè esattamente il difetto che il
 * contrassegno esiste per impedire. Obbligatorio, invece, i **tre** punti in cui una `Company` nasce
 * — il form, il seme dimostrativo, l'importazione di un backup — sono costretti dal compilatore a
 * dichiarare la specie, e non per disciplina di chi rivede il codice.
 */
export interface Company {
  id: ID
  name: string
  /** Azienda o garage personale. Vedi `CompanyKind`: non si cambia dopo la nascita. */
  kind: CompanyKind
  vat?: string
  address?: string
  phone?: string
  email?: string
  logo?: string // data URL dell'immagine
  createdAt: IsoDate
  updatedAt: IsoDate
}

/**
 * Le impostazioni **dell'applicazione**: una riga sola, valida per tutti i titolari.
 *
 * **Ciò che descrive come lavora un'azienda è uscito di qui** — [D33](../../docs/work-plan/00-decisioni-tecniche.md).
 * I prezzi dei carburanti sono diventati la tabella `fuelPrices`, e le tre tariffe operative la
 * tabella `companySettings`. Il criterio che decide che cosa resta è semplice e va applicato prima
 * di aggiungere un campo qui: **se cambiando titolare la risposta cambia, non appartiene a questa
 * riga.** Il tema e il titolare attivo sono di chi guarda lo schermo; il prezzo del gasolio è di chi
 * lo compra.
 *
 * La chiave di OpenRouteService **non sta qui**, e la sua assenza è una scelta: `settings` è fra
 * le tabelle esportate, quindi finché ci stava viaggiava in chiaro nel file di backup. Vive in
 * `src/services/apiKey.ts`, fuori da Dexie, ed è esclusa dall'esportazione per costruzione.
 */
export interface Settings {
  id: 'global'
  currency: 'EUR'
  theme: 'dark' | 'light'
  activeCompanyId?: ID
}
