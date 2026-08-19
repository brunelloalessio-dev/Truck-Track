import { useMemo } from 'react'
import {
  useActiveCompanyId,
  useCompanySettings,
  useCompanyRoutes,
  useCompanyStops,
  useFuelPrices,
  useTrips,
  useVehicles,
} from '@/app/data'
import { summarizeTrip, type PricingContext, type TripSummary } from '@/features/reports/analytics'

export interface TripSummariesResult {
  summaries: TripSummary[]
  companyId?: string
  /** Le stesse tariffe e prezzi usati per i riepiloghi: chi ne calcola altri non li rilegge. */
  pricing: PricingContext
}

/** Riepilogo di tutti i viaggi della company attiva, con distanze e costi già calcolati. */
export function useTripSummaries(): TripSummariesResult {
  const companyId = useActiveCompanyId()
  const trips = useTrips(companyId)
  const routes = useCompanyRoutes(companyId)
  // Archiviati compresi: vedi `useReportData`. Un riepilogo di viaggio è un conto, non una scelta.
  const vehicles = useVehicles(companyId, { includeArchived: true })
  const stops = useCompanyStops(companyId)
  const rates = useCompanySettings(companyId)
  const fuelPrices = useFuelPrices(companyId)

  // Le due letture si uniscono qui una volta sola: ricostruire l'oggetto dentro la `map` lo
  // ricreerebbe per ogni viaggio, e ricostruirlo fuori dalla `useMemo` la invaliderebbe a ogni
  // render — che su otto mesi di viaggi si vede.
  const pricing = useMemo<PricingContext>(() => ({ rates, fuelPrices }), [rates, fuelPrices])

  const summaries = useMemo(
    () => trips.map((trip) => summarizeTrip(trip, routes, vehicles, stops, pricing)),
    [trips, routes, vehicles, stops, pricing],
  )

  return { summaries, companyId, pricing }
}
