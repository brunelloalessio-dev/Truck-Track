import Dexie, { type EntityTable, type Transaction } from 'dexie'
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
import type { Driver, MaintenanceRecord, MaintenanceSchedule } from '@/entities/maintenance'
import type { CompanySettings, FuelPrice } from '@/entities/pricing'
import type { Depot, Place, Stop, Trip, Vehicle, VehicleRoute } from '@/entities/types'
import type { Company, Settings } from '@/entities/company'
import type { Carrier, CarrierRateCard } from '@/entities/carrier'
/** Voce di cache per le risposte dei servizi esterni a quota limitata. */
export interface ApiCacheEntry {
  key: string
  kind: 'geocode' | 'reverse' | 'route' | 'matrix'
  payload: unknown
  createdAt: number
  expiresAt: number
  hits: number
}

/** Conteggio giornaliero delle chiamate effettivamente uscite verso la rete. */
export interface ApiUsageEntry {
  day: string
  service: string
  calls: number
  cacheHits: number
}

export class TruckTrackDb extends Dexie {
  companies!: EntityTable<Company, 'id'>
  depots!: EntityTable<Depot, 'id'>
  vehicles!: EntityTable<Vehicle, 'id'>
  places!: EntityTable<Place, 'id'>
  trips!: EntityTable<Trip, 'id'>
  stops!: EntityTable<Stop, 'id'>
  routes!: EntityTable<VehicleRoute, 'id'>
  settings!: EntityTable<Settings, 'id'>
  fuelPrices!: EntityTable<FuelPrice, 'id'>
  companySettings!: EntityTable<CompanySettings, 'companyId'>
  drivers!: EntityTable<Driver, 'id'>
  maintenanceRecords!: EntityTable<MaintenanceRecord, 'id'>
  maintenanceSchedules!: EntityTable<MaintenanceSchedule, 'id'>
  carriers!: EntityTable<Carrier, 'id'>
  carrierRateCards!: EntityTable<CarrierRateCard, 'id'>
  apiCache!: EntityTable<ApiCacheEntry, 'key'>
  apiUsage!: EntityTable<ApiUsageEntry, 'day'>

