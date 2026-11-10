import { afterEach, describe, expect, it, vi } from 'vitest'
import { geocode, regionFromNominatim, regionFromOrs, reverseGeocode } from './geocoding'

/**
 * La regione dal geocoder — Step 19. **Le risposte qui sotto sono costruite sulla forma documentata
 * dei due servizi, non registrate da una chiamata vera**: il repository non fa chiamate di rete nei
 * test, e la quota è contata. Che Pelias metta la provincia in `region` e la regione in
 * `macroregion` per l'Italia è la forma di Who's On First; va riverificato su una risposta reale la
 * prima volta che la schermata la mostra.
 */

afterEach(() => {
  vi.unstubAllGlobals()
})

function respondWith(body: unknown) {
  const fetchMock = vi.fn(
    async (_input: unknown, _init?: unknown) => new Response(JSON.stringify(body), { status: 200 }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('regionFromOrs', () => {
  it('legge la macroregione, non la provincia', () => {
    expect(regionFromOrs({ region: 'Firenze', macroregion: 'Toscana' })).toBe('Toscana')
  })

  it('accetta il nome inglese', () => {
    expect(regionFromOrs({ region: 'Bari', macroregion: 'Apulia' })).toBe('Puglia')
  })

  it('senza macroregione usa `region` solo se è una regione', () => {
    expect(regionFromOrs({ region: 'Veneto' })).toBe('Veneto')
    expect(regionFromOrs({ region: 'Firenze' })).toBeUndefined()
    expect(regionFromOrs({})).toBeUndefined()
  })
})

describe('regionFromNominatim', () => {
  it('riconduce i nomi bilingui a uno', () => {
    expect(regionFromNominatim({ state: 'Trentino-Alto Adige/Südtirol' })).toBe(
      'Trentino-Alto Adige',
    )
    expect(regionFromNominatim({ state: "Valle d'Aosta / Vallée d'Aoste" })).toBe("Valle d'Aosta")
    expect(regionFromNominatim({ state: 'Sardegna/Sardigna' })).toBe('Sardegna')
  })

  it('senza indirizzo, o con un indirizzo senza regione, non inventa', () => {
    expect(regionFromNominatim(undefined)).toBeUndefined()
    expect(regionFromNominatim({})).toBeUndefined()
  })
})

describe('geocode e reverseGeocode portano la regione nel risultato', () => {
  it('Nominatim: la ricerca chiede i dettagli dell’indirizzo e ne legge la regione', async () => {
    const fetchMock = respondWith([
      {
        display_name: 'Piazza della Signoria, Firenze, Toscana, Italia',
        name: 'Piazza della Signoria',
        lon: '11.2556',
        lat: '43.7696',
        address: { state: 'Toscana' },
      },
    ])
    const [first] = await geocode('piazza della signoria firenze regione-nominatim')
    expect(first?.region).toBe('Toscana')
    const url = new URL(String(fetchMock.mock.calls[0]?.[0]))
    expect(url.searchParams.get('addressdetails')).toBe('1')
  })

  it('OpenRouteService: la ricerca legge la macroregione', async () => {
    respondWith({
      features: [
        {
          geometry: { coordinates: [16.87, 41.12] },
          properties: {
            name: 'Bari',
            label: 'Bari, BA, Italia',
            region: 'Bari',
            macroregion: 'Puglia',
          },
        },
      ],
    })
    const [first] = await geocode('bari regione-ors', 'chiave-di-prova')
    expect(first?.region).toBe('Puglia')
  })

  it('Nominatim inverso: la regione arriva dall’indirizzo che la risposta porta di suo', async () => {
    respondWith({
      display_name: 'Via Roma, Lecce, Puglia, Italia',
      name: 'Via Roma',
      lon: '18.1718',
      lat: '40.3527',
      address: { state: 'Puglia' },
    })
    const found = await reverseGeocode(18.17181, 40.35271)
    expect(found?.region).toBe('Puglia')
  })

  it('una risposta senza regione dà un risultato senza regione', async () => {
    respondWith({
      features: [
        { geometry: { coordinates: [12.5, 41.9] }, properties: { name: 'Roma', region: 'Roma' } },
      ],
    })
    const [first] = await geocode('roma senza-regione', 'chiave-di-prova')
    expect(first?.region).toBeUndefined()
  })
})

describe('geocode con una zona preferita', () => {
  const depot = { lng: 11.2556, lat: 43.7696 }

  it('Nominatim: manda un riquadro preferito e NON lo rende un filtro', async () => {
    const fetchMock = respondWith([])
    await geocode('via roma 12 vicino-nominatim', undefined, depot)
    const url = new URL(String(fetchMock.mock.calls[0]?.[0]))
    expect(url.searchParams.get('viewbox')).toBe('10.3,44.8,12.3,42.8')
    expect(url.searchParams.get('bounded')).toBeNull()
  })

  it('OpenRouteService: manda il punto di focus, con le coordinate arrotondate a 0,1°', async () => {
    const fetchMock = respondWith({ features: [] })
    await geocode('via roma 12 vicino-ors', 'chiave-di-prova', depot)
    const url = new URL(String(fetchMock.mock.calls[0]?.[0]))
    expect(url.searchParams.get('focus.point.lon')).toBe('11.3')
    expect(url.searchParams.get('focus.point.lat')).toBe('43.8')
    expect(url.searchParams.get('boundary.country')).toBe('IT')
  })

  it('senza zona la richiesta è quella di prima, parametro per parametro', async () => {
    const fetchMock = respondWith([])
    await geocode('via roma 12 senza-zona-nominatim')
    const url = new URL(String(fetchMock.mock.calls[0]?.[0]))
    expect(url.searchParams.has('viewbox')).toBe(false)
  })

  it('una zona con coordinate non valide si ignora invece di spedire NaN', async () => {
    const fetchMock = respondWith({ features: [] })
    await geocode('via roma 12 zona-rotta-ors', 'chiave-di-prova', { lng: Number.NaN, lat: 43 })
    const url = new URL(String(fetchMock.mock.calls[0]?.[0]))
    expect(url.searchParams.has('focus.point.lon')).toBe(false)
  })

  it('la zona sta nella chiave di cache: un altra sede rifà la richiesta, la stessa no', async () => {
    const fetchMock = respondWith([])
    await geocode('via garibaldi 3 chiave-zona', undefined, depot)
    await geocode('via garibaldi 3 chiave-zona', undefined, depot)
    await geocode('via garibaldi 3 chiave-zona', undefined, { lng: 9.19, lat: 45.46 })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
