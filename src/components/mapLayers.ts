import type { Map as MlMap } from 'maplibre-gl'
import type { LngLat } from '@/lib/geo'
import { withAlpha, type MapPalette } from './mapPalette'
import type { MapRouteLine } from './MapView'

/**
 * Il disegno dei layer MapLibre di `MapView`, estratto per restare sotto H3: le due funzioni non
 * hanno stato React proprio, ricevono l'istanza già pronta e i dati da disegnare.
 */

export function drawRouteLayers(instance: MlMap, routes: MapRouteLine[], palette: MapPalette) {
  const style = instance.getStyle()
  for (const layer of style?.layers ?? []) {
    if (layer.id.startsWith('tt-route-') && instance.getLayer(layer.id)) {
      instance.removeLayer(layer.id)
    }
  }
  for (const source of Object.keys(style?.sources ?? {})) {
    if (source.startsWith('tt-route-') && instance.getSource(source)) {
      instance.removeSource(source)
    }
  }

  for (const route of routes) {
    if (route.coordinates.length < 2) continue
    const sourceId = `tt-route-${route.id}`
    instance.addSource(sourceId, {
      type: 'geojson',
      data: {
        type: 'Feature',
        properties: {},
        geometry: { type: 'LineString', coordinates: route.coordinates },
      },
    })
    // Il bordo va disegnato per primo: è sotto, ed è ciò che stacca il percorso dalle tile.
    instance.addLayer({
      id: `${sourceId}-casing`,
      type: 'line',
      source: sourceId,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': palette.casing,
        'line-width': route.muted ? 5 : 7.5,
        'line-opacity': route.muted ? 0.5 : 0.95,
      },
    })
    instance.addLayer({
      id: `${sourceId}-line`,
      type: 'line',
      source: sourceId,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': palette.line,
        'line-width': route.muted ? 2.2 : 3.4,
        'line-opacity': route.muted ? 0.45 : 1,
        ...(route.dashed ? { 'line-dasharray': [1.6, 1.4] } : {}),
      },
    })
  }
}

const HEATMAP_SOURCE_ID = 'tt-heatmap'

/**
 * Un'unica tinta a intensità crescente, mai la rampa arcobaleno predefinita del layer `heatmap` —
 * [D12](../../docs/work-plan/00-decisioni-tecniche.md) vuole un'interfaccia monocromatica anche qui.
 */
export function drawHeatmapLayer(instance: MlMap, points: LngLat[] | undefined, ink: string) {
  if (instance.getLayer(HEATMAP_SOURCE_ID)) instance.removeLayer(HEATMAP_SOURCE_ID)
  if (instance.getSource(HEATMAP_SOURCE_ID)) instance.removeSource(HEATMAP_SOURCE_ID)
  if (!points || points.length === 0) return

  instance.addSource(HEATMAP_SOURCE_ID, {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: points.map(([lng, lat]) => ({
        type: 'Feature',
        properties: {},
        geometry: { type: 'Point', coordinates: [lng, lat] },
      })),
    },
  })
  instance.addLayer({
    id: HEATMAP_SOURCE_ID,
    type: 'heatmap',
    source: HEATMAP_SOURCE_ID,
    paint: {
      'heatmap-weight': 1,
      'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 0.6, 12, 1.6],
      'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 4, 8, 12, 26],
      'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 4, 0.85, 13, 0.5],
      'heatmap-color': [
        'interpolate',
        ['linear'],
        ['heatmap-density'],
        0,
        withAlpha(ink, 0),
        0.2,
        withAlpha(ink, 0.2),
        0.4,
        withAlpha(ink, 0.4),
        0.6,
        withAlpha(ink, 0.6),
        0.8,
        withAlpha(ink, 0.8),
        1,
        withAlpha(ink, 0.95),
      ],
    },
  })
}