  /**
   * **Le versioni sono cinque; la 2, la 3 e la 4 sono migrazioni vere, la 5 solo tabelle nuove.**
   *
   * Qui si dichiarano gli **indici**: un campo che non compare in `stores()` non esiste per Dexie,
   * quindi una riga che ne guadagna uno non indicizzato non le dà niente da migrare. È il motivo
   * per cui i quattro campi del blocco 3 — `demandPallets`, `timeWindow` e `priority` su `stops`,
   * `capacityPallets` su `vehicles` — sono passati senza una `version(2)`: dichiararne una per
   * loro avrebbe fatto partire una transazione di cambio versione in **ogni browser esistente**,
   * che gli ascoltatori `blocked` e `versionchange` dell'avvio avrebbero pure reso visibile
   * all'utente, per zero lavoro reale.
   *
   * La `version(2)`, la `version(3)` e la `version(4)` invece servono davvero, perché **riscrivono
   * righe esistenti** — e le prime due portano anche tabelle nuove.
   *
   * **La forma del file di backup ha un numero suo, che è già alla 6**: `BACKUP_SCHEMA_VERSION` in
   * `backupUpgrades.ts`. I due numeri divergono, ed è corretto che lo facciano —
   * [D31](../../docs/work-plan/00-decisioni-tecniche.md) esiste perché riallinearli **sembra** una
   * correzione e non lo è. Il primo versiona gli indici di questo browser, il secondo che cosa deve
   * sapere un lettore per interpretare un file.
   */
  constructor() {
    super('truck-track')
    this.version(1).stores({
      companies: 'id, name',
      depots: 'id, companyId',
      vehicles: 'id, companyId, typeId, status, plate',
      places: 'id, companyId, label',
      trips: 'id, companyId, date, status',
      stops: 'id, tripId, seq, assignedVehicleId',
      routes: 'id, tripId, vehicleId, [tripId+vehicleId]',
      settings: 'id',
      apiCache: 'key, kind, expiresAt',
      apiUsage: 'day',
    })

    /*
     * **Si citano solo le tabelle i cui indici cambiano**, e non è pigrizia: `version(n).stores()`
     * *estende* lo schema precedente invece di sostituirlo, quindi `companies`, `trips`,
     * `settings`, `apiCache` e `apiUsage` restano esattamente com'erano senza comparire qui.
     * `depots` e `places` non compaiono nemmeno loro — guadagnano `archivedAt`, che **non** è
     * indicizzato — e le loro righe vengono comunque riscritte dall'`upgrade` qui sotto: toccare
     * una tabella non richiede di averne ridichiarato gli indici.
     *
     * `archivedAt` non è indicizzato e non può esserlo: IndexedDB non accetta `null` come chiave,
     * quindi un indice su quel campo conterrebbe le sole righe archiviate. Il filtro «attive»
     * resta in JavaScript, dove è comunque un confronto su un elenco già ristretto per azienda.
     */
    this.version(2)
      .stores({
        vehicles: 'id, companyId, typeId, status, plate, driverId',
        // `companyId` su tappe e percorsi è la denormalizzazione che toglie a `useCompanyStops` e
        // `useCompanyRoutes` la lettura delle tabelle **intere di tutte le aziende** — su `routes`
        // ogni riga si trascina dietro la geometria del percorso. L'invariante che la rende sicura
        // è scritta su `Stop.companyId`: un viaggio non cambia mai azienda.
        stops: 'id, tripId, companyId, seq, assignedVehicleId',
        routes: 'id, tripId, companyId, vehicleId, [tripId+vehicleId]',
        drivers: 'id, companyId, name',
        // L'indice è **sull'intestatario**, cioè sulla coppia specie più identificativo: cercare
        // per il solo identificativo unirebbe un mezzo e una persona che avessero lo stesso, e la
        // specie da sola non restringe niente. Quello per azienda serve al riquadro delle
        // incombenze, che legge su tutte; quello per data all'elenco, che parte dalla più recente.
        maintenanceRecords: 'id, companyId, [subjectKind+subjectId], date',
        maintenanceSchedules: 'id, companyId, [subjectKind+subjectId], dueDate',
      })
      .upgrade(upgradeToV2)

    /*
     * **Il blocco 5 porta due tabelle e una riscrittura**, e vale la stessa regola di sopra: qui
     * si citano solo le tabelle i cui indici cambiano. `vehicles` guadagna `powertrain` e
     * `settings` perde quattro chiavi, ma nessuno dei due tocca un indice — le loro righe vengono
     * comunque riscritte dall'`upgrade`.
     *
     * L'indice composto `[companyId+fuelType]` è quello con cui si legge lo storico di un
     * carburante di un'azienda, che è l'unica interrogazione che questa tabella riceve. `validFrom`
     * **non** è indicizzato: l'ordinamento avviene su un elenco già ristretto a una decina di
     * righe, e un indice in più costerebbe a ogni scrittura per non far risparmiare nulla.
     *
     * `companySettings` ha `companyId` come **chiave primaria** e nessun altro indice: la riga *è*
     * l'azienda vista dal lato dei costi, e un identificativo proprio permetterebbe di scriverne
     * due per la stessa azienda senza che nulla lo impedisca.
     */
    this.version(3)
      .stores({
        fuelPrices: 'id, companyId, [companyId+fuelType]',
        companySettings: 'companyId',
      })
      .upgrade(upgradeToV3)

    /*
     * **La `version(4)` non dichiara nessuno `stores()`, e non è una dimenticanza.** Il
     * contrassegno di specie non è indicizzato — `companies: 'id, name'` sta ancora nella
     * `version(1)` e non cambia — quindi non c'è nessun indice da ridichiarare; ma le righe
     * esistenti vanno **riscritte**, ed è per quello che la versione serve. È la stessa regola già
     * scritta sopra: toccare una tabella non richiede di averne ridichiarato gli indici.
     *
     * **Perché una versione, quando i quattro campi del blocco 3 non l'hanno chiesta.** Quelli
     * restano facoltativi per sempre, e un archivio che non li ha è già a posto. `kind` invece deve
     * valere su **ogni** riga: è nella famiglia di `driverId` (v2) e `powertrain` (v3), non in
     * quella di `capacityPallets`.
     */
    this.version(4).upgrade(upgradeToV4)

    /*
     * **La `version(5)` del blocco 10 bis porta due tabelle e nessun `upgrade()`**, ed è il caso
     * opposto della `version(4)`: là c'erano righe da riscrivere e nessun indice, qui ci sono
     * indici e nessuna riga — le tabelle nascono vuote, e nessuna riga esistente risponderebbe
     * male senza una migrazione (criterio di D39). La regione su luoghi e tappe non è qui: è
     * opzionale e non indicizzata.
     *
     * `carriers` si legge per azienda, come ogni anagrafica. `carrierRateCards` si legge per
     * vettore, e non porta `companyId`: un listino non cambia vettore e un vettore non cambia
     * azienda, quindi la cancellazione di un'azienda lo raggiunge passando dai suoi vettori, senza
     * una denormalizzazione in più da tenere vera.
     */
    this.version(5).stores({
      carriers: 'id, companyId',
      carrierRateCards: 'id, carrierId',
    })
  }
}

