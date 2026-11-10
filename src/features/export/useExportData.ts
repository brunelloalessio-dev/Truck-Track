import { useMemo } from 'react'
import {
  useActiveCostItems,
  useCompany,
  useCompanySettings,
  useDepots,
  useFuelPrices,
  useRoutes,
  useStops,
  useTrip,
  useVehicles,
} from '@/app/data'
import { useDrivers } from '@/app/maintenanceData'
import { buildExportBase, type ExportBase } from '@/services/export/buildExportInput'

/**
 * Il viaggio come i generatori lo vogliono, **senza l'istante**: `generatedAt` lo mette chi
 * esporta, al momento del clic (`withInstant`), così un file non porta l'ora di quando la pagina è
 * stata aperta.
 *
 * Legge con gli stessi hook del pianificatore ma **non monta `useTripPlanner`**, che ricalcola il
 * percorso da solo — vedi `buildExportBase`. `undefined` finché il viaggio o il titolare non sono
 * stati letti.
 */
export function useExportData(tripId?: string): ExportBase | undefined {
  const trip = useTrip(tripId)
  const companyId = trip?.companyId
  const company = useCompany(companyId)
  const stops = useStops(tripId)
  const depots = useDepots(companyId, { includeArchived: true })
  const vehicles = useVehicles(companyId, { includeArchived: true })
  const drivers = useDrivers(companyId, { includeArchived: true })
  const routes = useRoutes(tripId)
  const rates = useCompanySettings(companyId)
  const fuelPrices = useFuelPrices(companyId)
  const activeItems = useActiveCostItems(companyId)

  return useMemo(() => {
    if (!trip || !company) return undefined
    return buildExportBase({
      company,
      trip,
      stops,
      depots,
      vehicles,
      drivers,
      routes,
      rates,
      fuelPrices,
      activeItems,
    })
  }, [trip, company, stops, depots, vehicles, drivers, routes, rates, fuelPrices, activeItems])
}
