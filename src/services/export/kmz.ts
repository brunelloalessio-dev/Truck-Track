import { buildKml } from './kml'
import { utcInstant } from './machineFormat'
import { zipStored } from './zip'
import type { TripExportInput } from './types'

/** Il file principale di un KMZ: per convenzione si chiama `doc.kml`, e Google Earth lo cerca così. */
export const KMZ_MAIN_FILE = 'doc.kml'

/**
 * Il KML del viaggio dentro il suo archivio. **Senza compressione** — vedi `zip.ts`: il KMZ è
 * valido e si apre ovunque, ma pesa quanto il KML.
 */
export function buildKmz(input: TripExportInput): Uint8Array<ArrayBuffer> {
  const kml = new TextEncoder().encode(buildKml(input))
  return zipStored([{ name: KMZ_MAIN_FILE, data: kml }], new Date(utcInstant(input.generatedAt)))
}
