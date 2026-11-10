import { describe, expect, it } from 'vitest'
import { fixtureInput } from '@/services/export/export.fixtures'
import type { ExportBase } from '@/services/export/buildExportInput'
import { NO_LINK_PATH, NO_ROUTE, NO_STOPS, exportAvailability, totalStops } from './exportItems'
import { EXPORT_MENU } from './exportMenuModel'

function base(overrides: Partial<ExportBase> = {}): ExportBase {
  const { generatedAt: _instant, ...rest } = fixtureInput()
  return { ...rest, ...overrides }
}

describe('exportAvailability', () => {
  it('con tappe e percorsi aggiornati tutto è disponibile', () => {
    const availability = exportAvailability(base())
    expect(Object.values(availability).every((reason) => reason === null)).toBe(true)
  })

  it('senza nessuna tappa ogni voce è spenta e dice perché', () => {
    const empty = base({
      parts: base().parts.map((part) => ({ ...part, stops: [] })),
      unassignedStops: [],
    })
    expect(totalStops(empty)).toBe(0)
    for (const reason of Object.values(exportAvailability(empty))) expect(reason).toBe(NO_STOPS)
  })

  it('senza un percorso calcolato si spengono solo le voci che sui costi non hanno senso', () => {
    const noRoute = base({ parts: base().parts.map((part) => ({ ...part, route: undefined })) })
    const availability = exportAvailability(noRoute)
    expect(availability.costCsv).toBe(NO_ROUTE)
    expect(availability.costSummary).toBe(NO_ROUTE)
    // Le tappe si esportano comunque: i generatori dichiarano che manca la traccia.
    expect(availability.gpx).toBeNull()
    expect(availability.tripSheet).toBeNull()
  })

  it('un percorso invecchiato rispetto alle tappe non vale come percorso calcolato', () => {
    const [first, ...others] = base().parts
    const route = first.route
    if (!route) throw new Error('fixture senza percorso')
    const stale = { ...first, route: { ...route, stopIds: ['altra_tappa'] } }
    const parts = [stale, ...others.map((part) => ({ ...part, route: undefined }))]
    expect(exportAvailability(base({ parts })).costSummary).toBe(NO_ROUTE)
  })

  it('il collegamento Google Maps vuole almeno due punti', () => {
    const [first] = base().parts
    const lone = { ...first, stops: first.stops.slice(0, 1) }
    const alone = base({
      depot: undefined,
      parts: [lone],
      unassignedStops: [],
      trip: { ...base().trip, returnToDepot: false },
    })
    expect(exportAvailability(alone).googleMaps).toBe(NO_LINK_PATH)
  })

  it('ogni voce del menu ha una risposta, e nessuna voce è ripetuta', () => {
    const ids = EXPORT_MENU.flatMap((group) => group.entries.map((entry) => entry.id))
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.sort()).toEqual(Object.keys(exportAvailability(base())).sort())
  })
})
