/**
 * L'innalzamento di un file di backup vecchio alla forma che l'applicazione sa leggere oggi.
 *
 * **Perché esiste, e perché prima della validazione.** `backupDataSchema` è uno `z.object` con le
 * tabelle come chiavi **obbligatorie**: nel momento in cui una tabella nuova vi entra, ogni file
 * esportato prima di quel giorno fallisce `safeParse` e l'applicazione risponde «il file non è un
 * backup valido». Non è una previsione: è la conseguenza meccanica dello schema, e il backup è
 * l'unica rete di sicurezza che questo progetto abbia. L'innalzamento deve quindi girare
 * sull'oggetto JSON **prima** che qualcuno lo validi, o il file viene respinto prima di poter
 * essere recuperato.
 *
 * **Non è un motore di migrazione.** Sono funzioni pure su un oggetto JSON, un passo per versione,
 * applicate in ordine. Nessun database, nessuna transazione, niente da annullare — ed è per questo
 * che si collauda per intero senza aprire un archivio.
 *
 * **La versione del FILE non è la versione di Dexie**, e i due numeri divergono già oggi. Dexie
 * versiona gli **indici** di questo browser: una riga che guadagna un campo non indicizzato non
 * gli dà niente da fare, e dichiarare una `version(2)` per nulla farebbe partire una transazione
 * di cambio versione in ogni browser esistente — che gli ascoltatori `blocked` e `versionchange`
 * del blocco 2 bis renderebbero pure visibile. Questo numero versiona invece la **forma del
 * file**, cioè ciò che un lettore deve sapere per interpretarlo, e cambia quando quella forma
 * cambia. Il perché per esteso sta in [D31](../../docs/work-plan/00-decisioni-tecniche.md): è
 * esattamente il genere di divergenza che un lettore futuro «allinea» credendo di correggere un
 * difetto.
 */

import { newId, nowIso } from '@/lib/id'
import {
  companyIdByTripId,
  migratedVehicleRow,
  planFromVehicleRows,
  withArchivedAt,
  withCompanyIdFromTrip,
} from './maintenanceMigration'
import {
  migratedVehiclePowertrain,
  pricingFromSettingsRow,
  settingsRowWithoutPricing,
} from './pricingMigration'
import { withCompanyKind } from './companyMigration'

/**
 * La forma del file che l'esportazione produce **oggi**.
 *
 * Viveva in `db.ts` e si chiamava `SCHEMA_VERSION`. Si è spostata qui per due motivi: il nome
 * diceva «lo schema» quando ne versiona uno solo dei due, e stava in un modulo che importa Dexie —
 * mentre tutto il percorso di validazione di un backup deve poter girare senza database, che è la
 * ragione dichiarata per cui `backupSchema.ts` non lo conosce.
 */
export const BACKUP_SCHEMA_VERSION = 6

/** Un passo della catena: riceve il file nella versione di partenza, lo restituisce in quella dopo. */
type BackupUpgrade = (file: Record<string, unknown>) => Record<string, unknown>

/**
 * I passi, indicizzati per la versione **da cui** partono.
 *
 * Un buco in questa tabella è un difetto, non un caso da gestire con clemenza: un file di una
 * versione conosciuta che passasse oltre senza il proprio passo arriverebbe alla validazione nella
 * forma sbagliata e verrebbe respinto con il messaggio generico, cioè con l'unico messaggio che
 * non aiuta nessuno. Il test qui accanto verifica che ogni versione da 1 in poi abbia il suo.
 */
const UPGRADES: Readonly<Record<number, BackupUpgrade>> = {
  1: fromV1,
  2: fromV2,
  3: fromV3,
  4: fromV4,
  5: fromV5,
}