/**
 * La migrazione. **Gira una volta sola, sull'archivio di chi apre l'applicazione, e non si annulla.**
 *
 * Quattro riscritture in una, e sono una sola apposta ([D14](../../docs/work-plan/00-decisioni-tecniche.md)):
 * sono tutte modifiche alle stesse righe, e farne quattro significherebbe farle rileggere quattro
 * volte, ciascuna con la propria transazione di cambio versione visibile all'utente.
 *
 * 1. `driverName` diventa `driverId`, e nasce la rubrica ([D25](../../docs/work-plan/00-decisioni-tecniche.md))
 * 2. `revisionDue` e `insuranceDue` lasciano il mezzo e diventano scadenze ([D23](../../docs/work-plan/00-decisioni-tecniche.md))
 * 3. `archivedAt: null` su mezzi, sedi e luoghi ([D26](../../docs/work-plan/00-decisioni-tecniche.md))
 * 4. `companyId` su tappe e percorsi, risalendo dal viaggio
 *
 * **Che cosa succede se fallisce a metà.** Niente di parziale: Dexie esegue l'`upgrade` dentro la
 * transazione di cambio versione di IndexedDB, quindi un'eccezione qui annulla anche le
 * riscritture già fatte e l'archivio resta alla versione 1 — l'applicazione non parte, e questo è
 * il modo giusto di fallire. Per questo non c'è nessun `catch` qui dentro: intercettare un errore
 * per proseguire lascerebbe l'archivio a metà, che è l'unico esito peggiore.
 *
 * **Le decisioni si prendono in `maintenanceMigration.ts`**, che è puro e collaudato. Qui c'è solo
 * l'ordine in cui si applicano, e l'ordine conta: le scadenze e la rubrica si calcolano dalle
 * righe dei mezzi **prima** che le righe dei mezzi perdano i campi da cui si calcolano.
 */
