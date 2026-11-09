import { describe, expect, it } from 'vitest'
import { buildGpx } from './gpx'
import { SYDNEY, fixtureInput, fixtureStop } from './export.fixtures'
import { childNames, childText, parseXml } from './xmlTestHelpers'

const NS = 'http://www.topografix.com/GPX/1/1'

function parse(xml: string) {
  const doc = parseXml(xml)
  const all = (name: string) => [...doc.getElementsByTagNameNS(NS, name)]
  return { doc, all }
}

describe('buildGpx', () => {
  const gpx = buildGpx(fixtureInput())
  const { doc, all } = parse(gpx)

  it('è un XML ben formato nello spazio dei nomi GPX 1.1, con la dichiarazione UTF-8', () => {
    expect(gpx.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n')).toBe(true)
    expect(doc.documentElement.localName).toBe('gpx')
    expect(doc.documentElement.namespaceURI).toBe(NS)
    expect(doc.documentElement.getAttribute('version')).toBe('1.1')
    expect(doc.documentElement.getAttribute('creator')).toBe('Truck Track')
  })

  it("segue l'ordine dello schema: metadata, poi wpt, poi rte, poi trk", () => {
    const order = childNames(doc.documentElement)
    const firstOf = (name: string) => order.indexOf(name)
    const lastOf = (name: string) => order.lastIndexOf(name)
    expect(order[0]).toBe('metadata')
    expect(lastOf('wpt')).toBeLessThan(firstOf('rte'))
    expect(lastOf('rte')).toBeLessThan(firstOf('trk'))
  })

  it("i metadati portano il nome, la descrizione con gli avvisi e l'istante UTC dell'esportazione", () => {
    const metadata = all('metadata')[0]
    expect(childNames(metadata)).toEqual(['name', 'desc', 'time'])
    expect(childText(metadata, 'name')).toBe('Distribuzione Veneto / Nord-Est')
    expect(childText(metadata, 'time')).toBe('2026-11-09T10:15:00.000Z')
    const desc = childText(metadata, 'desc') ?? ''
    expect(desc).toContain('Trasporti Ferrari & Figli S.r.l. — viaggio del 2026-08-20')
    // Gli avvisi viaggiano nel file: chi lo riceve non vede il banner dell'interfaccia.
    expect(desc).toContain("stima in linea d'aria")
    expect(desc).toContain('2 tappe non sono assegnate')
  })

  it('scrive un wpt per la sede, per ogni tappa dei mezzi e per le tappe senza un giro', () => {
    const wpts = all('wpt')
    // sede + 4 tappe assegnate + 2 senza giro
    expect(wpts).toHaveLength(7)
    expect(wpts.map((w) => childText(w, 'type'))).toEqual([
      'Sede',
      'Tappa',
      'Tappa',
      'Tappa',
      'Tappa',
      'Tappa non assegnata',
      'Tappa non assegnata',
    ])
  })

  it("le coordinate sono in gradi decimali, con il punto, e nell'ordine giusto", () => {
    const depot = all('wpt')[0]
    expect(depot.getAttribute('lat')).toBe('45.5455')
    expect(depot.getAttribute('lon')).toBe('11.5416')
    const pasticceria = all('wpt')[1]
    expect(pasticceria.getAttribute('lat')).toBe('45.4384')
    expect(pasticceria.getAttribute('lon')).toBe('10.9916')
  })

  it('con una longitudine sopra i 90 gradi lat e lon non si scambiano', () => {
    const sydney = fixtureInput({
      depot: { ...fixtureInput().depot!, ...SYDNEY, id: 'dep_t1' },
    })
    const wpt = parse(buildGpx(sydney)).all('wpt')[0]
    expect(wpt.getAttribute('lat')).toBe('-33.8688')
    expect(wpt.getAttribute('lon')).toBe('151.2093')
  })

  it("il wpt ha name, desc e type in questo ordine, con il testo identico all'originale", () => {
    const pasticceria = all('wpt')[1]
    expect(childNames(pasticceria)).toEqual(['name', 'desc', 'type'])
    expect(childText(pasticceria, 'name')).toBe("1. Pasticceria L'Angolo & C.")
    const desc = childText(pasticceria, 'desc') ?? ''
    expect(desc).toBe(
      [
        'Piazza dell\'Unità <1> "centro", Verona',
        'Arrivo previsto 08:30',
        'Finestra 08:00 – 12:00',
        'Note: =SOMMA(A1:A9)',
      ].join('\n'),
    )
  })

  it('un rte per mezzo con la sequenza sede → tappe → sede', () => {
    const routes = all('rte')
    expect(routes).toHaveLength(2)
    expect(childText(routes[0], 'name')).toBe('Furgone 1 (GK 421 TR)')
    const names = [...routes[0].getElementsByTagNameNS(NS, 'rtept')].map((p) =>
      childText(p, 'name'),
    )
    expect(names).toEqual([
      'Sede Vicenza',
      "1. Pasticceria L'Angolo & C.",
      '2. Caffè Perché',
      'Sede Vicenza',
    ])
  })

  it('un trk per ogni percorso valido, con tutti i punti della geometria', () => {
    const tracks = all('trk')
    expect(tracks).toHaveLength(2)
    expect(childText(tracks[0], 'name')).toBe('Furgone 1 (GK 421 TR)')
    const points = [...tracks[0].getElementsByTagNameNS(NS, 'trkpt')]
    expect(points).toHaveLength(6)
    expect(points[2].getAttribute('lat')).toBe('45.4384')
    expect(points[2].getAttribute('lon')).toBe('10.9916')
  })

  it('la traccia di un percorso in stima lo dichiara nel nome', () => {
    expect(childText(all('trk')[1], 'name')).toBe("Camion 2 (FX 118 AB) — stima in linea d'aria")
  })

  it('non scrive nessun time per i punti: gli orari sono ora locale, non istanti', () => {
    expect(all('wpt').flatMap((w) => childNames(w))).not.toContain('time')
    expect(all('trkpt').flatMap((p) => childNames(p))).toHaveLength(0)
    // L'unico `time` del file è quello dei metadati.
    expect(all('time')).toHaveLength(1)
  })
})

describe('buildGpx — percorso non più valido', () => {
  const input = fixtureInput()
  const reordered = {
    ...input,
    parts: [{ ...input.parts[0], stops: [...input.parts[0].stops].reverse() }, input.parts[1]],
  }
  const { all } = parse(buildGpx(reordered))

  it('non esporta la traccia di un percorso vecchio, e lo dice nei metadati', () => {
    expect(all('trk')).toHaveLength(1)
    expect(childText(all('trk')[0], 'name')).toContain('Camion 2')
    expect(childText(all('metadata')[0], 'desc')).toContain('non è aggiornato rispetto alle tappe')
  })

  it('il percorso (rte) resta, perché è la sequenza delle tappe di adesso e non ha geometria', () => {
    const names = [...all('rte')[0].getElementsByTagNameNS(NS, 'rtept')].map((p) =>
      childText(p, 'name'),
    )
    expect(names.slice(1, 3)).toEqual(['1. Caffè Perché', "2. Pasticceria L'Angolo & C."])
  })
})

describe('buildGpx — testi ostili', () => {
  it('un indirizzo con caratteri illegali in XML non rompe il documento', () => {
    const input = fixtureInput()
    const nasty = fixtureStop({
      id: 'st_1',
      seq: 0,
      label: 'Bar \u0000 Sport & Co',
      address: 'Via \u0008 <b>Roma</b>',
      assignedVehicleId: 'veh_t1',
    })
    const part = { ...input.parts[0], stops: [nasty], route: undefined }
    const { all } = parse(buildGpx({ ...input, parts: [part], unassignedStops: [] }))
    expect(childText(all('wpt')[1], 'name')).toBe('1. Bar  Sport & Co')
    expect(childText(all('wpt')[1], 'desc')).toContain('Via  <b>Roma</b>')
  })

  it('senza sede né percorsi esporta comunque i punti', () => {
    const input = fixtureInput({
      depot: undefined,
      parts: [],
      unassignedStops: fixtureInput().unassignedStops,
    })
    const { all } = parse(buildGpx(input))
    expect(all('wpt')).toHaveLength(2)
    expect(all('rte')).toHaveLength(0)
    expect(all('trk')).toHaveLength(0)
  })
})

describe('buildGpx — rientro e geometrie troppo corte', () => {
  it("il punto di rientro del percorso porta l'arrivo previsto alla sede", () => {
    const { all } = parse(buildGpx(fixtureInput()))
    const points = [...all('rte')[0].getElementsByTagNameNS(NS, 'rtept')]
    // 560 (ultima ripartenza) + 60 minuti di rientro = 620 = 10:20.
    expect(childText(points[3], 'desc')).toBe('Rientro previsto 10:20')
    expect(childText(points[0], 'desc')).toBeUndefined()
  })

  it('una geometria con un punto solo non è una traccia e non si scrive', () => {
    const input = fixtureInput()
    const part = {
      ...input.parts[0],
      route: { ...input.parts[0].route!, geometry: [[11.5, 45.5]] as [number, number][] },
    }
    const { all } = parse(buildGpx({ ...input, parts: [part], unassignedStops: [] }))
    expect(all('trk')).toHaveLength(0)
  })
})
