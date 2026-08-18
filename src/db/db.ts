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

export const SCHEMA_VERSION = 1
