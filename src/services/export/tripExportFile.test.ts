import { describe, expect, it } from 'vitest'
import backupV1 from '@/db/backup-v1.fixture.json'
import {
  TripExportError,
  buildTripExportFile,
  parseTripExport,
  serializeTripExport,
} from './tripExportFile'
import { PERSONAL_DATA_NOTICE, TRIP_EXPORT_FORMAT_VERSION } from './tripExportSchema'
import { fixtureInput } from './export.fixtures'

/** Il file valido del viaggio di prova, come oggetto modificabile da un caso di test. */
function validObject(): Record<string, unknown> {
  return JSON.parse(serializeTripExport(fixtureInput())) as Record<string, unknown>
}

function parseObject(value: unknown): unknown {
  return parseTripExport(JSON.stringify(value))
}

function messageOf(action: () => unknown): string {
  try {
    action()
  } catch (error) {
    expect(error).toBeInstanceOf(TripExportError)
    return (error as Error).message
  }
  throw new Error('Nessun errore sollevato')
}

describe('il contenuto del file', () => {
  const file = buildTripExportFile(fixtureInput())

  it('porta il contrassegno del viaggio e la versione propria del formato', () => {
    expect(file).toMatchObject({ app: 'truck-track', kind: 'trip', formatVersion: 1 })
    expect(TRIP_EXPORT_FORMAT_VERSION).toBe(1)
    expect(file.exportedAt).toBe('2026-11-09T10:15:00.000Z')
  })

  it("dichiara che contiene dati personali (D25), con l'avviso scritto", () => {
    expect(file.containsPersonalData).toBe(true)
    expect(file.personalDataNotice).toBe(PERSONAL_DATA_NOTICE)
    expect(PERSONAL_DATA_NOTICE).toContain("nome dell'autista")
  })

  it('di ogni autista porta solo id e nome: patente, telefono e posta non servono a un viaggio', () => {
    expect(file.drivers).toEqual([{ id: 'drv_t1', name: 'Marco Bianchi' }])
    expect(Object.keys(file.drivers[0])).toEqual(['id', 'name'])
  })

  it('porta tutte le tappe, in ordine di viaggio, comprese quelle senza un giro', () => {
    expect(file.stops.map((stop) => stop.id)).toEqual([
      'st_1',
      'st_2',
      'st_3',
      'st_4',
      'st_5',
      'st_6',
    ])
  })

  it('porta i soli mezzi del viaggio e i loro percorsi, e la sede', () => {
    expect(file.vehicles.map((vehicle) => vehicle.id)).toEqual(['veh_t1', 'veh_t2'])
    expect(file.routes.map((route) => route.id)).toEqual(['rt_1', 'rt_2'])
    expect(file.depot?.id).toBe('dep_t1')
    expect(file.company).toEqual({
      id: 'co_t1',
      name: 'Trasporti Ferrari & Figli S.r.l.',
      kind: 'business',
    })
  })

  it('porta gli avvisi di esportazione, perché il file resta a chi lo riceve', () => {
    expect(file.warnings).toHaveLength(2)
    expect(file.warnings[0]).toContain("stima in linea d'aria")
  })

  it('i percorsi non più validi non si esportano, e gli avvisi lo dicono', () => {
    const input = fixtureInput()
    const stale = {
      ...input,
      parts: [{ ...input.parts[0], stops: [...input.parts[0].stops].reverse() }],
    }
    const staleFile = buildTripExportFile({ ...stale, unassignedStops: [] })
    expect(staleFile.routes).toHaveLength(0)
    expect(staleFile.warnings[0]).toContain('non è aggiornato')
  })

  it('una sede diversa da quella del viaggio non diventa «la sede del viaggio»', () => {
    // Il pianificatore ripiega sulla prima sede se quella del viaggio non si trova: il file non la
    // spaccia per la sede del viaggio, o il suo lettore lo rifiuterebbe.
    const input = fixtureInput()
    const fallback = buildTripExportFile({ ...input, depot: { ...input.depot!, id: 'dep_altra' } })
    expect(fallback.depot).toBeNull()
    expect(() => parseTripExport(JSON.stringify(fallback))).not.toThrow()
  })
})

