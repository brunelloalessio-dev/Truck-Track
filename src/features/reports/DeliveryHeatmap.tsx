import { useMemo } from 'react'
import { Card, CardBody, CardHeader, EmptyState } from '@/components/ui'
import { MapView } from '@/components/MapView'
import { useActiveCompanyId, useCompanyStops, useSettings } from '@/app/data'
import type { LngLat } from '@/lib/geo'
import type { ReportData } from './useReportData'

export interface DeliveryHeatmapProps {
  data: ReportData
}

/**
 * Dove si concentrano le consegne, sul periodo e sui mezzi che i filtri lasciano dentro.
 *
 * **Le tappe vengono dai viaggi già filtrati** (`data.summaries`), non da tutte le tappe
 * dell'azienda: la mappa deve rispecchiare lo stesso sottoinsieme delle altre schede del cruscotto,
 * o due pannelli racconterebbero due periodi diversi senza dirlo.
 */
export function DeliveryHeatmap({ data }: DeliveryHeatmapProps) {
  const companyId = useActiveCompanyId()
  const settings = useSettings()
  const allStops = useCompanyStops(companyId)

  const tripIds = useMemo(() => new Set(data.summaries.map((s) => s.trip.id)), [data.summaries])
  // Identità dei viaggi mostrati, non il loro conteggio: due filtri diversi possono lasciare lo
  // stesso numero di tappe ma in un'altra zona, e `MapView` riguadra solo quando `fitKey` cambia.
  const fitKey = useMemo(() => [...tripIds].sort().join(','), [tripIds])

  const points = useMemo<LngLat[]>(
    () =>
      allStops
        .filter((stop) => tripIds.has(stop.tripId))
        // Coordinate assenti o al punto (0, 0) — il segnaposto convenzionale di una geocodifica mai
        // riuscita — non sono una consegna reale: comparirebbero al largo del Golfo di Guinea,
        // trascinando lì l'inquadratura automatica invece che sull'Italia dove sono i dati veri.
        .filter(
          (stop) =>
            Number.isFinite(stop.lng) &&
            Number.isFinite(stop.lat) &&
            !(stop.lng === 0 && stop.lat === 0),
        )
        .map((stop) => [stop.lng, stop.lat] as LngLat),
    [allStops, tripIds],
  )

  return (
    <Card>
      <CardHeader
        title="Mappa di calore delle consegne"
        subtitle="Dove si concentrano le tappe, nel periodo e sui mezzi filtrati"
      />
      <CardBody>
        {points.length === 0 ? (
          <EmptyState
            title="Nessuna tappa da mostrare"
            description="Cambia l'intervallo o i mezzi selezionati, oppure registra dei viaggi con tappe geocodificate."
          />
        ) : (
          <MapView
            theme={settings.theme}
            markers={[]}
            routes={[]}
            heatmapPoints={points}
            fitKey={fitKey}
            className="h-[360px] rounded-xl overflow-hidden"
          />
        )}
      </CardBody>
    </Card>
  )
}