/**
 * v1 → v2: **non c'è niente da fare**, ed è dichiarato invece che sottinteso.
 *
 * La versione 2 è quella in cui `Stop` ha guadagnato `demandPallets`, `timeWindow` e `priority`, e
 * `Vehicle` ha guadagnato `capacityPallets`. Tutti e quattro sono **opzionali**: un file v1 è già
 * un file v2 valido, e inventare qui un valore predefinito significherebbe scrivere nell'archivio
 * di qualcuno un dato che quella persona non ha mai inserito — per la priorità, per giunta, un
 * valore che il modello rappresenta proprio con l'assenza del campo.
 *
 * **Il passo esiste comunque, ed è il punto.** Senza, la catena non saprebbe distinguere «versione
 * conosciuta e già a posto» da «versione di cui non so nulla», e il primo passo vero della storia
 * del progetto verrebbe scritto dal blocco 4 nel momento in cui serve davvero — cioè quando un
 * errore non si può più collaudare a freddo. Qui invece la catena gira su un file vero da oggi.
 */
function fromV1(file: Record<string, unknown>): Record<string, unknown> {
  return file
}

/**
 * v2 → v3: **il primo passo che fa qualcosa**, ed è quello per cui la catena era stata costruita.
 *
 * Il blocco 4 mette tre tabelle nuove fra le chiavi **obbligatorie** di `backupDataSchema` e
 * riscrive righe che esistono. Senza questo passo, ogni file esportato prima di oggi fallisce
 * `safeParse` e l'applicazione risponde «il file non è un backup valido» a chi ha in mano l'unica
 * copia dei propri dati — non è una previsione, è la conseguenza meccanica dello schema.
 *
 * Fa **la stessa conversione** dell'`upgrade()` di Dexie, e non una copia che le somiglia: le
 * decisioni stanno tutte in `maintenanceMigration.ts`, che i due percorsi condividono. Se fossero
 * due, la riga che esce dall'archivio e quella che esce dal file divergerebbero al primo campo, e
 * il primo a saperlo sarebbe chi reimporta un backup e trova dati diversi da quelli che aveva.
 *
 * **Gli identificativi generati qui non coincidono con quelli generati dalla migrazione di Dexie**,
 * e non devono: sono due archivi distinti, e l'importazione sostituisce le tabelle per intero
 * invece di fonderle. A dover coincidere è la **forma** delle righe, non i loro identificativi.
 *
 * Ciò che non riconosce lo lascia stare — una tabella che non è un elenco, una riga che non è un
 * oggetto — perché a dire perché un file non va bene è la validazione, che sa indicare il campo.
 */
function fromV2(file: Record<string, unknown>): Record<string, unknown> {
  const data = file.data
  if (!isPlainObject(data)) return file

  const rows = (key: string): unknown[] => (Array.isArray(data[key]) ? data[key] : [])
  const now = nowIso()
  const { drivers, schedules, driverIdByVehicleId } = planFromVehicleRows(
    rows('vehicles'),
    newId,
    now,
  )
  const byTripId = companyIdByTripId(rows('trips'))

  const mapTable = (key: string, transform: (row: unknown) => unknown): unknown[] | undefined =>
    Array.isArray(data[key]) ? data[key].map(transform) : undefined

  return {
    ...file,
    data: {
      ...data,
      // Ogni tabella si riscrive solo se il file ce l'ha in forma di elenco: `maybe` non emette
      // la chiave altrimenti, così ciò che non si riconosce resta **com'era** e a respingerlo è la
      // validazione, che sa dire dove.
      ...maybe(
        'vehicles',
        mapTable('vehicles', (row) => migratedVehicleRow(row, idOf(row, driverIdByVehicleId))),
      ),
      ...maybe('depots', mapTable('depots', withArchivedAt)),
      ...maybe('places', mapTable('places', withArchivedAt)),
      ...maybe(
        'stops',
        mapTable('stops', (row) => withCompanyIdFromTrip(row, byTripId)),
      ),
      ...maybe(
        'routes',
        mapTable('routes', (row) => withCompanyIdFromTrip(row, byTripId)),
      ),
      /*
       * **Le tre tabelle nuove nascono con quello che la migrazione ha prodotto, non vuote.**
       *
       * È la differenza fra un ripristino fedele e uno che perde dati in silenzio: le due date di
       * scadenza che stavano sul mezzo sono **dentro il file v2**, e se `maintenanceSchedules`
       * partisse a elenco vuoto sparirebbero — il file conterrebbe ancora `revisionDue`, ma
       * nessuno lo leggerebbe più. I movimenti invece sono davvero vuoti: nella v2 non esisteva
       * niente da cui ricavarli.
       */
      drivers: [...rows('drivers'), ...drivers],
      maintenanceRecords: rows('maintenanceRecords'),
      maintenanceSchedules: [...rows('maintenanceSchedules'), ...schedules],
    },
  }
}

