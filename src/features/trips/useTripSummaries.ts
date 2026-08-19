import { useMemo } from 'react'
import {
  useActiveCompanyId,
  useCompanyRoutes,
  useCompanyStops,
  useSettings,
  useTrips,
  useVehicles,
} from '@/app/data'
import { summarizeTrip, type TripSummary } from '@/features/reports/analytics'

export interface TripSummariesResult {
  summaries: TripSummary[]
  companyId?: string
}

/** Riepilogo di tutti i viaggi della company attiva, con distanze e costi già calcolati. */
export function useTripSummaries(): TripSummariesResult {
  const companyId = useActiveCompanyId()
  const trips = useTrips(companyId)
  const routes = useCompanyRoutes(companyId)
  // Archiviati compresi: vedi `useReportData`. Un riepilogo di viaggio è un conto, non una scelta.
  const vehicles = useVehicles(companyId, { includeArchived: true })
  const stops = useCompanyStops(companyId)
  const settings = useSettings()

  const summaries = useMemo(
    () => trips.map((trip) => summarizeTrip(trip, routes, vehicles, stops, settings)),
    [trips, routes, vehicles, stops, settings],
  )

  return { summaries, companyId }
}
