import Dexie, { type EntityTable, type Transaction } from 'dexie'
import { newId, nowIso } from '@/lib/id'
import {
  companyIdByTripId,
  migratedVehicleRow,
  planFromVehicleRows,
  withArchivedAt,
  withCompanyIdFromTrip,
} from './maintenanceMigration'
import type { Driver, MaintenanceRecord, MaintenanceSchedule } from '@/entities/maintenance'
import type {
  Company,
  Depot,
  Place,
  Settings,
  Stop,
  Trip,
  Vehicle,
  VehicleRoute,
} from '@/entities/types'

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
  drivers!: EntityTable<Driver, 'id'>
  maintenanceRecords!: EntityTable<MaintenanceRecord, 'id'>
  maintenanceSchedules!: EntityTable<MaintenanceSchedule, 'id'>
  apiCache!: EntityTable<ApiCacheEntry, 'key'>
  apiUsage!: EntityTable<ApiUsageEntry, 'day'>

  /**
   * **Le versioni sono due, e la seconda è la prima migrazione vera del progetto.**
   *
   * Qui si dichiarano gli **indici**: un campo che non compare in `stores()` non esiste per Dexie,
   * quindi una riga che ne guadagna uno non indicizzato non le dà niente da migrare. È il motivo
   * per cui i quattro campi del blocco 3 — `demandPallets`, `timeWindow` e `priority` su `stops`,
   * `capacityPallets` su `vehicles` — sono passati senza una `version(2)`: dichiararne una per
   * loro avrebbe fatto partire una transazione di cambio versione in **ogni browser esistente**,
   * che gli ascoltatori `blocked` e `versionchange` dell'avvio avrebbero pure reso visibile
   * all'utente, per zero lavoro reale.
   *
   * La `version(2)` invece serve davvero, perché **riscrive righe esistenti** e cambia gli indici.
   *
   * **La forma del file di backup ha un numero suo, che è già alla 3**: `BACKUP_SCHEMA_VERSION` in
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

export const db = new TruckTrackDb()
