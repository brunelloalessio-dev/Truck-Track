import { describe, expect, it } from 'vitest'
import { buildGeoJson } from './geojson'
import { SYDNEY, fixtureInput } from './export.fixtures'

interface GeoFeature {
  type: string
  geometry: { type: string; coordinates: unknown }
  properties: Record<string, unknown>
}

function parse(input = fixtureInput()) {
  const collection = JSON.parse(buildGeoJson(input)) as {
    type: string
    name: string
    generatedAt: string
    warnings: string[]
    features: GeoFeature[]
  }
  const ofKind = (kind: string) => collection.features.filter((f) => f.properties.kind === kind)
  return { collection, ofKind }
}

describe('buildGeoJson', () => {
  const { collection, ofKind } = parse()

  it('è una FeatureCollection con nome, generatore e istante UTC come membri esterni', () => {
    expect(collection.type).toBe('FeatureCollection')
    expect(collection.name).toBe('Distribuzione Veneto / Nord-Est')
    expect(collection.generatedAt).toBe('2026-11-09T10:15:00.000Z')
  })

  it('ha una feature per la sede, per ogni tappa, per ogni percorso e per le tappe senza giro', () => {
    expect(ofKind('depot')).toHaveLength(1)
    expect(ofKind('stop')).toHaveLength(4)
    expect(ofKind('route')).toHaveLength(2)
    expect(ofKind('unassigned_stop')).toHaveLength(2)
    expect(collection.features).toHaveLength(9)
  })

  it('le posizioni sono [longitudine, latitudine]', () => {
    expect(ofKind('depot')[0].geometry).toEqual({ type: 'Point', coordinates: [11.5416, 45.5455] })
  })

  it('con una longitudine sopra i 90 gradi lng e lat non si scambiano, sul punto e sulla linea', () => {
    const input = fixtureInput({ depot: { ...fixtureInput().depot!, ...SYDNEY, id: 'dep_t1' } })
    expect(parse(input).ofKind('depot')[0].geometry.coordinates).toEqual([151.2093, -33.8688])

    const base = fixtureInput()
    const part = {
      ...base.parts[0],
      route: {
        ...base.parts[0].route!,
        geometry: [
          [151.2093, -33.8688],
          [151.3, -33.9],
        ] as [number, number][],
      },
    }
    const line = parse({ ...base, parts: [part], unassignedStops: [] }).ofKind('route')[0]
    expect(line.geometry).toEqual({
      type: 'LineString',
      coordinates: [
        [151.2093, -33.8688],
        [151.3, -33.9],
      ],
    })
  })

  it('la linea ha tutte le posizioni della geometria, e le proprietà in unità di base', () => {
    const line = ofKind('route')[0]
    expect((line.geometry.coordinates as unknown[]).length).toBe(6)
    expect(line.properties).toMatchObject({
      vehicle: 'Furgone 1',
      plate: 'GK 421 TR',
      distanceM: 140_000,
      durationS: 6_300,
      provider: 'ors',
    })
    expect(ofKind('route')[1].properties.provider).toBe('estimate')
  })

  it('le tappe portano posizione nel giro, carico in kg e m³, e gli orari in minuti', () => {
    const first = ofKind('stop')[0].properties
    expect(first).toMatchObject({
      sequence: 1,
      vehicle: 'Furgone 1',
      label: "Pasticceria L'Angolo & C.",
      address: 'Piazza dell\'Unità <1> "centro", Verona',
      demandKg: 620,
      demandM3: 4.2,
      demandPallets: 3,
      serviceMinutes: 25,
      timeWindow: '08:00 – 12:00',
      arrivalMinutes: 510,
      departureMinutes: 535,
      notes: '=SOMMA(A1:A9)',
    })
  })

  it('una tappa senza giro ha vehicle e sequence nulli e nessun orario', () => {
    const loose = ofKind('unassigned_stop')[0].properties
    expect(loose).toMatchObject({ vehicle: null, sequence: null, label: 'Magazzino Nord' })
    expect('arrivalMinutes' in loose).toBe(false)
  })

  it('gli avvisi viaggiano nel file', () => {
    expect(collection.warnings).toHaveLength(2)
    expect(collection.warnings[1]).toContain('2 tappe non sono assegnate')
  })

  it('non esporta la linea di un percorso che non descrive più le tappe', () => {
    const input = fixtureInput()
    const stale = {
      ...input,
      parts: [{ ...input.parts[0], stops: [...input.parts[0].stops].reverse() }],
      unassignedStops: [],
    }
    const result = parse(stale)
    expect(result.ofKind('route')).toHaveLength(0)
    expect(result.ofKind('stop')).toHaveLength(2)
    expect(result.collection.warnings[0]).toContain('non è aggiornato')
  })

  it('una geometria con meno di due posizioni non è una LineString valida e non si scrive', () => {
    const input = fixtureInput()
    const part = {
      ...input.parts[0],
      route: { ...input.parts[0].route!, geometry: [[11.5, 45.5]] as [number, number][] },
    }
    expect(parse({ ...input, parts: [part], unassignedStops: [] }).ofKind('route')).toHaveLength(0)
  })
})
