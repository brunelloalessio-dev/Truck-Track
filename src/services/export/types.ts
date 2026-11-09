import type { CompanyKind } from '@/entities/company'
import type { ActiveCostItems, CostBreakdown } from '@/entities/pricing'
import type { Depot, ID, IsoDate, Stop, Trip, Vehicle, VehicleRoute } from '@/entities/types'

/**
 * I tipi dell'esportazione. **Ciò che i generatori ricevono, già calcolato.**
 *
 * I generatori di `src/services/export/` sono funzioni pure: niente React, niente Dexie, niente
 * hook, e **niente calcolo dei costi**. Chi esporta — oggi nessuno, domani il menu «Esporta» del
 * pianificatore — ha già in mano ciò che la schermata mostra (`useTripPlanner`: le tappe di ogni
 * mezzo, il suo percorso, il suo costo), e lo passa qui così com'è. È l'unico modo in cui un numero
 * esportato non può divergere da quello a video: il generatore non ha una formula propria che
 * possa differire.
 */

/** L'autista come l'esportazione lo conosce: `Driver` porta patente e contatti, qui non servono. */
export interface ExportDriver {
  id: ID
  name: string
}

/** Il titolare, ridotto a ciò che un file esportato deve dire: chi è e di che specie. */
export interface ExportCompany {
  id: ID
  name: string
  kind: CompanyKind
}

/** Il giro di **un** mezzo dentro il viaggio. Corrisponde a `TripVehicle` di `useTripPlanner`. */
export interface TripExportPart {
  vehicle: Vehicle
  /** Il nome dell'autista, risolto da chi chiama a partire da `vehicle.driverId`. */
  driver?: ExportDriver
  /** Le tappe del mezzo, **nell'ordine in cui le percorre**. */
  stops: Stop[]
  /** L'ultimo percorso calcolato: può non descrivere più le tappe — vedi `currentRoute`. */
  route?: VehicleRoute
  /** Il costo come lo calcola `computeCost` alla **data del viaggio** e con le voci attive. */
  cost: CostBreakdown
}

export interface TripExportInput {
  company: ExportCompany
  trip: Trip
  /**
   * La sede **che il pianificatore sta mostrando**, non quella che il viaggio dichiara: se la sede
   * del viaggio non si trova, il pianificatore ripiega sulla prima — `useTripPlanner` — e il
   * percorso è stato calcolato partendo da lì. Una sede diversa da `trip.depotId` si esporta
   * come punto di partenza, ma nel file JSON non diventa la sede del viaggio.
   */
  depot?: Depot
  parts: TripExportPart[]
  /**
   * Le tappe **senza un mezzo valido**: quelle non assegnate **e** quelle rimaste su un mezzo uscito
   * dal viaggio, che il pianificatore unisce in un elenco solo (`TripPlannerPage`). Chi le lasciasse
   * fuori le vedrebbe sparire dal file senza che nessuno lo dica.
   */
  unassignedStops: Stop[]
  /** Le voci di costo che il titolare paga, quelle con cui `part.cost` è stato calcolato. */
  activeItems: ActiveCostItems
  /**
   * Il momento dell'esportazione, ISO 8601, **iniettato da chi chiama**: i generatori non leggono
   * mai l'orologio, così lo stesso input dà sempre lo stesso file e i test non hanno bisogno di
   * fissare l'ora.
   */
  generatedAt: IsoDate
}
