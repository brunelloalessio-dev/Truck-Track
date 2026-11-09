import { describe, expect, it } from 'vitest'
import {
  GOOGLE_MAPS_MAX_URL_LENGTH,
  GOOGLE_MAPS_WAYPOINT_LIMITS,
  addressListText,
  googleMapsLinks,
  partPath,
  wazeLink,
  type LinkPoint,
} from './shareLinks'
import { SYDNEY, fixtureInput } from './export.fixtures'

/** Una sequenza di punti lungo una linea, tutti diversi: il punto `i` ha latitudine 40 + i/100. */
function line(count: number): LinkPoint[] {
  return Array.from({ length: count }, (_, i) => ({ lat: 40 + i / 100, lng: 10 + i / 200 }))
}

const pairOf = (point: LinkPoint) => `${point.lat},${point.lng}`

/** I punti che un collegamento visita, nell'ordine: partenza, tappe, arrivo. */
function visited(url: string): string[] {
  const params = new URL(url).searchParams
  const waypoints = params.get('waypoints')
  return [
    params.get('origin')!,
    ...(waypoints ? waypoints.split('|') : []),
    params.get('destination')!,
  ]
}

describe('googleMapsLinks', () => {
  it('due punti: un collegamento senza tappe intermedie, con i parametri della documentazione', () => {
    const [url] = googleMapsLinks([
      { lat: 45.5455, lng: 11.5416 },
      { lat: 45.4384, lng: 10.9916 },
    ])
    const parsed = new URL(url)
    expect(`${parsed.origin}${parsed.pathname}`).toBe('https://www.google.com/maps/dir/')
    expect(parsed.searchParams.get('api')).toBe('1')
    expect(parsed.searchParams.get('origin')).toBe('45.5455,11.5416')
    expect(parsed.searchParams.get('destination')).toBe('45.4384,10.9916')
    expect(parsed.searchParams.get('travelmode')).toBe('driving')
    expect(parsed.searchParams.has('waypoints')).toBe(false)
  })

  it('le coordinate sono «lat,lng» — il contrario di KML e GeoJSON', () => {
    const [url] = googleMapsLinks([SYDNEY, { lat: -33.9, lng: 151.3 }])
    expect(new URL(url).searchParams.get('origin')).toBe('-33.8688,151.2093')
  })

  it('le tappe intermedie sono separate da «|» codificato come %7C, e la virgola come %2C', () => {
    const [url] = googleMapsLinks(line(4))
    expect(url).toContain('waypoints=40.01%2C10.005%7C40.02%2C10.01')
    expect(url).not.toContain('|')
    expect(new URL(url).searchParams.get('waypoints')!.split('|')).toHaveLength(2)
  })

  it('il tetto verificato di Google: 3 tappe intermedie su mobile, 9 altrove', () => {
    expect(GOOGLE_MAPS_WAYPOINT_LIMITS).toEqual({ mobile: 3, desktop: 9 })
    expect(GOOGLE_MAPS_MAX_URL_LENGTH).toBe(2048)
  })

  it('entro il tetto un collegamento solo: partenza, 3 tappe, arrivo', () => {
    expect(googleMapsLinks(line(5))).toHaveLength(1)
  })

  it("oltre il tetto il percorso si divide, e ogni collegamento riparte dall'arrivo del precedente", () => {
    const points = line(12)
    const links = googleMapsLinks(points, 3)
    // 12 punti, 3 intermedie per collegamento: 5 + 5 + 4 punti, con due estremi condivisi.
    expect(links).toHaveLength(3)
    expect(
      links.map((url) => new URL(url).searchParams.get('waypoints')!.split('|').length),
    ).toEqual([3, 3, 2])
    expect(new URL(links[1]).searchParams.get('origin')).toBe(
      new URL(links[0]).searchParams.get('destination'),
    )
    expect(new URL(links[2]).searchParams.get('origin')).toBe(
      new URL(links[1]).searchParams.get('destination'),
    )
  })

  it("l'ordine complessivo è quello del percorso: ogni punto una volta, nessuna tappa persa", () => {
    const points = line(12)
    const sequence = googleMapsLinks(points, 3).flatMap((url, index) => {
      const all = visited(url)
      // Il primo punto di ogni collegamento dopo il primo è l'arrivo del precedente: già contato.
      return index === 0 ? all : all.slice(1)
    })
    expect(sequence).toEqual(points.map(pairOf))
  })

  it('con il tetto desktop gli stessi 12 punti stanno in due collegamenti', () => {
    expect(googleMapsLinks(line(12), GOOGLE_MAPS_WAYPOINT_LIMITS.desktop)).toHaveLength(2)
  })

  it('con tetto zero ogni collegamento è un solo tratto fra due punti', () => {
    const links = googleMapsLinks(line(4), 0)
    expect(links).toHaveLength(3)
    expect(links.every((url) => !new URL(url).searchParams.has('waypoints'))).toBe(true)
  })

  it("accorcia i collegamenti che supererebbero la lunghezza massima, misurata sull'URL codificato", () => {
    // 150 punti con otto decimali e un tetto assurdo: senza la misura sarebbe un URL da 6000 caratteri.
    const points = Array.from({ length: 150 }, (_, i) => ({
      lat: 40.12345678 + i / 1000,
      lng: 10.87654321 + i / 1000,
    }))
    const links = googleMapsLinks(points, 500)
    expect(links.length).toBeGreaterThan(1)
    expect(links.every((url) => url.length <= GOOGLE_MAPS_MAX_URL_LENGTH)).toBe(true)
    // E nessuna tappa si perde nella divisione.
    const sequence = links.flatMap((url, index) =>
      index === 0 ? visited(url) : visited(url).slice(1),
    )
    expect(sequence).toHaveLength(points.length)
  })

  it('meno di due punti non sono un percorso', () => {
    expect(googleMapsLinks([])).toEqual([])
    expect(googleMapsLinks(line(1))).toEqual([])
  })
})

