import { useMemo } from 'react'
import {
  useActiveCompany,
  useActiveCompanyId,
  useCompanySettings,
  useCompanyRoutes,
  useCompanyStops,
  useFuelPrices,
  useTrips,
  useVehicles,
} from '@/app/data'
import { summarizeTrip, type TripSummary } from '@/features/reports/analytics'
import { activeCostItems } from '@/services/costs'
import type { PricingContext } from '@/entities/pricing'
import { memoize, refTag } from '@/services/reportCache'

export interface TripSummariesResult {
  summaries: TripSummary[]
  companyId?: string
  /** Le stesse tariffe e prezzi usati per i riepiloghi: chi ne calcola altri non li rilegge. */
  pricing: PricingContext
}

/** Riepilogo di tutti i viaggi della company attiva, con distanze e costi già calcolati. */
export function useTripSummaries(): TripSummariesResult {
  const companyId = useActiveCompanyId()
  const company = useActiveCompany()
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
  // Le voci attive scendono dalla **specie del titolare**: un garage non paga il costo fisso di
  // missione né l'autista. Finché la specie non è nota si vale il caso aziendale, che è il
  // comportamento di sempre — non un numero provvisorio diverso da quello definitivo.
  const activeItems = activeCostItems(company?.kind ?? 'business')
  const pricing = useMemo<PricingContext>(
    () => ({ rates, fuelPrices, activeItems }),
    [rates, fuelPrices, activeItems],
  )

  // Il riepilogo di ogni viaggio passa dalla cache dei report — [D38](../../../docs/work-plan/00-decisioni-tecniche.md):
  // finché `routes`, `vehicles`, `stops` e `pricing` restano lo stesso riferimento (nessuna
  // scrittura li ha toccati), un viaggio già riepilogato non si ricalcola. Il beneficio si vede
  // quando i filtri dei report cambiano la finestra di viaggi mostrata sugli stessi dati sotto.
  const summaries = useMemo(() => {
    const routesTag = refTag(routes)
    const vehiclesTag = refTag(vehicles)
    const stopsTag = refTag(stops)
    const pricingTag = refTag(pricing)
    return trips.map((trip) =>
      memoize(['tripSummary', trip.id, routesTag, vehiclesTag, stopsTag, pricingTag], () =>
        summarizeTrip(trip, routes, vehicles, stops, pricing),
      ),
    )
  }, [trips, routes, vehicles, stops, pricing])

  return { summaries, companyId, pricing }
}