describe('il giro di andata e ritorno', () => {
  it('serializzare e rileggere restituisce lo stesso viaggio', () => {
    const input = fixtureInput()
    const read = parseTripExport(serializeTripExport(input))
    expect(read).toEqual(buildTripExportFile(input))
  })

  it('i valori che contano arrivano intatti: accenti, caratteri speciali, a capo, geometria', () => {
    const read = parseTripExport(serializeTripExport(fixtureInput()))
    expect(read.stops[1].notes).toBe('Consegna "urgente"; chiedere di Luca\nsecondo piano')
    expect(read.stops[0].label).toBe("Pasticceria L'Angolo & C.")
    expect(read.stops[1].label).toBe('Caffè Perché')
    expect(read.routes[0].geometry).toHaveLength(6)
    expect(read.routes[0].legs).toEqual(fixtureInput().parts[0].route!.legs)
    expect(read.trip.startTimeMinutes).toBe(480)
  })

  it('tollera il BOM che alcuni programmi aggiungono al salvataggio', () => {
    expect(() => parseTripExport('﻿' + serializeTripExport(fixtureInput()))).not.toThrow()
  })

  it('un export proprio non è respinto per i riferimenti che il file non contiene', () => {
    // st_6 cita il mezzo `veh_gone`, e le tappe citano la rubrica e il mezzo la sede base: nessuna di
    // quelle righe sta nel file, ed è normale. Chi reimporta scarta o riannoda i riferimenti.
    const read = parseTripExport(serializeTripExport(fixtureInput()))
    expect(read.stops[5].assignedVehicleId).toBe('veh_gone')
    expect(read.vehicles.some((vehicle) => vehicle.id === 'veh_gone')).toBe(false)
  })
})

describe('i rifiuti', () => {
  it('un testo che non è JSON', () => {
    expect(messageOf(() => parseTripExport('non json'))).toBe('Il file non è leggibile come JSON.')
  })

  it('JSON che non è un oggetto di Truck Track', () => {
    expect(messageOf(() => parseObject([1, 2]))).toBe(
      "Il file non è un'esportazione di Truck Track.",
    )
    expect(messageOf(() => parseObject(null))).toBe("Il file non è un'esportazione di Truck Track.")
    expect(messageOf(() => parseObject({ app: 'altro' }))).toBe(
      "Il file non è un'esportazione di Truck Track.",
    )
  })

  it('un file di backup completo, con una frase sua: sono due formati con due versioni', () => {
    // Il campione congelato del backup è un file vero: chi ha due `.json` fra le mani li scambia.
    expect(messageOf(() => parseObject(backupV1))).toMatch(/file di backup completo/)
  })

  it('un contrassegno diverso da «trip» senza i tratti di un backup', () => {
    expect(messageOf(() => parseObject({ app: 'truck-track', kind: 'report' }))).toBe(
      "Il file non è l'esportazione di un viaggio.",
    )
  })

  it('una versione del formato mancante o non valida', () => {
    const wrong = [undefined, 0, -1, 1.5, '1', null]
    for (const formatVersion of wrong) {
      expect(messageOf(() => parseObject({ ...validObject(), formatVersion }))).toBe(
        'Nel file manca la versione del formato, o non è valida.',
      )
    }
  })

  it('una versione più recente, con il messaggio che dice che cosa fare', () => {
    expect(messageOf(() => parseObject({ ...validObject(), formatVersion: 2 }))).toBe(
      'Il file è stato creato da una versione più recente di Truck Track (formato 2, questa legge fino al 1): aggiorna il programma per aprirlo.',
    )
  })

  it('uno schema non valido, con il percorso del primo problema', () => {
    const file = validObject()
    const stops = file.stops as Record<string, unknown>[]
    stops[0] = { ...stops[0], lat: 95 }
    expect(messageOf(() => parseObject(file))).toBe(
      'Il file non è un viaggio valido. Primo problema: stops → 0 → lat.',
    )
  })

  it('manca una sezione intera', () => {
    const { routes: _routes, ...file } = validObject()
    expect(messageOf(() => parseObject(file))).toBe(
      'Il file non è un viaggio valido. Primo problema: routes.',
    )
  })

  it('il contrassegno dei dati personali non si può togliere', () => {
    expect(messageOf(() => parseObject({ ...validObject(), containsPersonalData: false }))).toMatch(
      /containsPersonalData/,
    )
  })
})

