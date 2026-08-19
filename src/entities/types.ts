export type ID = string
export type IsoDate = string

export type VehicleTypeId =
  'car' | 'pickup' | 'van' | 'small_truck' | 'truck' | 'semi' | 'refrigerated' | 'tanker'

export type FuelType = 'diesel' | 'petrol' | 'lpg' | 'cng' | 'electric'

export type VehicleStatus = 'active' | 'maintenance' | 'inactive'

export type TripStatus = 'draft' | 'planned' | 'running' | 'done' | 'cancelled'

export interface Company {
  id: ID
  name: string
  vat?: string
  address?: string
  phone?: string
  email?: string
  createdAt: IsoDate
  updatedAt: IsoDate
}

export interface Depot {
  id: ID
  companyId: ID
  name: string
  address: string
  lng: number
  lat: number
  isDefault: boolean
}

export interface Vehicle {
  id: ID
  companyId: ID
  name: string
  plate: string
  typeId: VehicleTypeId
  brand: string
  model: string
  year: number | null
  status: VehicleStatus
  driverName?: string

  // Tecnica — alimenta il profilo di routing per mezzi pesanti
  lengthM: number
  widthM: number
  heightM: number
  grossWeightT: number
  axles: number
  hazmat: boolean

  // Capacità di carico
  capacityKg: number
  capacityM3: number

  // Consumi
  fuelType: FuelType
  consumptionKmPerL: number
  tankLiters: number

  // Costi
  costPerKmExtra: number
  fixedCostPerTrip: number
  driverCostPerHour: number

  // Operatività
  odometerKm: number
  notes?: string
  revisionDue?: IsoDate
  insuranceDue?: IsoDate

  createdAt: IsoDate
  updatedAt: IsoDate
}

export interface Place {
  id: ID
  companyId: ID
  label: string
  address: string
  lng: number
  lat: number
  category?: string
  contact?: string
  defaultServiceMinutes: number
  notes?: string
  createdAt: IsoDate
}

export interface Trip {
  id: ID
  companyId: ID
  name: string
  date: IsoDate
  status: TripStatus
  depotId: ID
  /** Mezzi coinvolti. Uno solo = pianificazione diretta, più di uno = ripartizione automatica. */
  vehicleIds: ID[]
  returnToDepot: boolean
  notes?: string
  createdAt: IsoDate
  updatedAt: IsoDate
}

export interface Stop {
  id: ID
  tripId: ID
  seq: number
  label: string
  address: string
  lng: number
  lat: number
  placeId?: ID
  demandKg: number
  demandM3: number
  serviceMinutes: number
  /** Vincolo: questa tappa richiede una tipologia di mezzo specifica. */
  requiredTypeId?: VehicleTypeId
  /** Mezzo a cui la tappa è assegnata (impostato a mano o dall'ottimizzatore). */
  assignedVehicleId?: ID
  notes?: string
}

export type RouteProvider = 'ors' | 'estimate'

export interface VehicleRoute {
  id: ID
  tripId: ID
  vehicleId: ID
  stopIds: ID[]
  geometry: [number, number][]
  distanceM: number
  durationS: number
  provider: RouteProvider
  computedAt: IsoDate
}

export interface Settings {
  id: 'global'
  fuelPrices: Record<FuelType, number>
  currency: 'EUR'
  /**
   * La chiave di OpenRouteService **non sta qui**, e la sua assenza è una scelta: `settings` è fra
   * le tabelle esportate, quindi finché ci stava viaggiava in chiaro nel file di backup. Vive in
   * `src/services/apiKey.ts`, fuori da Dexie, ed è esclusa dall'esportazione per costruzione.
   */
  avoidTolls: boolean
  tollPerKm: number
  defaultDriverCostPerHour: number
  theme: 'dark' | 'light'
  activeCompanyId?: ID
}

export interface CostBreakdown {
  distanceM: number
  durationS: number
  fuelLiters: number
  fuelCost: number
  kmCost: number
  fixedCost: number
  driverCost: number
  tollCost: number
  total: number
  co2Kg: number
}
