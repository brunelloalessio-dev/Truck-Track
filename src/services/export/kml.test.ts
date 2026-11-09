import { describe, expect, it } from 'vitest'
import { buildKml } from './kml'
import { SYDNEY, fixtureInput } from './export.fixtures'
import { childNames, childText, parseXml } from './xmlTestHelpers'

const NS = 'http://www.opengis.net/kml/2.2'

function parse(xml: string) {
  const doc = parseXml(xml)
  const all = (name: string) => [...doc.getElementsByTagNameNS(NS, name)]
  return { doc, all }
}

/** I segnaposto di una cartella, dal nome del mezzo. */
function folderNamed(all: (name: string) => Element[], name: string): Element {
  const folder = all('Folder').find((item) => childText(item, 'name') === name)
  if (!folder) throw new Error(`cartella «${name}» non trovata`)
  return folder
}

describe('buildKml', () => {
  const kml = buildKml(fixtureInput())
  const { doc, all } = parse(kml)

  it('è un XML ben formato nello spazio dei nomi KML 2.2', () => {
    expect(doc.documentElement.localName).toBe('kml')
    expect(doc.documentElement.namespaceURI).toBe(NS)
    expect(all('Document')).toHaveLength(1)
  })

  it('ha una cartella per la sede, una per ogni mezzo e una per le tappe senza un giro', () => {
    expect(all('Folder').map((folder) => childText(folder, 'name'))).toEqual([
      'Sede',
      'Furgone 1 (GK 421 TR)',
      'Camion 2 (FX 118 AB)',
      'Tappe senza un giro',
    ])
  })

  it('le coordinate sono lon,lat,0 — il contrario di come si dicono a voce', () => {
    const point = folderNamed(all, 'Sede').getElementsByTagNameNS(NS, 'coordinates')[0]
    expect(point.textContent).toBe('11.5416,45.5455,0')
  })

  it('con una longitudine sopra i 90 gradi lon e lat non si scambiano', () => {
    const sydney = fixtureInput({ depot: { ...fixtureInput().depot!, ...SYDNEY, id: 'dep_t1' } })
    const point = parse(buildKml(sydney)).all('coordinates')[0]
    expect(point.textContent).toBe('151.2093,-33.8688,0')
  })

  it("i segnaposto portano nome numerato e descrizione con orario e note, nell'ordine dello schema", () => {
    const furgone = folderNamed(all, 'Furgone 1 (GK 421 TR)')
    const first = furgone.getElementsByTagNameNS(NS, 'Placemark')[0]
    expect(childNames(first)).toEqual(['name', 'description', 'Point'])
    expect(childText(first, 'name')).toBe("1. Pasticceria L'Angolo & C.")
    expect(childText(first, 'description')).toContain('Arrivo previsto 08:30')
    expect(childText(first, 'description')).toContain('Piazza dell\'Unità <1> "centro", Verona')
  })

  it('la linea del percorso ha tutti i punti della geometria, con lo stile scuro', () => {
    const furgone = folderNamed(all, 'Furgone 1 (GK 421 TR)')
    const placemarks = [...furgone.getElementsByTagNameNS(NS, 'Placemark')]
    const line = placemarks.find(
      (item) => item.getElementsByTagNameNS(NS, 'LineString').length > 0,
    )!
    expect(childNames(line)).toEqual(['name', 'styleUrl', 'LineString'])
    expect(childText(line, 'styleUrl')).toBe('#truck-track-route')
    const tuples = (line.getElementsByTagNameNS(NS, 'coordinates')[0].textContent ?? '').split(' ')
    expect(tuples).toHaveLength(6)
    expect(tuples[2]).toBe('10.9916,45.4384,0')

    const color = all('color')[0].textContent
    // KML scrive aabbggrr: opaco, `#101012` della mappa con i canali invertiti. Nessun colore decorativo.
    expect(color).toBe('ff121010')
  })

  it('la linea di un percorso in stima lo dichiara', () => {
    const camion = folderNamed(all, 'Camion 2 (FX 118 AB)')
    const names = [...camion.getElementsByTagNameNS(NS, 'name')].map((n) => n.textContent)
    expect(names).toContain("Percorso — stima in linea d'aria")
  })

  it('la descrizione del documento porta gli avvisi', () => {
    const description = childText(all('Document')[0], 'description') ?? ''
    expect(description).toContain("stima in linea d'aria")
    expect(description).toContain('2 tappe non sono assegnate')
  })

  it("non usa CDATA: l'escape basta, e un `]]>` nel testo non può rompere il file", () => {
    expect(kml).not.toContain('CDATA')
  })
})

describe('buildKml — percorso non più valido', () => {
  it('non esporta la linea di un percorso vecchio, ma tiene i segnaposto', () => {
    const input = fixtureInput()
    const stale = {
      ...input,
      parts: [{ ...input.parts[0], stops: [...input.parts[0].stops].reverse() }],
      unassignedStops: [],
    }
    const { all } = parse(buildKml(stale))
    expect(all('LineString')).toHaveLength(0)
    expect(
      folderNamed(all, 'Furgone 1 (GK 421 TR)').getElementsByTagNameNS(NS, 'Placemark'),
    ).toHaveLength(2)
    expect(childText(all('Document')[0], 'description')).toContain('non è aggiornato')
  })

  it('una geometria con un punto solo non è una linea e non si scrive', () => {
    const input = fixtureInput()
    const part = {
      ...input.parts[0],
      route: { ...input.parts[0].route!, geometry: [[11.5, 45.5] as [number, number]] },
    }
    const { all } = parse(buildKml({ ...input, parts: [part], unassignedStops: [] }))
    expect(all('LineString')).toHaveLength(0)
  })
})
