import { groupStopsByVehicle } from '@/services/assignmentCheck'
import { computeCost, emptyCost } from '@/services/costs'
import { sumServiceMinutes } from '@/services/vehicleCosts'
import type { Company } from '@/entities/company'
import type { Driver } from '@/entities/maintenance'
import type { ActiveCostItems, CompanySettings, FuelPrice } from '@/entities/pricing'
import type { Depot, IsoDate, Stop, Trip, Vehicle, VehicleRoute } from '@/entities/types'
import type { TripExportInput, TripExportPart } from './types'

/**
 * Ciò che serve per esportare un viaggio, **letto così com'è** dall'archivio: nessun calcolo fatto.
 * Archiviati compresi — mezzi, sedi e autisti: un viaggio dell'anno scorso il cui mezzo è stato
 * venduto non deve perdere percorso e costo, [D26].
 */
export interface ExportSource {
  company: Company
  trip: Trip
  stops: Stop[]
  depots: Depot[]
  vehicles: Vehicle[]
  drivers: Driver[]
  routes: VehicleRoute[]
  rates: CompanySettings
  fuelPrices: FuelPrice[]
  activeItems: ActiveCostItems
}

/** L'input dei generatori **senza l'istante**: quello lo mette chi esporta, al momento del clic. */
export type ExportBase = Omit<TripExportInput, 'generatedAt'>

/**
 * Compone l'input dei generatori **con le stesse regole di `useTripPlanner`**: gruppi per mezzo di
 * `groupStopsByVehicle`, costo di `computeCost` alla **data del viaggio** e con le voci attive del
 * titolare ([D33], [D39]), sede ripiegata sulla prima se quella del viaggio non si trova.
 *
 * **È una seconda copia di quella composizione, ed è dichiarato.** `useTripPlanner` non si può
 * montare due volte: ha un effetto che ricalcola il percorso da solo, e due istanze lo
 * lanciavano in parallelo. Se una delle due cambia, cambia anche l'altra: il test copre i casi che
 * le distinguono (mezzo senza percorso, tappe rimaste su un mezzo uscito, sede da ripiegare).
 */
export function buildExportBase(source: ExportSource): ExportBase {
  const { company, trip, stops, depots, vehicles, drivers, routes } = source
  const groups = groupStopsByVehicle(stops, { vehicleIds: trip.vehicleIds })

  const parts: TripExportPart[] = trip.vehicleIds
    .map((id) => vehicles.find((vehicle) => vehicle.id === id))
    .filter((vehicle): vehicle is Vehicle => vehicle !== undefined)
    .map((vehicle) => {
      const own = groups.byVehicle.get(vehicle.id) ?? []
      const route = routes.find((item) => item.vehicleId === vehicle.id)
      const driver = drivers.find((item) => item.id === vehicle.driverId)
      return {
        vehicle,
        driver: driver === undefined ? undefined : { id: driver.id, name: driver.name },
        stops: own,
        route,
        cost: route
          ? computeCost({
              vehicle,
              rates: source.rates,
              fuelPrices: source.fuelPrices,
              activeItems: source.activeItems,
              date: trip.date,
              distanceM: route.distanceM,
              durationS: route.durationS,
              serviceMinutes: sumServiceMinutes(own),
            })
          : emptyCost(),
      }
    })

  return {
    company: { id: company.id, name: company.name, kind: company.kind },
    trip,
    depot: depots.find((item) => item.id === trip.depotId) ?? depots[0],
    parts,
    unassignedStops: [...groups.unassigned, ...groups.orphans],
    activeItems: source.activeItems,
  }
}

/**
 * Aggiunge l'istante dell'esportazione. **È l'unico punto in cui si legge l'orologio**: i
 * generatori ricevono `generatedAt` e non lo leggono mai, così lo stesso input dà lo stesso file.
 */
export function withInstant(base: ExportBase, now: Date = new Date()): TripExportInput {
  const generatedAt: IsoDate = now.toISOString()
  return { ...base, generatedAt }
}
