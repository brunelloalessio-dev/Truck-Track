import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardBody, CardHeader, EmptyState } from '@/components/ui'
import { MapView, type MapMarker, type MapRouteLine } from '@/components/MapView'
import { useCompanyRoutes, useCompanyStops, useDepots, useSettings, useTrips } from '@/app/data'
import { effectiveVehicleId } from '@/services/assignmentCheck'
import { dateShort } from '@/lib/format'
import { todayIso } from '@/lib/day'
import type { Vehicle } from '@/entities/types'

/**
 * Il prossimo viaggio pianificato per questo mezzo, con un'anteprima della mappa.
 *
 * «Prossimo» significa il primo viaggio **pianificato** (non una bozza, non uno già in corso) con
 * data di oggi o successiva fra quelli che portano questo mezzo fra i `vehicleIds`. Le tappe
 * mostrate sono solo quelle che `effectiveVehicleId` assegna a questo mezzo — su un viaggio con
 * più mezzi, le tappe degli altri non ci appartengono.
 */
export function VehicleNextTrip({ vehicle }: { vehicle: Vehicle }) {
  const trips = useTrips(vehicle.companyId)
  const stops = useCompanyStops(vehicle.companyId)
  const routes = useCompanyRoutes(vehicle.companyId)
  // Una sede archiviata dopo essere stata scelta come partenza del viaggio va comunque mostrata:
  // qui si conta, non si sceglie — [D32] in `src/lib/archivable.ts`.
  const depots = useDepots(vehicle.companyId, { includeArchived: true })
  const settings = useSettings()

  // `todayIso()` e non `toISOString()`: quest'ultimo converte in UTC, quindi alle 23 di sera in
  // Italia restituirebbe già domani, ed escluderebbe il viaggio di oggi — vedi `src/lib/day.ts`.
  const today = useMemo(() => todayIso(), [])

  const nextTrip = useMemo(
    () =>
      trips
        .filter(
          (trip) =>
            trip.status === 'planned' && trip.date >= today && trip.vehicleIds.includes(vehicle.id),
        )
        .sort((a, b) => a.date.localeCompare(b.date))[0],
    [trips, today, vehicle.id],
  )

  const tripStops = useMemo(() => {
    if (!nextTrip) return []
    return stops
      .filter((stop) => stop.tripId === nextTrip.id)
      .filter((stop) => effectiveVehicleId(stop, nextTrip) === vehicle.id)
      .sort((a, b) => a.seq - b.seq)
  }, [stops, nextTrip, vehicle.id])

  if (!nextTrip) {
    return (
      <Card className="mb-4">
        <CardHeader title="Prossimo viaggio" />
        <CardBody>
          <EmptyState
            title="Nessun viaggio pianificato"
            description="Il primo viaggio pianificato per questo mezzo comparirà qui."
          />
        </CardBody>
      </Card>
    )
  }

  const depot = depots.find((d) => d.id === nextTrip.depotId)
  const route = routes.find((r) => r.tripId === nextTrip.id && r.vehicleId === vehicle.id)

  const markers: MapMarker[] = [
    ...(depot
      ? [
          {
            id: depot.id,
            lng: depot.lng,
            lat: depot.lat,
            badge: '⌂',
            label: depot.name,
            kind: 'depot' as const,
          },
        ]
      : []),
    ...tripStops.map((stop, index) => ({
      id: stop.id,
      lng: stop.lng,
      lat: stop.lat,
      badge: String(index + 1),
      label: stop.label,
      kind: 'stop' as const,
    })),
  ]

  // Senza un percorso già calcolato si mostrano solo i segnaposto: è il caso di un viaggio
  // pianificato ma non ancora instradato, non un errore da nascondere.
  const routeLines: MapRouteLine[] =
    route && route.geometry.length >= 2
      ? [{ id: route.id, coordinates: route.geometry, dashed: route.provider === 'estimate' }]
      : []

  return (
    <Card className="mb-4">
      <CardHeader
        title="Prossimo viaggio"
        subtitle={`${nextTrip.name} · ${dateShort(nextTrip.date)} · ${tripStops.length} tappe`}
        action={
          <Link
            to={`/trips/${nextTrip.id}`}
            className="inline-flex items-center justify-center min-h-6 min-w-6 touch:min-h-11 touch:min-w-11 text-[14px] text-primary hover:underline"
          >
            Apri
          </Link>
        }
      />
      <CardBody>
        <MapView
          theme={settings.theme}
          markers={markers}
          routes={routeLines}
          className="block w-full h-56 rounded-xl overflow-hidden"
          fitKey={`${nextTrip.id}-${tripStops.length}-${routeLines.map((l) => l.id).join('-')}`}
        />
      </CardBody>
    </Card>
  )
}
