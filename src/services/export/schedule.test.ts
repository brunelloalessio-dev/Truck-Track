import { describe, expect, it } from 'vitest'
import { clockWithDay, currentRoute, expectedLegCount, partSchedule, windowLabel } from './schedule'
import { fixtureInput, fixtureStop } from './export.fixtures'

/**
 * Gli orari sono calcolati **a mano** sul viaggio di prova (vedi `export.fixtures.ts`): partenza
 * 08:00; sede → Pasticceria 30 min, sosta 25; → Caffè 15 min, sosta 10; → sede 60 min.
 */

describe('currentRoute', () => {
  it('restituisce il percorso quando descrive le tappe nello stesso ordine', () => {
    const [part] = fixtureInput().parts
    expect(currentRoute(part)?.id).toBe('rt_1')
  })

  it('non lo restituisce se le tappe sono state riordinate dopo il calcolo', () => {
    const [part] = fixtureInput().parts
    const reordered = { ...part, stops: [...part.stops].reverse() }
    expect(currentRoute(reordered)).toBeUndefined()
  })

  it('non lo restituisce se una tappa è stata aggiunta o tolta', () => {
    const [part] = fixtureInput().parts
    expect(currentRoute({ ...part, stops: part.stops.slice(0, 1) })).toBeUndefined()
    const extra = fixtureStop({ id: 'st_x', seq: 9 })
    expect(currentRoute({ ...part, stops: [...part.stops, extra] })).toBeUndefined()
  })

  it('non lo restituisce se il percorso non esiste', () => {
    const [part] = fixtureInput().parts
    expect(currentRoute({ ...part, route: undefined })).toBeUndefined()
  })
})

describe('expectedLegCount', () => {
  const { trip } = fixtureInput()

  it('conta una tratta per tappa, più il rientro', () => {
    expect(expectedLegCount(trip, 2)).toBe(3)
    expect(expectedLegCount({ ...trip, returnToDepot: false }, 2)).toBe(2)
  })

  it('un giro senza tappe non ha tratte, nemmeno con il rientro', () => {
    expect(expectedLegCount(trip, 0)).toBe(0)
  })
})

describe('partSchedule', () => {
  it('somma guida e sosta: arrivo, ripartenza e rientro in minuti dalla mezzanotte', () => {
    const { trip, parts } = fixtureInput()
    const schedule = partSchedule(trip, parts[0])

    // 480 + 30 = 510 (08:30); + 25 di sosta = 535 (08:55); + 15 = 550 (09:10); + 10 = 560;
    // rientro: 560 + 60 = 620 (10:20).
    expect(schedule?.timings).toEqual([
      { arrivalMinutes: 510, departureMinutes: 535 },
      { arrivalMinutes: 550, departureMinutes: 560 },
    ])
    expect(schedule?.returnMinutes).toBe(620)
  })

  it('differisce dal cumulo della sola guida che si vede a video: la sosta conta', () => {
    const { trip, parts } = fixtureInput()
    const schedule = partSchedule(trip, parts[0])
    // A video (`RouteLegsSummary`) la seconda tappa è 480 + 30 + 15 = 525 (08:45): senza i 25 minuti
    // di scarico della prima. Il foglio dell'autista dice 09:10, e questo è il caso che lo prova.
    expect(schedule?.timings[1].arrivalMinutes).toBe(550)
    expect(schedule?.timings[1].arrivalMinutes).not.toBe(525)
  })

  it("senza rientro non c'è l'ultima tratta, e il rientro è null", () => {
    const { trip, parts } = fixtureInput()
    const noReturn = { ...trip, returnToDepot: false }
    const part = {
      ...parts[0],
      route: { ...parts[0].route!, legs: parts[0].route!.legs!.slice(0, 2) },
    }
    const schedule = partSchedule(noReturn, part)
    expect(schedule?.returnMinutes).toBeNull()
    expect(schedule?.timings).toHaveLength(2)
  })

  it('non inventa un orario: null senza partenza, senza tratte, o con un numero di tratte sbagliato', () => {
    const { trip, parts } = fixtureInput()
    const part = parts[0]
    expect(partSchedule({ ...trip, startTimeMinutes: undefined }, part)).toBeNull()
    expect(partSchedule(trip, { ...part, route: { ...part.route!, legs: undefined } })).toBeNull()
    expect(
      partSchedule(trip, { ...part, route: { ...part.route!, legs: part.route!.legs!.slice(1) } }),
    ).toBeNull()
  })

  it('non dà orari con un percorso che non descrive più le tappe', () => {
    const { trip, parts } = fixtureInput()
    expect(partSchedule(trip, { ...parts[0], stops: [...parts[0].stops].reverse() })).toBeNull()
  })
})

describe('clockWithDay', () => {
  it("scrive l'orario semplice nel giorno di partenza", () => {
    expect(clockWithDay(510)).toBe('08:30')
    expect(clockWithDay(0)).toBe('00:00')
  })

  it('segna il giorno dopo, che clock() da solo toglierebbe', () => {
    // 1510 minuti = 25:10, cioè l'una e dieci della notte seguente.
    expect(clockWithDay(1510)).toBe('01:10 (+1 g)')
  })

  it('arrotonda prima di contare i giorni: 1439,7 è già la mezzanotte successiva', () => {
    expect(clockWithDay(1439.7)).toBe('00:00 (+1 g)')
    expect(clockWithDay(1439.2)).toBe('23:59')
  })
})

describe('windowLabel', () => {
  it('scrive la finestra come "08:00 – 12:00"', () => {
    expect(
      windowLabel(
        fixtureStop({ id: 's', seq: 0, timeWindow: { fromMinutes: 480, toMinutes: 720 } }),
      ),
    ).toBe('08:00 – 12:00')
  })

  it('scrive la fine giornata come 24:00 e non come 00:00', () => {
    // `clock(1440)` dà «00:00»: una finestra fino a fine giornata si leggerebbe «14:00 – 00:00».
    expect(
      windowLabel(
        fixtureStop({ id: 's', seq: 0, timeWindow: { fromMinutes: 840, toMinutes: 1440 } }),
      ),
    ).toBe('14:00 – 24:00')
  })

  it('una tappa senza finestra non ne ha', () => {
    expect(windowLabel(fixtureStop({ id: 's', seq: 0, timeWindow: undefined }))).toBeNull()
  })
})

describe('partSchedule — bordi', () => {
  it('una partenza a mezzanotte (0) è una partenza, non un valore mancante', () => {
    const { trip, parts } = fixtureInput()
    const schedule = partSchedule({ ...trip, startTimeMinutes: 0 }, parts[0])
    expect(schedule?.timings[0]).toEqual({ arrivalMinutes: 30, departureMinutes: 55 })
  })

  it('i minuti di sosta frazionari scorrono sugli orari successivi', () => {
    const { trip, parts } = fixtureInput()
    const part = {
      ...parts[0],
      stops: parts[0].stops.map((stop, index) =>
        index === 0 ? { ...stop, serviceMinutes: 7.5 } : stop,
      ),
    }
    // 480 + 30 = 510; sosta 7,5 → 517,5; + 15 = 532,5 di arrivo alla seconda tappa.
    expect(partSchedule(trip, part)?.timings[1].arrivalMinutes).toBe(532.5)
  })

  it('un giro senza tappe e senza tratte ha una pianificazione vuota, non un errore', () => {
    const { trip, parts } = fixtureInput()
    const idle = { ...parts[0], stops: [], route: { ...parts[0].route!, stopIds: [], legs: [] } }
    expect(partSchedule(trip, idle)).toEqual({ timings: [], returnMinutes: null })
  })
})