/**
 * v3 → v4: **i prezzi e le tariffe smettono di essere una riga sola per tutte le aziende.**
 *
 * Il blocco 5 mette due tabelle nuove fra le chiavi **obbligatorie** di `backupDataSchema`, quindi
 * senza questo passo ogni file esportato prima di oggi verrebbe respinto con «il file non è un
 * backup valido». Ma la perdita che eviterebbe la sola presenza delle chiavi non è la peggiore:
 * **i prezzi dei carburanti sono dentro la riga `settings` del file v3**, e se le due tabelle
 * nascessero vuote lo storico ripartirebbe da zero — cioè ogni viaggio del file si valorizzerebbe
 * a costo carburante **nullo**. Il file conterrebbe ancora i numeri, e nessuno li leggerebbe più.
 *
 * **La data di validità è quella di adesso**, come nella migrazione di Dexie, e la conseguenza è
 * la stessa: i viaggi del file sono tutti anteriori, quindi cadono sul ripiego di `priceAt` e
 * mantengono **esattamente** il prezzo con cui erano valorizzati. Un ripristino non cambia i
 * consuntivi, che è la sola cosa che un ripristino non deve fare.
 *
 * Fa la stessa conversione dell'`upgrade()` di Dexie e non una copia che le somiglia: le decisioni
 * stanno tutte in `pricingMigration.ts`, che i due percorsi condividono.
 */
function fromV3(file: Record<string, unknown>): Record<string, unknown> {
  const data = file.data
  if (!isPlainObject(data)) return file

  const rows = (key: string): unknown[] => (Array.isArray(data[key]) ? data[key] : [])
  const now = nowIso()

  // La riga globale si cerca per identificativo e non per posizione: `settings` è un elenco nel
  // file, e un elenco con dentro dell'altro non deve far prendere la riga sbagliata.
  const settingsRow = rows('settings').find((row) => isPlainObject(row) && row.id === 'global')
  const { fuelPrices, companySettings } = pricingFromSettingsRow(
    settingsRow,
    rows('companies'),
    newId,
    now,
  )

  const mapTable = (key: string, transform: (row: unknown) => unknown): unknown[] | undefined =>
    Array.isArray(data[key]) ? data[key].map(transform) : undefined

  return {
    ...file,
    data: {
      ...data,
      ...maybe('vehicles', mapTable('vehicles', migratedVehiclePowertrain)),
      ...maybe('settings', mapTable('settings', settingsRowWithoutPricing)),
      // Ciò che il file già contiene viene prima: un file che portasse per suo conto delle righe
      // di prezzo non deve perderle per il fatto che la migrazione ne aggiunge altre.
      fuelPrices: [...rows('fuelPrices'), ...fuelPrices],
      companySettings: [...rows('companySettings'), ...companySettings],
    },
  }
}

/** Una chiave che compare solo se c'è qualcosa da scriverci: vedi il commento in `fromV2`. */
/**
 * v4 → v5: **ogni titolare dichiara di che specie è** — [D23](../../docs/work-plan/00-decisioni-tecniche.md).
 *
 * Il campo è **obbligatorio** in `companySchema`, e questo è ciò che rende il passo non
 * facoltativo: senza, ogni file esportato prima di oggi fallirebbe `safeParse` con il messaggio
 * generico «il file non è un backup valido», davanti a chi ha in mano l'unica copia dei propri
 * dati. È lo stesso meccanismo del passo `2→3`, con una tabella sola invece di tre.
 *
 * La decisione — «ciò che non dichiara la specie è un'azienda» — sta in `companyMigration.ts`,
 * condivisa con l'`upgrade()` di Dexie: qui c'è solo l'applicazione riga per riga.
 */
function fromV4(file: Record<string, unknown>): Record<string, unknown> {
  const data = file.data
  if (!isPlainObject(data)) return file
  if (!Array.isArray(data.companies)) return file

  return {
    ...file,
    data: { ...data, companies: data.companies.map(withCompanyKind) },
  }
}

