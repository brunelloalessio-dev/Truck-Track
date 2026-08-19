import { describe, expect, it } from 'vitest'
import {
  companySchema,
  depotSchema,
  isoDateSchema,
  placeSchema,
  settingsSchema,
  stopSchema,
  tripSchema,
  vehicleRouteSchema,
  vehicleSchema,
} from './schemas'
import {
  sampleCompany,
  sampleDepot,
  samplePlace,
  sampleRoute,
  sampleSettings,
  sampleStop,
  sampleTrip,
  sampleVehicle,
} from './schemas.fixtures'

describe('isoDateSchema', () => {
  it("accetta sia il giorno solo sia l'istante completo", () => {
    expect(isoDateSchema.safeParse('2026-08-18').success).toBe(true)
    expect(isoDateSchema.safeParse('2026-08-18T07:30:00.000Z').success).toBe(true)
    expect(isoDateSchema.safeParse('2026-08-18T07:30:00+02:00').success).toBe(true)
  })

  it('rifiuta un giorno che il calendario non contiene', () => {
    // Senza controllo sui componenti, `new Date` lo trasformerebbe nel 2 marzo.
    expect(isoDateSchema.safeParse('2026-02-30').success).toBe(false)
    expect(isoDateSchema.safeParse('2026-02-30T10:00:00Z').success).toBe(false)
    expect(isoDateSchema.safeParse('2026-13-01').success).toBe(false)
  })

  it('rifiuta le stringhe che non sono date ISO', () => {
    expect(isoDateSchema.safeParse('18/08/2026').success).toBe(false)
    expect(isoDateSchema.safeParse('2026-08-18T25:00:00Z').success).toBe(false)
    expect(isoDateSchema.safeParse('ieri').success).toBe(false)
    expect(isoDateSchema.safeParse('').success).toBe(false)
  })
})

describe('companySchema', () => {
  it("accetta un'azienda dei dati dimostrativi", () => {
    expect(companySchema.safeParse(sampleCompany()).success).toBe(true)
  })

  it("accetta l'assenza dei campi opzionali", () => {
    const { vat, address, phone, email, ...essential } = sampleCompany()
    expect(companySchema.safeParse(essential).success).toBe(true)
  })

  it("rifiuta un'azienda senza ragione sociale", () => {
    const { name, ...withoutName } = sampleCompany()
    expect(companySchema.safeParse(withoutName).success).toBe(false)
    expect(companySchema.safeParse({ ...sampleCompany(), name: '' }).success).toBe(false)
  })

  it('rifiuta una data di creazione non ISO', () => {
    const result = companySchema.safeParse({ ...sampleCompany(), createdAt: '18 agosto 2026' })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0].path).toEqual(['createdAt'])
  })
})

describe('depotSchema', () => {
  it('accetta un deposito dei dati dimostrativi', () => {
    expect(depotSchema.safeParse(sampleDepot()).success).toBe(true)
  })

  it('rifiuta coordinate fuori dal dominio geografico', () => {
    expect(depotSchema.safeParse({ ...sampleDepot(), lng: 181 }).success).toBe(false)
    expect(depotSchema.safeParse({ ...sampleDepot(), lat: -91 }).success).toBe(false)
  })

  it('rifiuta un deposito senza azienda di appartenenza', () => {
    const { companyId, ...orphan } = sampleDepot()
    expect(depotSchema.safeParse(orphan).success).toBe(false)
  })
})

