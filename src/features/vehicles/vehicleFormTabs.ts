import type { VehicleDraft } from './useVehicleForm'

export type VehicleFormTab = 'identity' | 'technical' | 'costs'

const TECHNICAL_FIELDS = new Set<keyof VehicleDraft>([
  'lengthM',
  'widthM',
  'heightM',
  'grossWeightT',
  'axles',
  'hazmat',
  'capacityKg',
  'capacityM3',
  'capacityPallets',
  'emptyWeightKg',
  'powertrain',
  'fuelType',
  'consumptionKmPerL',
  'consumptionKwhPer100Km',
  'electricRangeKm',
  'tankLiters',
  // I tre campi del blocco 9 vivono accanto ai consumi dichiarati, in «Dati tecnici». Senza
  // questa riga finirebbero d'ufficio su 'identity' — è il ramo di ripiego di `tabOfField` — e
  // il salto sull'errore aprirebbe la scheda sbagliata, cioè una scheda dove il messaggio non
  // c'è: esattamente il silenzio che questa mappa esiste per togliere.
  'batteryCapacityKwh',
  'actualConsumptionKmPerL',
  'actualConsumptionKwhPer100Km',
])

const COST_FIELDS = new Set<keyof VehicleDraft>([
  'costPerKmExtra',
  'fixedCostPerTrip',
  'driverCostPerHour',
  // `revisionDue` e `insuranceDue` non sono più campi del mezzo: sono `MaintenanceSchedule` — D23.
  'notes',
])

/**
 * In quale scheda del form vive un campo.
 *
 * Serve a portare l'utente sull'errore: le schede non attive vengono smontate, quindi un
 * messaggio di validazione su una scheda chiusa non viene reso da nessuna parte e il pulsante
 * di salvataggio sembra semplicemente non funzionare.
 */
export function tabOfField(field: keyof VehicleDraft): VehicleFormTab {
  if (TECHNICAL_FIELDS.has(field)) return 'technical'
  if (COST_FIELDS.has(field)) return 'costs'
  return 'identity'
}

const TABS: readonly VehicleFormTab[] = ['identity', 'technical', 'costs']

/** Le schede parlano in stringhe: qui si verifica che la stringa sia davvero una scheda. */
export function isVehicleFormTab(value: string): value is VehicleFormTab {
  return (TABS as readonly string[]).includes(value)
}
