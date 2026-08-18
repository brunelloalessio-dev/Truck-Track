import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { EmptyState } from '@/components/ui'
import { MapView, type MapMarker, type MapRouteLine } from '@/components/MapView'
import { PageContainer } from '@/app/layout/PageContainer'
import { usePlaces, useSettings } from '@/app/data'
import { stopRepo, tripRepo } from '@/db/repositories'
import { reverseGeocode } from '@/services/geocoding'
import { StopList } from './StopList'
import { StopSearchBox } from './StopSearchBox'
import { TripPlannerHeader } from './TripPlannerHeader'
import { TripPlannerToolbar } from './TripPlannerToolbar'
import { TripSummaryPanel } from './TripSummaryPanel'
import { useTripPlanner } from './useTripPlanner'

export function TripPlannerPage() {
  const { tripId } = useParams()
  const navigate = useNavigate()
  const settings = useSettings()
  const planner = useTripPlanner(tripId)
  const places = usePlaces(planner.trip?.companyId)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const { trip, stops, depot, vehicles, vehicle, route, cost } = planner

  const markers = useMemo<MapMarker[]>(() => {
    const items: MapMarker[] = []
    if (depot) {
      items.push({
        id: depot.id, lng: depot.lng, lat: depot.lat, badge: '⌂',
        label: depot.name, kind: 'depot', color: '#5aa9ff',
      })
    }
    stops.forEach((stop, index) => {
      items.push({
        id: stop.id, lng: stop.lng, lat: stop.lat, badge: String(index + 1),
        label: stop.label, kind: 'stop',
      })
    })
    return items
  }, [depot, stops])

  const routeLines = useMemo<MapRouteLine[]>(() => {
    if (!route || route.geometry.length < 2) return []
    return [{
      id: route.id,
      color: '#ff8a1f',
      coordinates: route.geometry,
      dashed: route.provider === 'estimate',
    }]
  }, [route])

  const addStop = async (item: { label: string; address: string; lng: number; lat: number; placeId?: string }) => {
    if (!trip) return
    await stopRepo.create({
      tripId: trip.id,
      seq: stops.length,
      label: item.label,
      address: item.address,
      lng: item.lng,
      lat: item.lat,
      placeId: item.placeId,
      demandKg: 0,
      demandM3: 0,
      serviceMinutes: 20,
    })
  }

  const addFromMap = async (lng: number, lat: number) => {
    const found = await reverseGeocode(lng, lat, settings.orsApiKey || undefined)
    await addStop({
      label: found?.label || 'Tappa sulla mappa',
      address: found?.address || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      lng,
      lat,
    })
  }

  const remove = async () => {
    if (!trip) return
    if (!window.confirm(`Eliminare il viaggio "${trip.name}"?`)) return
    await tripRepo.remove(trip.id)
    navigate('/trips')
  }

  if (trip === undefined) return <div className="h-full" />

  if (!trip) {
    return (
      <PageContainer>
        <EmptyState title="Viaggio non trovato" description="Potrebbe essere stato eliminato." />
      </PageContainer>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <TripPlannerHeader
        trip={trip}
        vehicles={vehicles}
        selectedVehicleId={vehicle?.id}
        onVehicleChange={(id) => void planner.setVehicle(id)}
        onDelete={() => void remove()}
      />

      <div className="flex-1 flex min-h-0">
        <div className="w-[380px] shrink-0 border-r border-border bg-surface flex flex-col min-h-0">
          <div className="p-3">
            <StopSearchBox
              apiKey={settings.orsApiKey || undefined}
              places={places}
              onPick={(item) => void addStop(item)}
            />
          </div>

          <div className="flex-1 overflow-y-auto px-3 pb-2 min-h-0">
            <StopList tripId={trip.id} stops={stops} selectedId={selectedId} onSelect={setSelectedId} />
          </div>

          <TripPlannerToolbar
            stopCount={stops.length}
            calculating={planner.calculating}
            isStale={planner.isStale}
            savedMeters={planner.savedMeters}
            onOptimize={() => void planner.optimize()}
            onCalculate={() => void planner.calculate()}
          />

          {planner.error && (
            <p className="px-3 pb-2 text-[11px] text-danger">{planner.error}</p>
          )}

          <TripSummaryPanel cost={cost} provider={route?.provider} isStale={planner.isStale} />
        </div>

        <MapView
          className="flex-1 min-w-0"
          theme={settings.theme}
          markers={markers}
          routes={routeLines}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onMapClick={(lng, lat) => void addFromMap(lng, lat)}
          fitKey={`${trip.id}-${stops.length}-${route?.id ?? ''}`}
        />
      </div>
    </div>
  )
}