async function upgradeToV2(tx: Transaction): Promise<void> {
  const now = nowIso()

  const vehicles = await tx.table('vehicles').toArray()
  const { drivers, schedules, driverIdByVehicleId } = planFromVehicleRows(vehicles, newId, now)

  if (drivers.length > 0) await tx.table('drivers').bulkAdd(drivers)
  if (schedules.length > 0) await tx.table('maintenanceSchedules').bulkAdd(schedules)

  /*
   * `ref.value = …` **sostituisce la riga intera** invece di ritoccarla, ed è la forma che rende
   * la domanda «come si cancella un campo» irrilevante: l'oggetto nuovo quelle chiavi non le ha
   * mai avute. La domanda esiste ed è insidiosa — dentro `modify` una chiave si toglie con
   * `delete`, mentre `Table.update` la cancella ricevendo `undefined` esplicito, e una chiave
   * semplicemente omessa non è un'istruzione per nessuno dei due — ma qui non la si affronta: la
   * si toglie di mezzo, e la stessa funzione pura serve anche l'innalzamento del file di backup.
   */
  await tx
    .table('vehicles')
    .toCollection()
    .modify((row: unknown, ref: { value: unknown }) => {
      const id = typeof row === 'object' && row !== null ? (row as { id?: unknown }).id : undefined
      const driverId = typeof id === 'string' ? driverIdByVehicleId.get(id) : undefined
      ref.value = migratedVehicleRow(row, driverId)
    })

  for (const table of ['depots', 'places'] as const) {
    await tx
      .table(table)
      .toCollection()
      .modify((row: unknown, ref: { value: unknown }) => {
        ref.value = withArchivedAt(row)
      })
  }

  const byTripId = companyIdByTripId(await tx.table('trips').toArray())
  for (const table of ['stops', 'routes'] as const) {
    await tx
      .table(table)
      .toCollection()
      .modify((row: unknown, ref: { value: unknown }) => {
        ref.value = withCompanyIdFromTrip(row, byTripId)
      })
  }
}

/**
 * La migrazione del blocco 5: i prezzi dei carburanti e le tariffe operative smettono di essere
 * **una riga sola per tutte le aziende**.
 *
 * Tre riscritture in una, per la stessa ragione della `version(2)`: sono tutte modifiche alle
 * stesse righe, e farne tre significherebbe far partire tre transazioni di cambio versione.
 *
 * 1. da `settings` nascono i prezzi per azienda e le tariffe per azienda
 * 2. `settings` perde le quattro chiavi che ha appena ceduto
 * 3. ogni mezzo dichiara la propria motorizzazione ([D33](../../docs/work-plan/00-decisioni-tecniche.md))
 *
 * **L'ordine conta, come nella `version(2)`:** i prezzi si ricavano dalla riga delle impostazioni
 * **prima** che quella riga perda i campi da cui si ricavano.
 *
 * Le decisioni stanno tutte in `pricingMigration.ts`, che è puro, collaudato, e condiviso con il
 * passo `3→4` della catena del backup. Qui c'è solo l'ordine in cui si applicano.
 */
async function upgradeToV3(tx: Transaction): Promise<void> {
  const now = nowIso()

  const settingsRow = await tx.table('settings').get('global')
  const companies = await tx.table('companies').toArray()
  const { fuelPrices, companySettings } = pricingFromSettingsRow(settingsRow, companies, newId, now)

  if (fuelPrices.length > 0) await tx.table('fuelPrices').bulkAdd(fuelPrices)
  if (companySettings.length > 0) await tx.table('companySettings').bulkAdd(companySettings)

  await tx
    .table('settings')
    .toCollection()
    .modify((row: unknown, ref: { value: unknown }) => {
      ref.value = settingsRowWithoutPricing(row)
    })

  await tx
    .table('vehicles')
    .toCollection()
    .modify((row: unknown, ref: { value: unknown }) => {
      ref.value = migratedVehiclePowertrain(row)
    })
}

/**
 * La migrazione del blocco 9: ogni titolare dichiara di che specie è —
 * [D23](../../docs/work-plan/00-decisioni-tecniche.md).
 *
 * Una riscrittura sola, la più piccola che questo archivio abbia visto: ogni riga di `companies`
 * guadagna `kind`. La decisione sta in `companyMigration.ts`, che è puro, collaudato e condiviso
 * con il passo `4→5` della catena del backup; qui c'è solo l'applicazione.
 *
 * Vale anche qui la nota della `version(2)`: un'eccezione dentro l'`upgrade` annulla la
 * transazione di cambio versione e l'archivio resta alla 3, che è il modo giusto di fallire.
 */
async function upgradeToV4(tx: Transaction): Promise<void> {
  await tx
    .table('companies')
    .toCollection()
    .modify((row: unknown, ref: { value: unknown }) => {
      ref.value = withCompanyKind(row)
    })
}

export const db = new TruckTrackDb()
