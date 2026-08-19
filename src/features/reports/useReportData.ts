import { useMemo } from 'react'
import { useCompanyRoutes, useCompanyStops, useSettings, useVehicles } from '@/app/data'
import { useTripSummaries } from '@/features/trips/useTripSummaries'
import {
  monthlySeries,
  topStops,
  vehicleUsage,
  weekdayDistribution,
  type MonthlyPoint,
  type StopFrequency,
  type TripSummary,
  type VehicleUsage,
  type WeekdayPoint,
} from './analytics'

export interface ReportData {
  summaries: TripSummary[]
  monthly: MonthlyPoint[]
  usage: VehicleUsage[]
  stops: StopFrequency[]
  weekdays: WeekdayPoint[]
  totals: { cost: number; km: number; trips: number; deliveries: number; costPerDelivery: number }
  deltaCost: number
}

/** Tutti gli aggregati della sezione report, calcolati una volta sola. */
export function useReportData(months = 8): ReportData {
  const { summaries, companyId } = useTripSummaries()
  const routes = useCompanyRoutes(companyId)
  const stops = useCompanyStops(companyId)
  /*
   * **Archiviati compresi**, e non è una svista: un mezzo venduto ha percorso chilometri veri e
   * speso euro veri nei mesi passati. Senza di lui `summarizeTrip` prende il ramo `emptyCost()` e
   * quei mesi si riscrivono all'indietro — misurato: 4.585 € e 6.808 km spariti su otto mesi.
   * Si filtra dove un mezzo si sceglie, non dove si conta — [D26].
   */
  const vehicles = useVehicles(companyId, { includeArchived: true })
  const settings = useSettings()

  return useMemo(() => {
    const monthly = monthlySeries(summaries, months)
    const totals = summaries.reduce(
      (acc, summary) => ({
        cost: acc.cost + summary.cost.total,
        km: acc.km + summary.distanceM / 1000,
        trips: acc.trips + 1,
        deliveries: acc.deliveries + summary.stopCount,
        costPerDelivery: 0,
      }),
      { cost: 0, km: 0, trips: 0, deliveries: 0, costPerDelivery: 0 },
    )
    totals.costPerDelivery = totals.deliveries > 0 ? totals.cost / totals.deliveries : 0

    const current = monthly.at(-1)?.costo ?? 0
    const previous = monthly.at(-2)?.costo ?? 0
    const deltaCost = previous > 0 ? (current - previous) / previous : 0

    return {
      summaries,
      monthly,
      usage: vehicleUsage(summaries, routes, vehicles, stops, settings),
      stops: topStops(summaries, stops),
      weekdays: weekdayDistribution(summaries),
      totals,
      deltaCost,
    }
  }, [summaries, routes, stops, vehicles, settings, months])
}
