export type ID = string
export type IsoDate = string

export type VehicleTypeId =
  'car' | 'pickup' | 'van' | 'small_truck' | 'truck' | 'semi' | 'refrigerated' | 'tanker'

export type FuelType = 'diesel' | 'petrol' | 'lpg' | 'cng' | 'electric'

export type VehicleStatus = 'active' | 'maintenance' | 'inactive'

export type TripStatus = 'draft' | 'planned' | 'running' | 'done' | 'cancelled'

/**
 * Quanto una tappa viene prima delle altre.
 *
 * **L'assenza del campo È «normale».** Non esiste un secondo modo di dire la stessa cosa: chi
 * salva una priorità normale toglie il campo invece di scrivervi `'normal'`, così due tappe
 * ugualmente ordinarie hanno la stessa riga. Se le rappresentazioni fossero due, ogni lettore
 * dovrebbe ricordarsi di trattarle uguali — e il primo che se ne dimentica non se ne accorge.
 */
export type StopPriority = 'low' | 'normal' | 'high'

/**
 * L'intervallo entro cui la tappa va servita, in **minuti dalla mezzanotte** del giorno del
 * viaggio.
 *
 * Non un istante ISO, ed è una scelta: la tappa non ha una data propria — ce l'ha il viaggio — e
 * un istante scritto qui la duplicherebbe potendo contraddirla. Una finestra è un orario del
 * giorno, «dalle 8 alle 12», non un momento nel tempo. L'unità sta nel nome come in
 * `serviceMinutes`, e `clock()` di `src/lib/format.ts` la rende leggibile.
 *
 * **Due limiti dichiarati.** Una finestra a cavallo della mezzanotte non si modella, perché
 * `fromMinutes <= toMinutes`; il giorno arriva a 1440, che è la mezzanotte successiva. E
 * l'ampiezza zero — «08:00–08:00» — **è ammessa**: è un appuntamento, non un intervallo degenere,
 * e le finestre sono vincoli morbidi con penalità, non rifiuti.
 */
export interface TimeWindow {
  fromMinutes: number
  toMinutes: number
}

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
  /**
   * Posti a pavimento, **opzionale**. È il campo gemello di `Stop.demandPallets`, e il vincolo
   * che li confronta si applica solo quando entrambi i lati hanno il dato —
   * [D24](../../docs/work-plan/00-decisioni-tecniche.md). Non ha un
   * valore predefinito nel catalogo delle tipologie, e non è una dimenticanza: un predefinito lo
   * renderebbe sempre presente, cioè esattamente il contrario di ciò che «opzionale» significa
   * qui. Un conteggio di pezzi non è una grandezza convertibile, quindi non riguarda S1.
   */
  capacityPallets?: number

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
  /**
   * Bancali da scaricare, **opzionale**: non tutte le tappe si contano così. Terza dimensione
   * vera e non una conversione delle altre due — un bancale occupa un posto a pavimento qualunque
   * cosa pesi, quindi un mezzo può saturare i posti con metà del peso disponibile e viceversa.
   * Il campo gemello è `Vehicle.capacityPallets` —
   * [D24](../../docs/work-plan/00-decisioni-tecniche.md).
   */
  demandPallets?: number
  serviceMinutes: number
  /** Finestra entro cui servire la tappa. Assente = si serve quando capita. */
  timeWindow?: TimeWindow
  /** Assente significa `'normal'`: vedi `StopPriority`. */
  priority?: StopPriority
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
