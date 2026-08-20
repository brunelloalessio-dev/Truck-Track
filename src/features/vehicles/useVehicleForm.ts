import { useEffect, useRef } from 'react'
import { useForm, type UseFormReturn } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { vehicleType } from '@/entities/vehicleTypes'
import { vehicleDraftSchema, type VehicleDraft } from './vehicleFormSchema'
import type { Vehicle, VehicleTypeId } from '@/entities/types'

export type { VehicleDraft }

function emptyDraft(typeId: VehicleTypeId = 'van'): VehicleDraft {
  const defaults = vehicleType(typeId).defaults
  return {
    name: '',
    plate: '',
    typeId,
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    status: 'active',
    driverId: '',
    depotId: '',
    chassisNumber: '',
    emptyWeightKg: null,
    lengthM: defaults.lengthM,
    widthM: defaults.widthM,
    heightM: defaults.heightM,
    grossWeightT: defaults.grossWeightT,
    axles: defaults.axles,
    hazmat: false,
    capacityKg: defaults.capacityKg,
    capacityM3: defaults.capacityM3,
    // Nessun predefinito di catalogo per i bancali, e non è una dimenticanza: un predefinito lo
    // renderebbe sempre presente, cioè il contrario di ciò che «opzionale» significa qui.
    capacityPallets: null,
    /*
     * **La motorizzazione non è un predefinito di tipologia**, e non compare fra i
     * `TECHNICAL_KEYS` qui sotto: un furgone può essere a gasolio o elettrico, e cambiando
     * tipologia non si sta dicendo niente su come il mezzo si muove. Nasce `combustion` perché è
     * ciò che quasi ogni mezzo di una flotta è, e perché è la scelta che non aggiunge campi.
     */
    powertrain: 'combustion',
    fuelType: defaults.fuelType,
    consumptionKmPerL: defaults.consumptionKmPerL,
    consumptionKwhPer100Km: null,
    electricRangeKm: null,
    tankLiters: defaults.tankLiters,
    // Nessun predefinito di catalogo per i tre campi del blocco 9, e per il motivo dei bancali: il
    // consumo **misurato** è per definizione qualcosa che solo chi tiene i pieni sa, e la capacità
    // della batteria sta sul libretto di quel mezzo, non sulla tipologia.
    batteryCapacityKwh: null,
    actualConsumptionKmPerL: null,
    actualConsumptionKwhPer100Km: null,
    costPerKmExtra: defaults.costPerKmExtra,
    fixedCostPerTrip: 20,
    driverCostPerHour: 22,
    odometerKm: 0,
    notes: '',
    // Le due scadenze non sono più campi del mezzo: si creano dalla zona manutenzione, dove hanno
    // una storia e un importo — [D23](../../../docs/work-plan/00-decisioni-tecniche.md).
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
export function useVehicleForm(initial?: Vehicle | null, open = true): VehicleFormApi {
  const form = useForm<VehicleDraft, unknown, VehicleDraft>({
    resolver: zodResolver(vehicleDraftSchema),
    defaultValues: initial ? toDraft(initial) : emptyDraft(),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  })

  const touchedTechnical = useRef(Boolean(initial))

  // Il reset dipende anche dall'apertura, non solo dal mezzo: il dialogo resta montato da chiuso,
  // quindi annullando e riaprendo lo stesso mezzo l'identità di `initial` non cambia e senza
  // questo il form ripartirebbe con dentro le modifiche appena scartate. Chi poi salvasse un
  // altro campo scriverebbe anche quelle, senza essersene accorto.
  useEffect(() => {
    if (!open) return
    form.reset(initial ? toDraft(initial) : emptyDraft())
    touchedTechnical.current = Boolean(initial)
  }, [initial, open, form])

  /*
   * Si guarda `touchedFields` e non `dirtyFields`, e la differenza è sostanziale.
   *
   * `dirtyFields` confronta con i valori di partenza del form, che `changeType` non aggiorna: dopo
   * un cambio di tipologia un campo riportato a mano al valore mostrato risulterebbe comunque
   * modificato, e da lì in poi nessun predefinito verrebbe più applicato, in silenzio.
   * `touchedFields` risponde invece alla domanda giusta — questo campo l'ha toccato una persona? —
   * e `setValue` non lo sporca, perché non è un'interazione.
   *
   * In modifica si parte già come "toccato": i valori di un mezzo che esiste sono quelli veri, e
   * cambiarne la tipologia non deve riscriverli.
   */
  const changeType = (typeId: VehicleTypeId) => {
    form.setValue('typeId', typeId, { shouldDirty: true })
    const touched = form.formState.touchedFields
    if (TECHNICAL_KEYS.some((key) => touched[key])) touchedTechnical.current = true
    if (touchedTechnical.current) return

    const defaults = vehicleType(typeId).defaults
    for (const key of TECHNICAL_KEYS) {
      form.setValue(key, defaults[key], { shouldDirty: false })
    }
  }

  return Object.assign(form, { changeType })
}

function toDraft(vehicle: Vehicle): VehicleDraft {
  const {
    id: _id,
    companyId: _companyId,
    createdAt: _createdAt,
    updatedAt: _updatedAt,
    archivedAt: _archivedAt,
    ...rest
  } = vehicle
  // Un campo assente in archivio è un campo **vuoto** nel form, non uno zero: `undefined` non è
  // un valore che un controllo possa mostrare, e `0` sarebbe un'informazione che nessuno ha dato.
  // Sul riferimento all'autista vale lo stesso, con la stringa vuota al posto dello zero: è il
  // valore che un `<select>` usa per «nessuno».
  return {
    ...rest,
    capacityPallets: vehicle.capacityPallets ?? null,
    consumptionKwhPer100Km: vehicle.consumptionKwhPer100Km ?? null,
    electricRangeKm: vehicle.electricRangeKm ?? null,
    driverId: vehicle.driverId ?? '',
    depotId: vehicle.depotId ?? '',
    chassisNumber: vehicle.chassisNumber ?? '',
    emptyWeightKg: vehicle.emptyWeightKg ?? null,
    batteryCapacityKwh: vehicle.batteryCapacityKwh ?? null,
    actualConsumptionKmPerL: vehicle.actualConsumptionKmPerL ?? null,
    actualConsumptionKwhPer100Km: vehicle.actualConsumptionKwhPer100Km ?? null,
  }
}
