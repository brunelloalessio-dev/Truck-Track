import { vehicleType } from '@/entities/vehicleTypes'
import { num, weight } from '@/lib/format'
import type { Stop, ID, Vehicle } from '@/entities/types'

/**
 * **I vincoli di una ripartizione, e il modo in cui si spiegano a chi legge.**
 *
 * Stanno in un file proprio perché li usano in due: `assignment.ts` per **decidere** dove va una
 * tappa, e `assignmentCheck.ts` per **riverificare** dove è finita. Scritti due volte
 * divergerebbero alla prima correzione, e le due schermate direbbero cose diverse della stessa
 * tappa — che è esattamente il difetto che il blocco 5 ha tolto ai costi.
 */

/** La tappa che nessun mezzo può prendere, e il motivo detto all'utente invece che taciuto. */
export interface UnassignedStop {
  stopId: ID
  reason: string
}

/**
 * **Il terzo canale**: la tappa è stata assegnata, ma una delle verifiche non si è potuta eseguire.
 *
 * Oggi ne esiste un caso solo, ed è quello che
 * [D24](../../docs/work-plan/00-decisioni-tecniche.md) ha deciso: la tappa dichiara i bancali e il
 * mezzo no. Rifiutare l'assegnazione renderebbe inutilizzabile metà flotta appena qualcuno compila
 * un campo facoltativo; assegnare in silenzio lascerebbe credere che una verifica sia avvenuta.
 * Perciò si assegna **e si segnala**, e la segnalazione ha bisogno di un posto dove passare: se non
 * esistesse qui, finirebbe per non essere mostrata da nessuna parte.
 */
export interface UnverifiedAssignment {
  stopId: ID
  vehicleId: ID
  reason: string
}

/** Perché un mezzo non può prendere questa tappa. `null` = può. */
export type Blocker = 'type' | 'kg' | 'm3' | 'pallets'

/** Quanto un mezzo si è già caricato: le tre dimensioni che i vincoli confrontano. */
export interface VehicleLoad {
  loadKg: number
  loadM3: number
  loadPallets: number
}

/**
 * Il peso supera la portata del mezzo? **Il vincolo sulla portata è questo e uno solo**: lo usano
 * `blockerFor` (ripartizione e riverifica) e il confronto col vettore (Step 19), che esclude dal
 * «più economico» il mezzo che non porta il peso. Un peso pari alla portata ci sta.
 */
export function exceedsCapacity(vehicle: Pick<Vehicle, 'capacityKg'>, weightKg: number): boolean {
  return weightKg > vehicle.capacityKg
}

/**
 * **La capacità si verifica sulla somma delle tappe, e non è un'approssimazione da correggere.**
 *
 * Il committente ha deciso il 19 agosto 2026 che una tappa è sempre una consegna e mai un ritiro
 * ([D24](../../docs/work-plan/00-decisioni-tecniche.md)): il giro classico carica tutto alla sede,
 * scarica lungo la strada e rientra. Se il carico non fa che diminuire, il picco è alla partenza ed
 * è **esattamente la somma delle consegne** — cioè ciò che queste righe controllano. Il limite
 * dichiarato è che «generalmente» non è «mai»: il giorno in cui comparisse un ritiro il vincolo
 * diventerebbe il massimo lungo la sequenza invece della somma finale, e sarebbe un cambiamento
 * deciso, non la correzione di un difetto.
 *
 * **I bancali sono la terza dimensione, e si applica solo quando entrambi i lati hanno il dato.**
 * Quando ce l'ha solo la tappa non vincola nulla e produce una segnalazione: vedi
 * `UnverifiedAssignment`. Quando ce l'ha solo il mezzo non c'è niente da confrontare.
 */
export function blockerFor(stop: Stop, vehicle: Vehicle, load: VehicleLoad): Blocker | null {
  if (stop.requiredTypeId && vehicle.typeId !== stop.requiredTypeId) return 'type'
  if (exceedsCapacity(vehicle, load.loadKg + stop.demandKg)) return 'kg'
  if (load.loadM3 + stop.demandM3 > vehicle.capacityM3) return 'm3'
  if (
    stop.demandPallets !== undefined &&
    vehicle.capacityPallets !== undefined &&
    load.loadPallets + stop.demandPallets > vehicle.capacityPallets
  ) {
    return 'pallets'
  }
  return null
}

/**
 * La verifica che non si è potuta eseguire, se questo mezzo prende questa tappa.
 *
 * **La frase è una sola**, e la scrivono in due: la proposta della ripartizione e la riverifica di
 * ciò che è in archivio. Due frasi per lo stesso fatto sarebbero divergenti alla prima correzione,
 * e l'utente le vedrebbe entrambe nella stessa sessione.
 */
export function unverifiedFor(stop: Stop, vehicle: Vehicle): UnverifiedAssignment | null {
  if (stop.demandPallets === undefined || vehicle.capacityPallets !== undefined) return null
  return {
    stopId: stop.id,
    vehicleId: vehicle.id,
    reason: `«${stop.label}» chiede ${num(stop.demandPallets)} posti a pavimento e «${vehicle.name}» non dichiara quanti ne ha`,
  }
}

/**
 * Perché nessuno può prenderla, detto nel modo più utile possibile.
 *
 * Le due risposte non sono la stessa cosa per chi legge: **«nessun mezzo è abbastanza grande»** si
 * risolve comprando o dividendo la consegna, **«sono tutti pieni»** si risolve aggiungendo un mezzo
 * alla ripartizione. Distinguerle costa un secondo giro sui mezzi vuoti.
 */
export function unassignedReason(stop: Stop, vehicles: Vehicle[]): string {
  if (vehicles.length === 0) return 'Nessun mezzo incluso nella ripartizione'

  const required = stop.requiredTypeId
  const typed = required ? vehicles.filter((vehicle) => vehicle.typeId === required) : vehicles
  if (required && typed.length === 0) {
    return `Nessun mezzo della tipologia richiesta (${vehicleType(required).label})`
  }

  const missing: string[] = []
  if (typed.every((vehicle) => stop.demandKg > vehicle.capacityKg)) {
    missing.push(weight(stop.demandKg))
  }
  if (typed.every((vehicle) => stop.demandM3 > vehicle.capacityM3)) {
    missing.push(`${num(stop.demandM3, 1)} m³`)
  }
  const pallets = stop.demandPallets
  if (
    pallets !== undefined &&
    typed.every((v) => v.capacityPallets !== undefined && pallets > v.capacityPallets)
  ) {
    missing.push(`${num(pallets)} posti a pavimento`)
  }

  if (missing.length > 0) {
    return `Nessun mezzo abbastanza capiente: la tappa chiede ${missing.join(', ')}`
  }
  return 'I mezzi compatibili sono già carichi al limite'
}
