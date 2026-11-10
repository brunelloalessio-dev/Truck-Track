import { describe, expect, it } from 'vitest'
import { buildCostStatementCsv } from './costStatementCsv'
import { fixtureInput } from './export.fixtures'
import { buildGeoJson } from './geojson'
import { buildGpx } from './gpx'
import { buildKml } from './kml'
import { buildKmz } from './kmz'
import { serializeTripExport, parseTripExport } from './tripExportFile'
import { buildTripStopsCsv } from './tripStopsCsv'
import type { TripExportInput } from './types'

/**
 * D49: le note delle tappe e il nome dell'autista compaiono nel foglio di viaggio **stampato**, non
 * nei file che escono dal programma. Il test passa a ogni formato lo stesso viaggio con una nota e
 * un autista **riconoscibili** e cerca quelle parole nel risultato: un formato nuovo che le
 * dimenticasse in coda a un'etichetta fa diventare rosso questo file.
 */

const NOTE = 'NOTA-RISERVATA-XYZ'
const DRIVER = 'Autista Riservato'

function input(): TripExportInput {
  const base = fixtureInput()
  return {
    ...base,
    parts: base.parts.map((part) => ({
      ...part,
      driver: { id: 'drv_riservato', name: DRIVER },
      stops: part.stops.map((stop) => ({ ...stop, notes: NOTE })),
    })),
    unassignedStops: base.unassignedStops.map((stop) => ({ ...stop, notes: NOTE })),
  }
}

const decoder = new TextDecoder()

const FORMATS: [string, () => string][] = [
  ['CSV delle tappe', () => buildTripStopsCsv(input())],
  ['CSV del rendiconto', () => buildCostStatementCsv(input())],
  ['GPX', () => buildGpx(input())],
  ['KML', () => buildKml(input())],
  // Il KMZ è uno zip «stored»: i byte del KML ci stanno in chiaro.
  ['KMZ', () => decoder.decode(buildKmz(input()))],
  ['GeoJSON', () => buildGeoJson(input())],
  ['JSON del viaggio', () => serializeTripExport(input())],
]

describe('privacy dei file esportati (D49)', () => {
  it.each(FORMATS)(
    '%s non contiene né le note delle tappe né il nome dell’autista',
    (_name, build) => {
      const text = build()
      expect(text.length).toBeGreaterThan(0)
      expect(text).not.toContain(NOTE)
      expect(text).not.toContain(DRIVER)
    },
  )

  it('il JSON del viaggio resta valido e reimportabile, senza autisti né note', () => {
    const read = parseTripExport(serializeTripExport(input()))
    expect(read.drivers).toEqual([])
    expect(read.stops.length).toBeGreaterThan(0)
    expect(read.stops.every((stop) => stop.notes === undefined)).toBe(true)
  })

  it('un file della versione 1 scritto prima, con autisti e note, si legge ancora', () => {
    const old = JSON.parse(serializeTripExport(fixtureInput()))
    old.drivers = [{ id: 'drv_t1', name: 'Marco Bianchi' }]
    old.stops[0].notes = 'nota di prima'
    const read = parseTripExport(JSON.stringify(old))
    expect(read.formatVersion).toBe(1)
    expect(read.drivers).toEqual([{ id: 'drv_t1', name: 'Marco Bianchi' }])
    expect(read.stops[0].notes).toBe('nota di prima')
  })
})
