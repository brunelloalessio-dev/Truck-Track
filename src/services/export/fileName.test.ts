import { describe, expect, it } from 'vitest'
import { EXPORT_FORMATS, exportFileName, slugify } from './fileName'

describe('slugify', () => {
  it('toglie gli accenti invece di sostituirli con un trattino', () => {
    expect(slugify('Caffè Perché')).toBe('caffe-perche')
    expect(slugify('Città di Mestre')).toBe('citta-di-mestre')
  })

  it('un solo trattino per ogni gruppo di caratteri non alfanumerici, e nessuno ai bordi', () => {
    expect(slugify('  Nord/Est: urgente?!  ')).toBe('nord-est-urgente')
  })

  it('non lascia un trattino in coda dopo il taglio di lunghezza', () => {
    const slug = slugify(`${'a'.repeat(59)} bcd`)
    expect(slug.length).toBeLessThanOrEqual(60)
    expect(slug.endsWith('-')).toBe(false)
  })

  it('un testo senza lettere né cifre dà una stringa vuota', () => {
    expect(slugify('???')).toBe('')
  })
})

describe('exportFileName', () => {
  it("compone nome, giorno e contenuto, e aggiunge l'estensione del formato", () => {
    expect(
      exportFileName({
        base: 'Distribuzione Veneto',
        day: '2026-08-20',
        suffix: 'tappe',
        format: 'csv',
      }),
    ).toBe('distribuzione-veneto-2026-08-20-tappe.csv')
  })

  it('un nome di viaggio con i caratteri che Windows non ammette diventa un nome valido', () => {
    const name = exportFileName({
      base: 'Consegne Nord/Est: urgente? <1> "x" |y|',
      day: '2026-08-20',
      format: 'gpx',
    })
    expect(name).toBe('consegne-nord-est-urgente-1-x-y-2026-08-20.gpx')
    expect(name).not.toMatch(/[<>:"/\\|?*]/)
  })

  it('un nome vuoto o fatto di soli simboli ripiega su «viaggio»', () => {
    expect(exportFileName({ base: '', format: 'json' })).toBe('viaggio.json')
    expect(exportFileName({ base: '???', format: 'json' })).toBe('viaggio.json')
  })

  it('un nome riservato di Windows non resta tale', () => {
    expect(exportFileName({ base: 'CON', format: 'gpx' })).toBe('viaggio-con.gpx')
    expect(exportFileName({ base: 'lpt1', format: 'csv' })).toBe('viaggio-lpt1.csv')
  })

  it('un nome che solo comincia come un nome riservato non lo è', () => {
    expect(exportFileName({ base: 'Console', format: 'gpx' })).toBe('console.gpx')
  })
})

describe('EXPORT_FORMATS', () => {
  it("ha un'estensione e un tipo MIME per ogni formato", () => {
    expect(
      Object.entries(EXPORT_FORMATS).map(([format, info]) => [
        format,
        info.extension,
        info.mimeType,
      ]),
    ).toEqual([
      ['gpx', 'gpx', 'application/gpx+xml'],
      ['kml', 'kml', 'application/vnd.google-earth.kml+xml'],
      ['kmz', 'kmz', 'application/vnd.google-earth.kmz'],
      ['geojson', 'geojson', 'application/geo+json'],
      ['csv', 'csv', 'text/csv;charset=utf-8'],
      ['json', 'json', 'application/json'],
    ])
  })
})

describe('exportFileName — nomi non latini', () => {
  it('un nome fatto di soli caratteri non latini non lascia un file senza nome', () => {
    expect(slugify('日本語')).toBe('')
    expect(exportFileName({ base: '日本語', format: 'gpx' })).toBe('viaggio.gpx')
    expect(exportFileName({ base: '日本語', day: '2026-08-20', format: 'gpx' })).toBe(
      '2026-08-20.gpx',
    )
  })
})
