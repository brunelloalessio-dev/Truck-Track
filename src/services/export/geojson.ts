import { exportWarnings } from './exportWarnings'
import { roundCoordinate, utcInstant } from './machineFormat'
import { currentRoute, partSchedule } from './schedule'
import { viewStops } from './stopLabels'
import type { Stop } from '@/entities/types'
import type { TripExportInput, TripExportPart } from './types'

/**
 * GeoJSON (RFC 7946) del percorso completo, per chi lo consuma con un programma.
 *
 * **Le posizioni sono `[longitudine, latitudine]`**, nell'ordine opposto a quello con cui si
 * pronunciano — è l'RFC, non una scelta — e coincide con `VehicleRoute.geometry` del modello. Il
 * sistema di riferimento è WGS 84 e non si dichiara: dall'RFC in poi non si può dichiarare altro.
 *
 * **A differenza dei formati per i navigatori, qui le proprietà sono in unità di base** con il
 * suffisso nel nome (`distanceM`, `durationS`, `demandKg`, `arrivalMinutes`): il file è per chi lo
 * elabora, e una distanza scritta «12,4 km» in una proprietà è una stringa da rileggere. È la
 * stessa regola del modello — le unità di base nei dati, la conversione solo in visualizzazione.
 *
 * Gli avvisi stanno in un membro esterno (`warnings`), che l'RFC ammette (§6.1) e i lettori
 * ignorano. Una linea con meno di due posizioni non è una geometria valida e non si scrive.
 */

type Position = [number, number]

interface Feature {
  type: 'Feature'
  geometry:
    { type: 'Point'; coordinates: Position } | { type: 'LineString'; coordinates: Position[] }
  properties: Record<string, string | number | boolean | null>
}

function position(lng: number, lat: number): Position {
  return [roundCoordinate(lng), roundCoordinate(lat)]
}

function pointFeature(lng: number, lat: number, properties: Feature['properties']): Feature {
  return {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: position(lng, lat) },
    properties,
  }
}

function stopProperties(stop: Stop): Feature['properties'] {
  return {
    label: stop.label,
    address: stop.address,
    demandKg: stop.demandKg,
    demandM3: stop.demandM3,
    demandPallets: stop.demandPallets ?? null,
    serviceMinutes: stop.serviceMinutes,
    // La finestra in minuti dalla mezzanotte, come nel modello: un'etichetta «08:00 – 12:00» è per
    // chi guarda, e in un file per chi elabora è una stringa da rileggere.
    timeWindowFromMinutes: stop.timeWindow?.fromMinutes ?? null,
    timeWindowToMinutes: stop.timeWindow?.toMinutes ?? null,
    notes: stop.notes ?? null,
  }
}

function partFeatures(input: TripExportInput, part: TripExportPart): Feature[] {
  const vehicle = part.vehicle.name
  const plate = part.vehicle.plate
  const features: Feature[] = viewStops(input.trip, part).map((view) =>
    pointFeature(view.stop.lng, view.stop.lat, {
      kind: 'stop',
      vehicle,
      plate,
      sequence: view.position,
      ...stopProperties(view.stop),
      arrivalMinutes: view.arrivalMinutes,
      departureMinutes: view.departureMinutes,
    }),
  )

  const route = currentRoute(part)
  const returnMinutes = partSchedule(input.trip, part)?.returnMinutes ?? null
  if (route !== undefined && route.geometry.length >= 2) {
    features.push({
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: route.geometry.map(([lng, lat]) => position(lng, lat)),
      },
      properties: {
        kind: 'route',
        vehicle,
        plate,
        distanceM: route.distanceM,
        durationS: route.durationS,
        provider: route.provider,
        // L'arrivo alla sede, in minuti dalla mezzanotte: `null` senza rientro o senza orari.
        returnMinutes: returnMinutes === null ? null : Math.round(returnMinutes),
      },
    })
  }
  return features
}

export function buildGeoJson(input: TripExportInput): string {
  const { depot } = input
  const features: Feature[] = [
    ...(depot
      ? [
          pointFeature(depot.lng, depot.lat, {
            kind: 'depot',
            label: depot.name,
            address: depot.address,
          }),
        ]
      : []),
    ...input.parts.flatMap((part) => partFeatures(input, part)),
    ...input.unassignedStops.map((stop) =>
      pointFeature(stop.lng, stop.lat, {
        kind: 'unassigned_stop',
        vehicle: null,
        plate: null,
        sequence: null,
        ...stopProperties(stop),
      }),
    ),
  ]

  const collection = {
    type: 'FeatureCollection',
    name: input.trip.name,
    generator: 'Truck Track',
    generatedAt: utcInstant(input.generatedAt),
    warnings: exportWarnings(input),
    features,
  }
  return JSON.stringify(collection, null, 2)
}
