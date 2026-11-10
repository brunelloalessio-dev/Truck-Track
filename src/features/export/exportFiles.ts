import { buildCostStatementCsv } from '@/services/export/costStatementCsv'
import { EXPORT_FORMATS, exportFileName, type ExportFormat } from '@/services/export/fileName'
import { buildGeoJson } from '@/services/export/geojson'
import { buildGpx } from '@/services/export/gpx'
import { buildKml } from '@/services/export/kml'
import { buildKmz } from '@/services/export/kmz'
import { serializeTripExport } from '@/services/export/tripExportFile'
import { buildTripStopsCsv } from '@/services/export/tripStopsCsv'
import { isoDay } from '@/lib/day'
import type { TripExportInput } from '@/services/export/types'

/** Le voci del menu che producono un **file**; le altre aprono un elenco, copiano o stampano. */
export type FileExportId = 'gpx' | 'kml' | 'kmz' | 'geojson' | 'stopsCsv' | 'costCsv' | 'tripJson'

export interface ExportedFile {
  fileName: string
  content: BlobPart
  mimeType: string
}

interface FileSpec {
  format: ExportFormat
  suffix?: string
  build: (input: TripExportInput) => BlobPart
}

const FILE_SPECS: Record<FileExportId, FileSpec> = {
  gpx: { format: 'gpx', build: buildGpx },
  kml: { format: 'kml', build: buildKml },
  kmz: { format: 'kmz', build: buildKmz },
  geojson: { format: 'geojson', build: buildGeoJson },
  stopsCsv: { format: 'csv', suffix: 'tappe', build: buildTripStopsCsv },
  costCsv: { format: 'csv', suffix: 'rendiconto', build: buildCostStatementCsv },
  tripJson: { format: 'json', build: serializeTripExport },
}

/**
 * Il file di una voce del menu, **con il nome e il tipo**: pura, quindi collaudabile senza DOM.
 * Il nome parte da quello del viaggio e dalla sua **data** — non da quella di oggi, che cambierebbe
 * il nome allo stesso file ogni giorno — e passa da `exportFileName`, l'unico che sa togliere ciò
 * che Windows non ammette.
 */
export function buildExportedFile(id: FileExportId, input: TripExportInput): ExportedFile {
  const spec = FILE_SPECS[id]
  return {
    fileName: exportFileName({
      base: input.trip.name,
      day: isoDay(input.trip.date),
      suffix: spec.suffix,
      format: spec.format,
    }),
    content: spec.build(input),
    mimeType: EXPORT_FORMATS[spec.format].mimeType,
  }
}
