import type { ExportItemId } from './exportItems'

export interface ExportMenuEntry {
  id: ExportItemId
  label: string
}

export interface ExportMenuGroup {
  label: string
  entries: ExportMenuEntry[]
}

/** Il menu, raggruppato per ciò che se ne fa: portarlo su un navigatore, in un foglio, su carta. */
export const EXPORT_MENU: ExportMenuGroup[] = [
  {
    label: 'Navigatore e mappe',
    entries: [
      { id: 'gpx', label: 'GPX (navigatori)' },
      { id: 'kml', label: 'KML (Google Earth)' },
      { id: 'kmz', label: 'KMZ (Google My Maps)' },
      { id: 'geojson', label: 'GeoJSON' },
    ],
  },
  {
    label: 'Dati',
    entries: [
      { id: 'stopsCsv', label: 'Tappe in CSV' },
      { id: 'costCsv', label: 'Rendiconto costi in CSV' },
      { id: 'tripJson', label: 'Viaggio completo in JSON' },
    ],
  },
  {
    label: 'Condividi',
    entries: [
      { id: 'googleMaps', label: 'Collegamento Google Maps' },
      { id: 'waze', label: 'Collegamento Waze' },
      { id: 'addresses', label: 'Copia gli indirizzi' },
    ],
  },
  {
    label: 'Stampa',
    entries: [
      { id: 'tripSheet', label: 'Foglio di viaggio' },
      { id: 'costSummary', label: 'Riepilogo costi' },
    ],
  },
]
