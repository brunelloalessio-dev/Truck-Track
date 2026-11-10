import { describe, expect, it } from 'vitest'
import { fixtureInput } from '@/services/export/export.fixtures'
import { parseTripExport } from '@/services/export/tripExportFile'
import { buildExportedFile, type FileExportId } from './exportFiles'

const IDS: FileExportId[] = ['gpx', 'kml', 'kmz', 'geojson', 'stopsCsv', 'costCsv', 'tripJson']

describe('buildExportedFile', () => {
  it('dà a ogni voce un nome valido su Windows, con la data del viaggio e non quella di oggi', () => {
    for (const id of IDS) {
      const file = buildExportedFile(id, fixtureInput())
      expect(file.fileName).toMatch(/^distribuzione-veneto-nord-est-2026-08-20.*\.[a-z]+$/)
      expect(file.fileName).not.toMatch(/[\\/:*?"<>|]/)
      expect(file.mimeType.length).toBeGreaterThan(0)
    }
  })

  it('distingue i due CSV dal suffisso, perché finiscono nella stessa cartella', () => {
    expect(buildExportedFile('stopsCsv', fixtureInput()).fileName).toContain('-tappe.csv')
    expect(buildExportedFile('costCsv', fixtureInput()).fileName).toContain('-rendiconto.csv')
  })

  it('il KMZ è binario, gli altri sono testo', () => {
    expect(buildExportedFile('kmz', fixtureInput()).content).toBeInstanceOf(Uint8Array)
    expect(typeof buildExportedFile('gpx', fixtureInput()).content).toBe('string')
  })

  it('il JSON del viaggio si rilegge con il lettore del progetto', () => {
    const file = buildExportedFile('tripJson', fixtureInput())
    expect(parseTripExport(String(file.content)).trip.name).toBe('Distribuzione Veneto / Nord-Est')
  })

  it('il CSV porta il BOM e il tipo dichiara UTF-8', () => {
    const file = buildExportedFile('stopsCsv', fixtureInput())
    expect(String(file.content).startsWith('﻿')).toBe(true)
    expect(file.mimeType).toContain('utf-8')
  })
})
