import type { ComponentType } from 'react'
import {
  CarIcon,
  PickupIcon,
  RefrigeratedIcon,
  SemiIcon,
  SmallTruckIcon,
  TankerIcon,
  TruckIcon,
  VanIcon,
  type VehicleIconProps,
} from './vehicle-icons'
import type { FuelType, Powertrain, StopPriority, VehicleTypeId } from './types'

export interface VehicleTypeDefaults {
  capacityKg: number
  capacityM3: number
  consumptionKmPerL: number
  lengthM: number
  widthM: number
  heightM: number
  grossWeightT: number
  axles: number
  fuelType: FuelType
  costPerKmExtra: number
  tankLiters: number
}

export interface VehicleTypeDef {
  id: VehicleTypeId
  label: string
  short: string
  Icon: ComponentType<VehicleIconProps>
  /** Valori proposti alla creazione di un mezzo di questa tipologia. */
  defaults: VehicleTypeDefaults
  /** Profilo usato dal servizio di calcolo itinerario. */
  routingProfile: 'driving-car' | 'driving-hgv'
}

export const VEHICLE_TYPES: VehicleTypeDef[] = [
  {
    id: 'car',
    label: 'Autovettura',
    short: 'Auto',
    Icon: CarIcon,
    routingProfile: 'driving-car',
    defaults: {
      capacityKg: 400,
      capacityM3: 1,
      consumptionKmPerL: 15,
      lengthM: 4.5,
      widthM: 1.8,
      heightM: 1.5,
      grossWeightT: 1.9,
      axles: 2,
      fuelType: 'diesel',
      costPerKmExtra: 0.05,
      tankLiters: 55,
    },
  },
  {
    id: 'pickup',
    label: 'Pick-up',
    short: 'Pick-up',
    Icon: PickupIcon,
    routingProfile: 'driving-car',
    defaults: {
      capacityKg: 1000,
      capacityM3: 2.5,
      consumptionKmPerL: 10,
      lengthM: 5.4,
      widthM: 1.9,
      heightM: 1.9,
      grossWeightT: 3.2,
      axles: 2,
      fuelType: 'diesel',
      costPerKmExtra: 0.07,
      tankLiters: 80,
    },
  },
  {
    id: 'van',
    label: 'Furgone',
    short: 'Furgone',
    Icon: VanIcon,
    routingProfile: 'driving-car',
    defaults: {
      capacityKg: 1400,
      capacityM3: 13,
      consumptionKmPerL: 10.5,
      lengthM: 6,
      widthM: 2.05,
      heightM: 2.6,
      grossWeightT: 3.5,
      axles: 2,
      fuelType: 'diesel',
      costPerKmExtra: 0.09,
      tankLiters: 90,
    },
  },
  {
    id: 'small_truck',
    label: 'Camion leggero',
    short: 'Camion 7,5 t',
    Icon: SmallTruckIcon,
    routingProfile: 'driving-hgv',
    defaults: {
      capacityKg: 3500,
      capacityM3: 30,
      consumptionKmPerL: 6.5,
      lengthM: 7.5,
      widthM: 2.4,
      heightM: 3.2,
      grossWeightT: 7.5,
      axles: 2,
      fuelType: 'diesel',
      costPerKmExtra: 0.14,
      tankLiters: 150,
    },
  },
  {
    id: 'truck',
    label: 'Camion',
    short: 'Camion',
    Icon: TruckIcon,
    routingProfile: 'driving-hgv',
    defaults: {
      capacityKg: 12000,
      capacityM3: 55,
      consumptionKmPerL: 4,
      lengthM: 10,
      widthM: 2.55,
      heightM: 4,
      grossWeightT: 26,
      axles: 3,
      fuelType: 'diesel',
      costPerKmExtra: 0.2,
      tankLiters: 300,
    },
  },
  {
    id: 'semi',
    label: 'Autoarticolato',
    short: 'Bilico',
    Icon: SemiIcon,
    routingProfile: 'driving-hgv',
    defaults: {
      capacityKg: 25000,
      capacityM3: 90,
      consumptionKmPerL: 3.2,
      lengthM: 16.5,
      widthM: 2.55,
      heightM: 4,
      grossWeightT: 44,
      axles: 5,
      fuelType: 'diesel',
      costPerKmExtra: 0.26,
      tankLiters: 600,
    },
  },
  {
    id: 'refrigerated',
    label: 'Frigorifero',
    short: 'Frigo',
    Icon: RefrigeratedIcon,
    routingProfile: 'driving-hgv',
    defaults: {
      capacityKg: 8000,
      capacityM3: 40,
      consumptionKmPerL: 3.8,
      lengthM: 9,
      widthM: 2.5,
      heightM: 3.8,
      grossWeightT: 18,
      axles: 2,
      fuelType: 'diesel',
      costPerKmExtra: 0.24,
      tankLiters: 250,
    },
  },
  {
    id: 'tanker',
    label: 'Cisterna',
    short: 'Cisterna',
    Icon: TankerIcon,
    routingProfile: 'driving-hgv',
    defaults: {
      capacityKg: 20000,
      capacityM3: 30,
      consumptionKmPerL: 3.5,
      lengthM: 12,
      widthM: 2.55,
      heightM: 3.9,
      grossWeightT: 32,
      axles: 4,
      fuelType: 'diesel',
      costPerKmExtra: 0.28,
      tankLiters: 400,
    },
  },
]

const BY_ID = new Map(VEHICLE_TYPES.map((type) => [type.id, type]))

export function vehicleType(id: VehicleTypeId): VehicleTypeDef {
  return BY_ID.get(id) ?? VEHICLE_TYPES[2]
}

/**
 * Come si muove il mezzo. Sono **motorizzazioni e non carburanti**: l'ibrido non si compra alla
 * pompa, e per questo non sta in `FUEL_LABELS` — vedi `Powertrain` in `types.ts`.
 */
export const POWERTRAIN_LABELS: Record<Powertrain, string> = {
  combustion: 'Termica',
  hybrid: 'Ibrida',
  plugin_hybrid: 'Ibrida plug-in',
  electric: 'Elettrica',
}

export const FUEL_LABELS: Record<FuelType, string> = {
  diesel: 'Gasolio',
  petrol: 'Benzina',
  lpg: 'GPL',
  cng: 'Metano',
  electric: 'Elettrico',
}

export const VEHICLE_STATUS_LABELS = {
  active: 'In servizio',
  maintenance: 'In manutenzione',
  inactive: 'Fermo',
} as const

export const TRIP_STATUS_LABELS = {
  draft: 'Bozza',
  planned: 'Pianificato',
  running: 'In corso',
  done: 'Completato',
  cancelled: 'Annullato',
} as const

/**
 * Le tre priorità con cui compaiono a schermo.
 *
 * Stanno qui, accanto a `TRIP_STATUS_LABELS`, perché è il posto in cui questo progetto tiene le
 * etichette italiane dei propri valori enumerati: la scelta è del blocco 1 e non si riapre per un
 * caso solo. `normal` ha un'etichetta anche se in archivio corrisponde all'**assenza** del campo:
 * il dialogo deve pur mostrare qualcosa quando la priorità non è stata toccata.
 */
export const STOP_PRIORITY_LABELS: Record<StopPriority, string> = {
  low: 'Bassa',
  normal: 'Normale',
  high: 'Alta',
}
