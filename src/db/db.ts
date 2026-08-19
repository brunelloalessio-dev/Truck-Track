import Dexie, { type EntityTable } from 'dexie'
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
  apiCache!: EntityTable<ApiCacheEntry, 'key'>
  apiUsage!: EntityTable<ApiUsageEntry, 'day'>

  /*
   * **Una sola `version`, e non è una dimenticanza.** Qui si dichiarano gli **indici**: un campo
   * che non compare in `stores()` non esiste per Dexie, quindi una riga che ne guadagna uno non le
   * dà niente da migrare. I quattro campi aperti dal blocco 3 — `demandPallets`, `timeWindow` e
   * `priority` su `stops`, `capacityPallets` su `vehicles` — sono tutti opzionali e nessuno è
   * indicizzato: una `version(2)` dichiarata per loro farebbe partire una transazione di cambio
   * versione in ogni browser esistente, che gli ascoltatori `blocked` e `versionchange` dell'avvio
   * renderebbero pure visibile all'utente, per zero lavoro reale.
   *
   * La **forma del file di backup** invece è cambiata, e ha un numero suo che è già alla 2:
   * `BACKUP_SCHEMA_VERSION` in `backupUpgrades.ts`. I due numeri divergono da oggi ed è corretto
   * che lo facciano — [D31](../../docs/work-plan/00-decisioni-tecniche.md) esiste perché
   * riallinearli sembra una correzione e non lo è.
   *
   * La prima `version(2)` vera è del blocco 4, con le due tabelle della manutenzione.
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
  }
}

export const db = new TruckTrackDb()
