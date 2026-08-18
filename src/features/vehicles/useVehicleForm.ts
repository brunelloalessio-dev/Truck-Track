import { useEffect, useRef } from 'react'
import { useForm, type UseFormReturn } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { vehicleType } from '@/entities/vehicleTypes'
import { vehicleDraftSchema, type VehicleDraft } from './vehicleFormSchema'
import type { Vehicle, VehicleTypeId } from '@/entities/types'

export type { VehicleDraft }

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

/** I campi che la scelta della tipologia riscrive, quando l'utente non li ha ancora toccati. */
const TECHNICAL_KEYS = [
  'lengthM',
  'widthM',
  'heightM',
  'grossWeightT',
  'axles',
  'capacityKg',
  'capacityM3',
  'consumptionKmPerL',
  'tankLiters',
  'costPerKmExtra',
  'fuelType',
] as const satisfies readonly (keyof VehicleDraft)[]

export interface VehicleFormApi extends UseFormReturn<VehicleDraft, unknown, VehicleDraft> {
  changeType: (typeId: VehicleTypeId) => void
}

/**
 * Stato del form mezzo.
 *
 * La validazione arriva dallo stesso schema del dominio, così le regole non vivono in due posti
 * che possono divergere: quello che il form rifiuta è esattamente quello che il database
 * rifiuterebbe.
 *
 * Cambiando tipologia si riapplicano i valori predefiniti ai soli campi tecnici, e solo finché
 * l'utente non li ha toccati a mano: chi ha corretto l'altezza del proprio mezzo non se la vede
 * sovrascrivere scegliendo un'altra tipologia.
 */
export function useVehicleForm(initial?: Vehicle | null): VehicleFormApi {
  const form = useForm<VehicleDraft, unknown, VehicleDraft>({
    resolver: zodResolver(vehicleDraftSchema),
    defaultValues: initial ? toDraft(initial) : emptyDraft(),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  })

  const touchedTechnical = useRef(Boolean(initial))

  useEffect(() => {
    form.reset(initial ? toDraft(initial) : emptyDraft())
    touchedTechnical.current = Boolean(initial)
  }, [initial, form])

  // `dirtyFields` è la fonte giusta: dice quali campi ha davvero modificato la persona, e non si
  // sporca quando è `changeType` a riscriverli, perché lì si passa `shouldDirty: false`.
  const changeType = (typeId: VehicleTypeId) => {
    form.setValue('typeId', typeId, { shouldDirty: true })
    const dirty = form.formState.dirtyFields
    if (TECHNICAL_KEYS.some((key) => dirty[key])) touchedTechnical.current = true
    if (touchedTechnical.current) return

    const defaults = vehicleType(typeId).defaults
    for (const key of TECHNICAL_KEYS) {
      form.setValue(key, defaults[key], { shouldDirty: false })
    }
  }

  return Object.assign(form, { changeType })
}

function toDraft(vehicle: Vehicle): VehicleDraft {
  const { id: _id, companyId: _companyId, createdAt: _createdAt, updatedAt: _updatedAt, ...rest } = vehicle
  return rest
}
