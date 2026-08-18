import { useEffect, useState } from 'react'
import { vehicleType } from '@/entities/vehicleTypes'
import type { Vehicle, VehicleTypeId } from '@/entities/types'

export type VehicleDraft = Omit<Vehicle, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>

export function emptyDraft(typeId: VehicleTypeId = 'van'): VehicleDraft {
  const defaults = vehicleType(typeId).defaults
  return {
    name: '',
    plate: '',
    typeId,
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    status: 'active',
    driverName: '',
    lengthM: defaults.lengthM,
    widthM: defaults.widthM,
    heightM: defaults.heightM,
    grossWeightT: defaults.grossWeightT,
    axles: defaults.axles,
    hazmat: false,
    capacityKg: defaults.capacityKg,
    capacityM3: defaults.capacityM3,
    fuelType: defaults.fuelType,
    consumptionKmPerL: defaults.consumptionKmPerL,
    tankLiters: defaults.tankLiters,
    costPerKmExtra: defaults.costPerKmExtra,
    fixedCostPerTrip: 20,
    driverCostPerHour: 22,
    odometerKm: 0,
    notes: '',
    revisionDue: '',
    insuranceDue: '',
  }
}

export interface VehicleFormState {
  draft: VehicleDraft
  set: <K extends keyof VehicleDraft>(key: K, value: VehicleDraft[K]) => void
  changeType: (typeId: VehicleTypeId) => void
  errors: Partial<Record<keyof VehicleDraft, string>>
  /**
   * Restituisce il primo campo non valido, oppure `null` se il form è a posto. Non un semplice
   * booleano: chi salva deve sapere *dove* sta l'errore, perché il messaggio potrebbe trovarsi
   * su una scheda che in quel momento non è nemmeno montata.
   */
  validate: () => keyof VehicleDraft | null
}

/**
 * Stato del form mezzo. Cambiando tipologia si riapplicano i valori predefiniti ai soli
 * campi tecnici: quelli già compilati a mano dall'utente non vengono sovrascritti.
 */
export function useVehicleForm(initial?: Vehicle | null): VehicleFormState {
  const [draft, setDraft] = useState<VehicleDraft>(() =>
    initial ? toDraft(initial) : emptyDraft(),
  )
  const [errors, setErrors] = useState<Partial<Record<keyof VehicleDraft, string>>>({})
  const [touchedTechnical, setTouchedTechnical] = useState(false)

  useEffect(() => {
    setDraft(initial ? toDraft(initial) : emptyDraft())
    setErrors({})
    setTouchedTechnical(Boolean(initial))
  }, [initial])

  const set: VehicleFormState['set'] = (key, value) => {
    if (TECHNICAL_KEYS.includes(key as string)) setTouchedTechnical(true)
    setDraft((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const changeType = (typeId: VehicleTypeId) => {
    const defaults = vehicleType(typeId).defaults
    setDraft((current) => ({
      ...current,
      typeId,
      ...(touchedTechnical
        ? {}
        : {
            lengthM: defaults.lengthM,
            widthM: defaults.widthM,
            heightM: defaults.heightM,
            grossWeightT: defaults.grossWeightT,
            axles: defaults.axles,
            capacityKg: defaults.capacityKg,
            capacityM3: defaults.capacityM3,
            consumptionKmPerL: defaults.consumptionKmPerL,
            tankLiters: defaults.tankLiters,
            costPerKmExtra: defaults.costPerKmExtra,
            fuelType: defaults.fuelType,
          }),
    }))
  }

  const validate = () => {
    const next: Partial<Record<keyof VehicleDraft, string>> = {}
    if (!draft.name.trim()) next.name = 'Il nome è obbligatorio'
    if (draft.consumptionKmPerL <= 0) next.consumptionKmPerL = 'Il consumo deve essere maggiore di zero'
    if (draft.capacityKg < 0) next.capacityKg = 'La portata non può essere negativa'
    if (draft.heightM <= 0) next.heightM = 'L\'altezza serve per il calcolo del percorso'
    setErrors(next)
    const [firstInvalid] = Object.keys(next) as (keyof VehicleDraft)[]
    return firstInvalid ?? null
  }

  return { draft, set, changeType, errors, validate }
}

const TECHNICAL_KEYS = [
  'lengthM', 'widthM', 'heightM', 'grossWeightT', 'axles',
  'capacityKg', 'capacityM3', 'consumptionKmPerL', 'tankLiters', 'costPerKmExtra',
]

function toDraft(vehicle: Vehicle): VehicleDraft {
  const { id: _id, companyId: _companyId, createdAt: _createdAt, updatedAt: _updatedAt, ...rest } = vehicle
  return rest
}
