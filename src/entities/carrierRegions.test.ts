import { describe, expect, it } from 'vitest'
import { canonicalRegion, ITALIAN_REGIONS, regionKey } from './carrierRegions'

describe('canonicalRegion', () => {
  it('le regioni sono venti, e ognuna riconosce sé stessa', () => {
    expect(ITALIAN_REGIONS).toHaveLength(20)
    for (const region of ITALIAN_REGIONS) expect(canonicalRegion(region)).toBe(region)
  })

  it('tollera maiuscole, trattini e spazi', () => {
    expect(canonicalRegion('  TOSCANA ')).toBe('Toscana')
    expect(canonicalRegion('Friuli Venezia Giulia')).toBe('Friuli-Venezia Giulia')
    expect(canonicalRegion('emilia romagna')).toBe('Emilia-Romagna')
  })

  it('riconduce i nomi bilingui di Nominatim alla prima lingua', () => {
    expect(canonicalRegion('Trentino-Alto Adige/Südtirol')).toBe('Trentino-Alto Adige')
    expect(canonicalRegion("Valle d'Aosta / Vallée d'Aoste")).toBe("Valle d'Aosta")
  })

  it('riconosce i nomi inglesi che Pelias può restituire', () => {
    expect(canonicalRegion('Tuscany')).toBe('Toscana')
    expect(canonicalRegion('Apulia')).toBe('Puglia')
    expect(canonicalRegion('Aosta Valley')).toBe("Valle d'Aosta")
  })

  it('una provincia, un testo vuoto o niente non sono una regione', () => {
    for (const raw of ['Firenze', 'Bari', '', '   ', '/', undefined, null]) {
      expect(canonicalRegion(raw)).toBeUndefined()
    }
  })

  it('la chiave non distingue gli accenti', () => {
    expect(regionKey('Vallée')).toBe(regionKey('Vallee'))
  })
})