describe('wazeLink', () => {
  it('è il collegamento della documentazione di Waze, con la virgola codificata', () => {
    expect(wazeLink({ lat: 45.5455, lng: 11.5416 })).toBe(
      'https://waze.com/ul?ll=45.5455%2C11.5416&navigate=yes',
    )
  })

  it('lat e lng non si scambiano con una longitudine sopra i 90 gradi', () => {
    expect(new URL(wazeLink(SYDNEY)).searchParams.get('ll')).toBe('-33.8688,151.2093')
  })
})

describe('partPath', () => {
  it('sede, tappe in ordine, sede di nuovo se si rientra', () => {
    const input = fixtureInput()
    const path = partPath(input, input.parts[0])
    expect(path.map(pairOf)).toEqual([
      '45.5455,11.5416',
      '45.4384,10.9916',
      '45.4064,11.8768',
      '45.5455,11.5416',
    ])
  })

  it("senza rientro il giro finisce all'ultima tappa", () => {
    const input = fixtureInput()
    const path = partPath(
      { ...input, trip: { ...input.trip, returnToDepot: false } },
      input.parts[0],
    )
    expect(path).toHaveLength(3)
  })

  it('senza sede non si inventa un punto di partenza', () => {
    const input = fixtureInput({ depot: undefined })
    expect(partPath(input, input.parts[0])).toHaveLength(2)
  })
})

describe('addressListText', () => {
  it('con un mezzo solo: titolo del viaggio, partenza, tappe numerate, rientro', () => {
    const input = fixtureInput()
    const single = { ...input, parts: [input.parts[0]], unassignedStops: [] }
    expect(addressListText(single)).toBe(
      [
        'Distribuzione Veneto / Nord-Est — 2026-08-20',
        '',
        'Partenza: Sede Vicenza — Viale della Scienza 12, Vicenza',
        '1. Pasticceria L\'Angolo & C. — Piazza dell\'Unità <1> "centro", Verona',
        '2. Caffè Perché — Via Città di Mestre 3, Padova',
        'Rientro: Sede Vicenza — Viale della Scienza 12, Vicenza',
      ].join('\n'),
    )
  })

  it('con più mezzi un blocco per mezzo con il suo nome, e in fondo le tappe senza un giro', () => {
    const text = addressListText(fixtureInput())
    const blocks = text.split('\n\n')
    expect(blocks).toHaveLength(4)
    expect(blocks[1].split('\n')[0]).toBe('Furgone 1 (GK 421 TR)')
    expect(blocks[2].split('\n')[0]).toBe('Camion 2 (FX 118 AB)')
    expect(blocks[3]).toBe(
      [
        'Tappe senza un giro',
        'Magazzino Nord — Via Roma 1, Trento',
        'Edicola Centrale — Via Garibaldi 5, Treviso',
      ].join('\n'),
    )
  })

  it('usa \\n e non \\r\\n: è testo da incollare, non un file', () => {
    expect(addressListText(fixtureInput())).not.toContain('\r')
  })

  it('un mezzo senza tappe non ha un blocco vuoto', () => {
    const input = fixtureInput()
    const idle = { ...input, parts: [{ ...input.parts[0], stops: [] }], unassignedStops: [] }
    expect(addressListText(idle)).toBe('Distribuzione Veneto / Nord-Est — 2026-08-20')
  })
})

describe('partPath — un mezzo senza tappe', () => {
  it('non ha un giro: nemmeno [sede, sede] con il rientro, che sarebbe un collegamento sede → sede', () => {
    const input = fixtureInput()
    const idle = { ...input.parts[0], stops: [], route: undefined }
    expect(partPath(input, idle)).toEqual([])
    expect(googleMapsLinks(partPath(input, idle))).toEqual([])
  })
})