describe('vehicleSchema', () => {
  it('accetta un mezzo dei dati dimostrativi', () => {
    expect(vehicleSchema.safeParse(sampleVehicle()).success).toBe(true)
  })

  it('accetta un anno di immatricolazione sconosciuto', () => {
    expect(vehicleSchema.safeParse({ ...sampleVehicle(), year: null }).success).toBe(true)
  })

  it("rifiuta una tipologia o uno stato fuori dall'elenco", () => {
    expect(vehicleSchema.safeParse({ ...sampleVehicle(), typeId: 'motorbike' }).success).toBe(false)
    expect(vehicleSchema.safeParse({ ...sampleVehicle(), status: 'venduto' }).success).toBe(false)
    expect(vehicleSchema.safeParse({ ...sampleVehicle(), fuelType: 'idrogeno' }).success).toBe(
      false,
    )
  })

  it('rifiuta un mezzo senza targa', () => {
    const { plate, ...withoutPlate } = sampleVehicle()
    expect(vehicleSchema.safeParse(withoutPlate).success).toBe(false)
  })

  it('rifiuta un consumo nullo, che manderebbe a infinito i litri stimati', () => {
    expect(vehicleSchema.safeParse({ ...sampleVehicle(), consumptionKmPerL: 0 }).success).toBe(
      false,
    )
  })

  it('accetta un serbatoio da zero litri: un mezzo elettrico non ne ha uno', () => {
    const electric = { ...sampleVehicle(), fuelType: 'electric', tankLiters: 0 }
    expect(vehicleSchema.safeParse(electric).success).toBe(true)
  })

  it('rifiuta quantità e costi negativi', () => {
    const result = vehicleSchema.safeParse({ ...sampleVehicle(), capacityKg: -1 })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0].path).toEqual(['capacityKg'])

    expect(vehicleSchema.safeParse({ ...sampleVehicle(), odometerKm: -10 }).success).toBe(false)
    expect(vehicleSchema.safeParse({ ...sampleVehicle(), costPerKmExtra: -0.1 }).success).toBe(
      false,
    )
    expect(vehicleSchema.safeParse({ ...sampleVehicle(), grossWeightT: 0 }).success).toBe(false)
  })

  it('rifiuta un numero di assi non plausibile', () => {
    expect(vehicleSchema.safeParse({ ...sampleVehicle(), axles: 0 }).success).toBe(false)
    expect(vehicleSchema.safeParse({ ...sampleVehicle(), axles: 2.5 }).success).toBe(false)
  })

  it('rifiuta una data di archiviazione che non è una data reale', () => {
    // Le due scadenze non stanno più qui — sono `MaintenanceSchedule`, D23 — ma il mezzo una data
    // ce l'ha ancora, e va controllata con lo stesso rigore: `Date` normalizza il 30 febbraio in
    // silenzio, e senza il confronto sui componenti passerebbe per valida.
    expect(vehicleSchema.safeParse({ ...sampleVehicle(), archivedAt: '2027-02-30' }).success).toBe(
      false,
    )
    expect(
      vehicleSchema.safeParse({ ...sampleVehicle(), archivedAt: 'il mese scorso' }).success,
    ).toBe(false)
  })

  it('accetta un mezzo archiviato, e uno che è ancora in flotta', () => {
    // `null` è un valore che la riga porta scritto, e vuol dire «ne fa ancora parte». L'assenza
    // della chiave invece **non** è ammessa: due modi di dire la stessa cosa sono uno di troppo.
    expect(vehicleSchema.safeParse({ ...sampleVehicle(), archivedAt: '2026-08-01' }).success).toBe(
      true,
    )
    const { archivedAt: _drop, ...senzaCampo } = sampleVehicle()
    expect(vehicleSchema.safeParse(senzaCampo).success).toBe(false)
  })
})

describe('placeSchema', () => {
  it('accetta un luogo della rubrica', () => {
    expect(placeSchema.safeParse(samplePlace()).success).toBe(true)
  })

  it('rifiuta un tempo di servizio negativo', () => {
    expect(placeSchema.safeParse({ ...samplePlace(), defaultServiceMinutes: -5 }).success).toBe(
      false,
    )
  })

  it('rifiuta un luogo senza etichetta o senza indirizzo', () => {
    const { label, ...withoutLabel } = samplePlace()
    expect(placeSchema.safeParse(withoutLabel).success).toBe(false)
    expect(placeSchema.safeParse({ ...samplePlace(), address: '' }).success).toBe(false)
  })

  it('rifiuta coordinate fuori dal dominio geografico', () => {
    expect(placeSchema.safeParse({ ...samplePlace(), lng: -181 }).success).toBe(false)
    expect(placeSchema.safeParse({ ...samplePlace(), lat: 91 }).success).toBe(false)
  })
})

