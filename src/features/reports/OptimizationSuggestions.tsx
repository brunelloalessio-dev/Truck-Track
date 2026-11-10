import { useMemo } from 'react'
import { Card, CardBody, CardHeader, EmptyState } from '@/components/ui'
import {
  useActiveCompanyId,
  useCompanyRoutes,
  useCompanySettings,
  useCompanyStops,
  useFuelPrices,
} from '@/app/data'
import {
  fleetConsumptionAnomalies,
  vehiclesWithoutMeasuredConsumption,
  lowFillFactorVehicles,
  repeatedRoutes,
  repeatedStopsInSameWeek,
} from '@/services/optimizationSuggestions'
import type { Stop, Trip, VehicleRoute } from '@/entities/types'
import { RepeatedStopsSuggestionList } from './RepeatedStopsSuggestionList'
import { LowFillVehiclesSuggestionList } from './LowFillVehiclesSuggestionList'
import { RepeatedRoutesSuggestionList } from './RepeatedRoutesSuggestionList'
import { ConsumptionAnomalySuggestionList } from './ConsumptionAnomalySuggestionList'
import { ConsumptionUncheckedNote } from './ConsumptionUncheckedNote'
import type { ReportData } from './useReportData'

export interface OptimizationSuggestionsProps {
  data: ReportData
}

/**
 * Card "Suggerimenti di ottimizzazione" dello Step 09.
 *
 * **Sullo stesso sottoinsieme delle altre schede della pagina**, non su tutta la storia
 * dell'azienda: `data.summaries` arriva già filtrato da `useReportData` (intervallo di date, mezzi
 * selezionati), e i viaggi/percorsi/tappe qui dentro si derivano da lì — altrimenti l'utente
 * filtrerebbe il resto della pagina su un mese e vedrebbe suggerimenti calcolati su otto.
 *
 * **Pochi e affidabili, per nota esplicita dello step.** Ogni categoria mostra solo quanto le
 * funzioni di `src/services/optimizationSuggestions.ts` restituiscono davvero — già limitato a
 * poche righe lì — e una categoria senza risultati **non compare affatto**: niente "0 risultati"
 * mostrato come se fosse un dato.
 *
 * **`data.vehicles` è già letto con `includeArchived: true`** da `useReportData` (D26/D32): un
 * mezzo venduto ha comunque percorso chilometri veri in passato, e toglierlo dal calcolo del
 * riempimento o del consumo produrrebbe una media taciuta invece che corretta.
 */
export function OptimizationSuggestions({ data }: OptimizationSuggestionsProps) {
  const companyId = useActiveCompanyId()
  // Percorsi e tappe non sono filtrabili per data/mezzo di per sé: si leggono per intero e si
  // riducono qui allo stesso sottoinsieme di viaggi che `data.summaries` ha già selezionato.
  const allRoutes = useCompanyRoutes(companyId)
  const allStops = useCompanyStops(companyId)
  const rates = useCompanySettings(companyId)
  const fuelPrices = useFuelPrices(companyId)

  const vehicles = data.vehicles
  const trips = useMemo<Trip[]>(() => data.summaries.map((s) => s.trip), [data.summaries])
  const tripIds = useMemo(() => new Set(trips.map((t) => t.id)), [trips])
  const routes = useMemo<VehicleRoute[]>(
    () => allRoutes.filter((route) => tripIds.has(route.tripId)),
    [allRoutes, tripIds],
  )
  const stops = useMemo<Stop[]>(
    () => allStops.filter((stop) => tripIds.has(stop.tripId)),
    [allStops, tripIds],
  )

  const repeatedStops = useMemo(() => repeatedStopsInSameWeek(stops, trips), [stops, trips])
  const lowFillVehicles = useMemo(
    () => lowFillFactorVehicles(vehicles, routes, stops),
    [vehicles, routes, stops],
  )
  const repeatedRouteList = useMemo(
    () => repeatedRoutes(trips, routes, stops),
    [trips, routes, stops],
  )
  const consumptionAnomalies = useMemo(
    () => fleetConsumptionAnomalies(vehicles, routes, trips, stops, rates, fuelPrices),
    [vehicles, routes, trips, stops, rates, fuelPrices],
  )

  const unchecked = useMemo(() => vehiclesWithoutMeasuredConsumption(vehicles), [vehicles])

  const hasAnySuggestion =
    repeatedStops.length > 0 ||
    lowFillVehicles.length > 0 ||
    repeatedRouteList.length > 0 ||
    consumptionAnomalies.length > 0

  return (
    <Card>
      <CardHeader
        title="Suggerimenti di ottimizzazione"
        subtitle="Poche segnalazioni verificate, non un elenco di opportunità generiche"
      />
      <CardBody>
        {hasAnySuggestion ? (
          <div className="space-y-4">
            {repeatedStops.length > 0 ? (
              <RepeatedStopsSuggestionList items={repeatedStops} />
            ) : null}
            {lowFillVehicles.length > 0 ? (
              <LowFillVehiclesSuggestionList items={lowFillVehicles} />
            ) : null}
            {repeatedRouteList.length > 0 ? (
              <RepeatedRoutesSuggestionList items={repeatedRouteList} />
            ) : null}
            {consumptionAnomalies.length > 0 ? (
              <ConsumptionAnomalySuggestionList items={consumptionAnomalies} />
            ) : null}
          </div>
        ) : (
          <EmptyState
            title="Nessun suggerimento al momento"
            description="Con più viaggi registrati potrebbero emergere tappe ripetute, mezzi sottoutilizzati, percorsi da accorpare o consumi fuori soglia."
          />
        )}
        <ConsumptionUncheckedNote vehicles={unchecked} />
      </CardBody>
    </Card>
  )
}