describe('la coerenza interna', () => {
  it('due tappe con lo stesso identificativo', () => {
    const file = validObject()
    const stops = file.stops as Record<string, unknown>[]
    stops[1] = { ...stops[1], id: 'st_1' }
    expect(messageOf(() => parseObject(file))).toBe(
      'Il file non è coerente: Due tappe hanno lo stesso identificativo («st_1»).',
    )
  })

  it('una tappa di un altro viaggio', () => {
    const file = validObject()
    const stops = file.stops as Record<string, unknown>[]
    stops[0] = { ...stops[0], tripId: 'trip_altro' }
    expect(messageOf(() => parseObject(file))).toBe(
      'Il file non è coerente: Una tappa del file appartiene a un altro viaggio.',
    )
  })

  it('un percorso di un altro viaggio', () => {
    const file = validObject()
    const routes = file.routes as Record<string, unknown>[]
    routes[0] = { ...routes[0], tripId: 'trip_altro' }
    expect(messageOf(() => parseObject(file))).toBe(
      'Il file non è coerente: Un percorso del file appartiene a un altro viaggio.',
    )
  })

  it('righe di un altro titolare mescolate al viaggio', () => {
    const file = validObject()
    const vehicles = file.vehicles as Record<string, unknown>[]
    vehicles[0] = { ...vehicles[0], companyId: 'co_altro' }
    expect(messageOf(() => parseObject(file))).toBe(
      'Il file non è coerente: Il file mescola righe di titolari diversi.',
    )
  })

  it('un viaggio di un titolare diverso da quello dichiarato', () => {
    const file = validObject()
    file.company = { ...(file.company as object), id: 'co_altro' }
    expect(messageOf(() => parseObject(file))).toMatch(/titolare diverso/)
  })

  it('un percorso che cita un mezzo o una tappa che nel file non ci sono', () => {
    const noVehicle = validObject()
    ;(noVehicle.routes as Record<string, unknown>[])[0].vehicleId = 'veh_assente'
    expect(messageOf(() => parseObject(noVehicle))).toMatch(/mezzo che nel file non c'è/)

    const noStop = validObject()
    ;(noStop.routes as Record<string, unknown>[])[0].stopIds = ['st_1', 'st_assente']
    expect(messageOf(() => parseObject(noStop))).toMatch(/tappa che nel file non c'è/)
  })

  it('una sede che non è quella del viaggio', () => {
    const file = validObject()
    file.depot = { ...(file.depot as object), id: 'dep_altra' }
    expect(messageOf(() => parseObject(file))).toBe(
      'Il file non è coerente: La sede del file non è quella del viaggio.',
    )
  })
})

describe('i casi che un export proprio deve reggere', () => {
  it('una tappa cancellata dopo il calcolo: il percorso vecchio la cita, il file si rilegge lo stesso', () => {
    // `stopRepo.remove` cancella la tappa e non tocca i percorsi: resta un percorso con `stopIds`
    // che cita una tappa inesistente. Il file non lo scrive, e quindi il suo lettore non lo rifiuta.
    const input = fixtureInput()
    const part = { ...input.parts[0], stops: [input.parts[0].stops[0]] }
    const parts = [part, input.parts[1]]
    const read = parseTripExport(serializeTripExport({ ...input, parts }))
    expect(read.routes.map((route) => route.id)).toEqual(['rt_2'])
    expect(read.stops.map((stop) => stop.id)).not.toContain('st_2')
    expect(read.warnings.some((warning) => warning.includes('non è aggiornato'))).toBe(true)
  })

  it("il titolare è ridotto a id, nome e specie anche se chi chiama passa un'azienda intera", () => {
    const full = {
      id: 'co_t1',
      name: 'Trasporti Ferrari & Figli S.r.l.',
      kind: 'business' as const,
      vat: 'IT00000000000',
      address: 'Via Roma 1, Vicenza',
      phone: '+39 0444 000000',
      email: 'info@example.test',
      logo: 'data:image/png;base64,AAAA',
    }
    const file = buildTripExportFile(fixtureInput({ company: full }))
    expect(Object.keys(file.company)).toEqual(['id', 'name', 'kind'])
    expect(serializeTripExport(fixtureInput({ company: full }))).not.toContain('IT00000000000')
    expect(serializeTripExport(fixtureInput({ company: full }))).not.toContain('data:image')
  })

  it('lo stesso autista su due mezzi è un autista solo, e una tappa citata due volte è una tappa sola', () => {
    const input = fixtureInput()
    const parts = [
      input.parts[0],
      {
        ...input.parts[1],
        driver: { id: 'drv_t1', name: 'Marco Bianchi', phone: '+39 333 1234567' },
      },
    ]
    const file = buildTripExportFile({
      ...input,
      parts,
      unassignedStops: [...input.unassignedStops, input.parts[0].stops[0]],
    })
    expect(file.drivers).toEqual([{ id: 'drv_t1', name: 'Marco Bianchi' }])
    expect(file.stops).toHaveLength(6)
    expect(() => parseTripExport(JSON.stringify(file))).not.toThrow()
  })

  it('un autista con un telefono in più non lo porta nel file', () => {
    const input = fixtureInput()
    const withPhone = {
      ...input.parts[0],
      driver: { id: 'drv_t1', name: 'Marco Bianchi', phone: '+39 333 1234567' },
    }
    expect(serializeTripExport({ ...input, parts: [withPhone] })).not.toContain('+39 333')
  })

  it('il ripiego sulla sede non si spaccia per la sede del viaggio, e gli avvisi lo dicono', () => {
    const input = fixtureInput()
    const file = buildTripExportFile({ ...input, depot: { ...input.depot!, id: 'dep_altra' } })
    expect(file.depot).toBeNull()
    expect(file.warnings[0]).toContain('La sede del viaggio non è disponibile')
  })

  it("l'avviso sui dati personali dichiara targhe, telaio, note e titolare", () => {
    expect(PERSONAL_DATA_NOTICE).toContain('targhe')
    expect(PERSONAL_DATA_NOTICE).toContain('telaio')
    expect(PERSONAL_DATA_NOTICE).toContain('titolare')
  })

  it('i riferimenti in uscita — rubrica, autista, sede base — restano e non fanno rifiutare il file', () => {
    const read = parseTripExport(serializeTripExport(fixtureInput()))
    expect(read.stops[0].placeId).toBe('pl_t1')
    expect(read.vehicles[1].driverId).toBe('drv_assente')
    expect(read.vehicles[1].depotId).toBe('dep_base')
    expect(read.drivers.some((driver) => driver.id === 'drv_assente')).toBe(false)
  })
})

describe('la coerenza interna — identificativi ripetuti', () => {
  it('due mezzi, due autisti o due percorsi con lo stesso identificativo', () => {
    const vehicles = validObject()
    const list = vehicles.vehicles as Record<string, unknown>[]
    list[1] = { ...list[1], id: 'veh_t1' }
    expect(messageOf(() => parseObject(vehicles))).toBe(
      'Il file non è coerente: Due mezzi hanno lo stesso identificativo («veh_t1»).',
    )

    const drivers = validObject()
    drivers.drivers = [
      { id: 'drv_x', name: 'A' },
      { id: 'drv_x', name: 'B' },
    ]
    expect(messageOf(() => parseObject(drivers))).toBe(
      'Il file non è coerente: Due autisti hanno lo stesso identificativo («drv_x»).',
    )

    const routes = validObject()
    const routeList = routes.routes as Record<string, unknown>[]
    routeList[1] = { ...routeList[1], id: 'rt_1' }
    expect(messageOf(() => parseObject(routes))).toBe(
      'Il file non è coerente: Due percorsi hanno lo stesso identificativo («rt_1»).',
    )
  })
})