describe('tripSchema', () => {
  it('accetta un viaggio dei dati dimostrativi', () => {
    expect(tripSchema.safeParse(sampleTrip()).success).toBe(true)
  })

  it('rifiuta uno stato fuori dal ciclo di vita previsto', () => {
    expect(tripSchema.safeParse({ ...sampleTrip(), status: 'archiviato' }).success).toBe(false)
  })

  it("rifiuta un identificativo di mezzo vuoto nell'elenco", () => {
    expect(tripSchema.safeParse({ ...sampleTrip(), vehicleIds: [''] }).success).toBe(false)
  })

  it('rifiuta un viaggio senza deposito di partenza o senza azienda', () => {
    const { depotId, ...withoutDepot } = sampleTrip()
    expect(tripSchema.safeParse(withoutDepot).success).toBe(false)

    const { companyId, ...orphan } = sampleTrip()
    expect(tripSchema.safeParse(orphan).success).toBe(false)
  })
})

describe('stopSchema', () => {
  it('accetta una tappa dei dati dimostrativi', () => {
    expect(stopSchema.safeParse(sampleStop()).success).toBe(true)
  })

  it('accetta una tappa senza vincoli di assegnazione', () => {
    const { placeId, assignedVehicleId, ...unassigned } = sampleStop()
    expect(stopSchema.safeParse(unassigned).success).toBe(true)
  })

  it('rifiuta una posizione in sequenza non intera o negativa', () => {
    expect(stopSchema.safeParse({ ...sampleStop(), seq: 1.5 }).success).toBe(false)
    expect(stopSchema.safeParse({ ...sampleStop(), seq: -1 }).success).toBe(false)
  })

  it('rifiuta una domanda di carico negativa', () => {
    expect(stopSchema.safeParse({ ...sampleStop(), demandKg: -1 }).success).toBe(false)
    expect(stopSchema.safeParse({ ...sampleStop(), demandM3: -0.5 }).success).toBe(false)
  })

  it('rifiuta una tipologia di mezzo richiesta inesistente', () => {
    expect(stopSchema.safeParse({ ...sampleStop(), requiredTypeId: 'elicottero' }).success).toBe(
      false,
    )
  })
})

describe('vehicleRouteSchema', () => {
  it('accetta un percorso calcolato', () => {
    expect(vehicleRouteSchema.safeParse(sampleRoute()).success).toBe(true)
  })

  it('rifiuta una geometria che non è fatta di coppie longitudine-latitudine', () => {
    expect(vehicleRouteSchema.safeParse({ ...sampleRoute(), geometry: [[1, 2, 3]] }).success).toBe(
      false,
    )
    expect(vehicleRouteSchema.safeParse({ ...sampleRoute(), geometry: [[200, 45]] }).success).toBe(
      false,
    )
  })

  it('rifiuta distanze e durate negative', () => {
    expect(vehicleRouteSchema.safeParse({ ...sampleRoute(), distanceM: -1 }).success).toBe(false)
    expect(vehicleRouteSchema.safeParse({ ...sampleRoute(), durationS: -1 }).success).toBe(false)
  })

  it('rifiuta un fornitore di itinerario sconosciuto', () => {
    expect(vehicleRouteSchema.safeParse({ ...sampleRoute(), provider: 'google' }).success).toBe(
      false,
    )
  })
})

describe('settingsSchema', () => {
  it('accetta le impostazioni predefinite', () => {
    expect(settingsSchema.safeParse(sampleSettings()).success).toBe(true)
  })

  it('rifiuta un listino carburanti incompleto', () => {
    const { electric, ...partialPrices } = sampleSettings().fuelPrices
    const result = settingsSchema.safeParse({ ...sampleSettings(), fuelPrices: partialPrices })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0].path).toEqual(['fuelPrices', 'electric'])
  })

  it('rifiuta un prezzo del carburante negativo', () => {
    const fuelPrices = { ...sampleSettings().fuelPrices, diesel: -1 }
    expect(settingsSchema.safeParse({ ...sampleSettings(), fuelPrices }).success).toBe(false)
  })

  it('rifiuta una valuta o un tema non previsti', () => {
    expect(settingsSchema.safeParse({ ...sampleSettings(), currency: 'USD' }).success).toBe(false)
    expect(settingsSchema.safeParse({ ...sampleSettings(), theme: 'sepia' }).success).toBe(false)
  })

  it('rifiuta un identificativo diverso dal singolo record globale', () => {
    expect(settingsSchema.safeParse({ ...sampleSettings(), id: 'locale' }).success).toBe(false)
  })
})
