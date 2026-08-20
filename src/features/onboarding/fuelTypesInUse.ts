import { FUEL_TYPES } from '@/db/repositories'
import type { FuelType, Vehicle } from '@/entities/types'

/** Quel poco di un mezzo che serve a sapere che cosa compra alla pompa. */
export type Fuelled = Pick<Vehicle, 'fuelType' | 'powertrain'>

/**
 * Quali carburanti la flotta compra davvero.
 *
 * Serve al passo dei prezzi: chiedere tutti e cinque i prezzi a chi ha un'auto sola è chiedere
 * quattro numeri che nessuno userà, e la schermata delle impostazioni lo fa già per chi vuole
 * tenerli tutti.
 *
 * **Un `new Set(v.map(v => v.fuelType))` sbaglia, ed è il motivo per cui questa funzione esiste.**
 * `FuelType` dice che cosa si **compra**, `Powertrain` come il mezzo si **muove**: un plug-in a
 * gasolio è `fuelType: 'diesel'` con `powertrain: 'plugin_hybrid'`, e alla presa ci va davvero —
 * quindi porta dentro anche `'electric'`. Un `'hybrid'` no: non si ricarica dalla rete, e la sua
 * corrente viene tutta dal carburante che ha già dichiarato.
 *
 * L'ordine è quello di `FUEL_TYPES`, che è l'ordine con cui i prezzi compaiono ovunque: una
 * schermata che li mostrasse nell'ordine di creazione dei mezzi cambierebbe disposizione a ogni
 * mezzo aggiunto.
 */
export function fuelTypesInUse(vehicles: readonly Fuelled[]): FuelType[] {
  const used = new Set<FuelType>()
  for (const vehicle of vehicles) {
    used.add(vehicle.fuelType)
    if (vehicle.powertrain === 'plugin_hybrid') used.add('electric')
  }
  return FUEL_TYPES.filter((fuelType) => used.has(fuelType))
}
