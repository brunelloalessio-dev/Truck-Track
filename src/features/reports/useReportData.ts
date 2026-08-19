import { useMemo } from 'react'
import { useCompanyRoutes, useCompanyStops, useVehicles } from '@/app/data'
import { useTripSummaries } from '@/features/trips/useTripSummaries'
import { todayIso, isoDay } from '@/lib/day'
import type { Vehicle } from '@/entities/types'
import {
  defaultMonthRange,
  lastDayOfMonth,
  monthlySeries,
  topStops,
  vehicleMonthlySeries,
  vehicleUsage,
  weekdayDistribution,
  type MonthRange,
  type MonthlyPoint,
  type StopFrequency,
  type TripSummary,
  type VehicleKmSeriesPoint,
  type VehicleUsage,
  type WeekdayPoint,
} from './analytics'

const DEFAULT_MONTHS = 8
/** Il massimo di serie di un grafico — vedi CLAUDE.md, _Regole grafiche_. */
const MAX_VEHICLE_SERIES = 4

/**
 * I filtri globali del cruscotto report.
 *
 * **`vehicleIds` include il viaggio, non ne spacca il costo** — [D38](../../../docs/work-plan/00-decisioni-tecniche.md):
 * un viaggio entra se coinvolge almeno uno dei mezzi scelti, e il suo costo resta quello intero
 * anche quando ha coinvolto altri mezzi non selezionati. Il pannello «confronto tra mezzi» resta
 * comunque preciso per mezzo, perché lì il costo è già per riga di percorso.
 *
 * **Nessun filtro per azienda**: senza il contrassegno di specie di
 * [D23](../../../docs/work-plan/00-decisioni-tecniche.md) — che nasce nel blocco 9 — non c'è un
 * secondo titolare da poter scegliere, e il report resta sulla sola azienda attiva come ogni altra
 * lettura del progetto.
 */
export interface ReportFilters {
  /** Primo giorno incluso, `YYYY-MM-DD`. Assente = nessun limite inferiore. */
  from?: string
  /** Ultimo giorno incluso, `YYYY-MM-DD`. Assente = nessun limite superiore. */
  to?: string
  /** Mezzi selezionati. Vuoto o assente = tutti. */
  vehicleIds?: string[]
}

export interface ReportData {
  summaries: TripSummary[]
  monthly: MonthlyPoint[]
  usage: VehicleUsage[]
  stops: StopFrequency[]
  weekdays: WeekdayPoint[]
  totals: { cost: number; km: number; trips: number; deliveries: number; costPerDelivery: number }
  deltaCost: number
  /** L'intervallo di mesi mostrato dai grafici mensili, esplicito perché i grafici lo etichettano. */
  range: MonthRange
  /** Tutti i mezzi dell'azienda, archiviati compresi: alimenta il selettore del filtro. */
  vehicles: Vehicle[]
  /**
   * Chilometri mensili per mezzo, già ridotti a un massimo di quattro serie — la scelta di quali
   * quattro sta qui e non nel grafico: se il filtro mezzi è attivo con non più di quattro mezzi
   * scelti sono quelli, altrimenti sono i quattro con più chilometri nel periodo.
   */
  vehicleKm: { points: VehicleKmSeriesPoint[]; series: { id: string; name: string }[] }
}

/** Tutti gli aggregati della sezione report, calcolati una volta sola. */
export function useReportData(filters: ReportFilters = {}): ReportData {
  const { summaries: allSummaries, companyId, pricing } = useTripSummaries()
  const routes = useCompanyRoutes(companyId)
  const stops = useCompanyStops(companyId)
  /*
   * **Archiviati compresi**, e non è una svista: un mezzo venduto ha percorso chilometri veri e
   * speso euro veri nei mesi passati. Senza di lui `summarizeTrip` prende il ramo `emptyCost()` e
   * quei mesi si riscrivono all'indietro — misurato: 4.585 € e 6.808 km spariti su otto mesi.
   * Si filtra dove un mezzo si sceglie, non dove si conta — [D26].
   */
  const vehicles = useVehicles(companyId, { includeArchived: true })

  const { from, to, vehicleIds } = filters
  const vehicleIdsKey = vehicleIds?.join(',') ?? ''

  return useMemo(() => {
    /*
     * **`range` è l'unica sorgente del periodo**, e i confini usati per filtrare `summaries` si
     * derivano da lui — non il contrario. Prima li si calcolava separatamente («entrambi i campi
     * presenti» per `range`, ciascun campo per conto proprio per il filtro): con un solo campo
     * compilato i KPI vedevano una finestra e i grafici mensili un'altra, sulla stessa schermata.
     * Trovato dal `critic`, non dedotto.
     */
    const fallbackRange = defaultMonthRange(DEFAULT_MONTHS, todayIso())
    const range: MonthRange = {
      from: from ? from.slice(0, 7) : fallbackRange.from,
      to: to ? to.slice(0, 7) : fallbackRange.to,
    }
    const effectiveFrom = from || `${range.from}-01`
    const effectiveTo = to || lastDayOfMonth(range.to)

    const selectedVehicleIds = vehicleIdsKey === '' ? [] : vehicleIdsKey.split(',')
    const summaries = allSummaries.filter((summary) => {
      const day = isoDay(summary.trip.date)
      if (day < effectiveFrom) return false
      if (day > effectiveTo) return false
      if (
        selectedVehicleIds.length > 0 &&
        !summary.vehicles.some((v) => selectedVehicleIds.includes(v.id))
      ) {
        return false
      }
      return true
    })

    const monthly = monthlySeries(summaries, range)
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

    const usage = vehicleUsage(summaries, routes, vehicles, stops, pricing)

    const kmChartVehicleIds =
      selectedVehicleIds.length > 0 && selectedVehicleIds.length <= MAX_VEHICLE_SERIES
        ? selectedVehicleIds
        : usage
            .filter((row) => row.km > 0)
            .slice(0, MAX_VEHICLE_SERIES)
            .map((row) => row.vehicle.id)
    const nameById = new Map(vehicles.map((v) => [v.id, v.name]))

    return {
      summaries,
      monthly,
      usage,
      stops: topStops(summaries, stops),
      weekdays: weekdayDistribution(summaries),
      totals,
      deltaCost,
      range,
      vehicles,
      vehicleKm: {
        points: vehicleMonthlySeries(summaries, routes, kmChartVehicleIds, range),
        series: kmChartVehicleIds.map((id) => ({ id, name: nameById.get(id) ?? id })),
      },
    }
  }, [allSummaries, routes, stops, vehicles, pricing, from, to, vehicleIdsKey])
}