/**
 * v5 → v6: **le due tabelle del vettore** — Step 19.
 *
 * Sono chiavi obbligatorie di `backupDataSchema`, quindi senza questo passo ogni file esportato
 * prima del blocco 10 bis verrebbe respinto. Nascono **vuote**, e qui è giusto: prima di oggi un
 * vettore non si poteva scrivere, quindi non c'è niente nel file da cui ricavarne uno.
 *
 * **Non c'è una funzione pura condivisa con Dexie, ed è dichiarato invece che dimenticato**: la
 * `version(5)` non ha `upgrade()`, perché le tabelle nuove nascono vuote e nessuna riga esistente
 * cambia. Non c'è una decisione da prendere due volte, quindi non c'è niente da condividere.
 */
function fromV5(file: Record<string, unknown>): Record<string, unknown> {
  const data = file.data
  if (!isPlainObject(data)) return file
  const rows = (key: string): unknown[] => (Array.isArray(data[key]) ? data[key] : [])
  return {
    ...file,
    data: { ...data, carriers: rows('carriers'), carrierRateCards: rows('carrierRateCards') },
  }
}

function maybe(key: string, value: unknown[] | undefined): Record<string, unknown[]> {
  return value === undefined ? {} : { [key]: value }
}

function idOf(row: unknown, byVehicleId: ReadonlyMap<string, string>): string | undefined {
  if (!isPlainObject(row)) return undefined
  return typeof row.id === 'string' ? byVehicleId.get(row.id) : undefined
}

/**
 * Il messaggio per un file prodotto da una versione dell'applicazione più recente di questa.
 *
 * Viveva in `importAll`, che però lo diceva **dopo** la validazione. Qui lo dice prima, perché è
 * l'unico punto in cui si guarda la versione, e perché un file dal futuro non è un file corrotto:
 * dirgli «non è un backup valido» manderebbe a cercare un guasto dove c'è solo un aggiornamento
 * mancante.
 */
export function tooNewMessage(version: number): string {
  return `Il backup usa lo schema ${version}, questa versione arriva alla ${BACKUP_SCHEMA_VERSION}. Aggiorna l'applicazione.`
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Porta un file di backup alla versione corrente, e lo restituisce senza toccare l'originale.
 *
 * **Riceve `unknown` e ne restituisce uno**, perché gira prima della validazione: a questo punto
 * nessuno ha ancora garantito che l'oggetto sia un backup. Ciò che non riconosce lo lascia passare
 * **intatto**, e non è indulgenza: è la validazione che deve dire perché un file non va bene, e lo
 * dice indicando il primo campo che non torna. Un rifiuto anticipato qui sostituirebbe quel
 * messaggio preciso con uno vago.
 *
 * Solleva in due soli casi, entrambi con qualcosa di utile da dire: un file che viene dal futuro,
 * e un buco nella catena.
 */
export function upgradeBackupFile(parsed: unknown): unknown {
  if (!isPlainObject(parsed)) return parsed

  const version = parsed.schemaVersion
  // Non un numero, o un numero assurdo: lo dirà la validazione, che sa indicare dove.
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) return parsed
  if (version > BACKUP_SCHEMA_VERSION) throw new Error(tooNewMessage(version))

  let current = parsed
  for (let from = version; from < BACKUP_SCHEMA_VERSION; from++) {
    const step = UPGRADES[from]
    if (!step) {
      throw new Error(
        `Manca il passo di innalzamento dalla versione ${from} alla ${from + 1}: questo backup non si può leggere.`,
      )
    }
    // La versione la stampa la catena e non il passo: così un passo si occupa dei dati soltanto,
    // e non può dimenticarsi di dichiarare a quale versione ha portato il file.
    current = { ...step(current), schemaVersion: from + 1 }
  }
  return current
}

/** Le versioni che hanno un passo dichiarato. Esiste per il test dei buchi, e per null'altro. */
export function upgradableVersions(): number[] {
  return Object.keys(UPGRADES)
    .map(Number)
    .sort((a, b) => a - b)
}
