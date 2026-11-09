import { describe, expect, it } from 'vitest'
import { buildCostStatementCsv } from './costStatementCsv'
import { readCsv, readCsvRecords } from './csvTestHelpers'
import { fixtureInput, fixtureParts } from './export.fixtures'
import { PERSONAL_COST_ITEMS, computeCost, sumCosts } from '@/services/costs'
import { sampleFuelPrice, sampleVehicle } from '@/entities/schemas.fixtures'
import { num } from '@/lib/format'
import type { FuelPrice } from '@/entities/pricing'

/**
 * I valori attesi sono scritti **a mano** sul viaggio di prova. Furgone 1: carburante 24,50 +
 * usura 12,60 + pedaggi 9 + autista 44 + fisso 20 = 110,10. Camion 2: 15,75 + 8,10 + 5 + 33 + 20 =
 * 81,85. Totale 191,95.
 */

describe('buildCostStatementCsv — su un titolare aziendale', () => {
  const csv = buildCostStatementCsv(fixtureInput())
  const rows = readCsvRecords(csv)

  it("ha le colonne di ogni voce, con le unità, e l'avvertenza in coda", () => {
    expect(readCsv(csv)[0]).toEqual([
      'Viaggio',
      'Data',
      'Mezzo',
      'Targa',
      'Distanza (km)',
      'Durata guida (min)',
      'Carburante (L)',
      'Energia (kWh)',
      'Carburante ed energia (€)',
      'Usura e manutenzione (€)',
      'Pedaggi stimati (€)',
      'Autista (€)',
      'Costo fisso (€)',
      'Totale (€)',
      'CO₂ (kg)',
      'Avvertenze',
    ])
  })

  it('una riga per mezzo con i suoi valori, e una di totale', () => {
    expect(rows).toHaveLength(3)
    expect(rows[0]).toMatchObject({
      Mezzo: 'Furgone 1',
      Targa: 'GK 421 TR',
      'Distanza (km)': '140,0',
      'Durata guida (min)': '105',
      'Carburante (L)': '13,7',
      'Energia (kWh)': '0,0',
      'Carburante ed energia (€)': '24,50',
      'Usura e manutenzione (€)': '12,60',
      'Pedaggi stimati (€)': '9,00',
      'Autista (€)': '44,00',
      'Costo fisso (€)': '20,00',
      'Totale (€)': '110,10',
      Avvertenze: '',
    })
    expect(rows[1]).toMatchObject({
      Mezzo: 'Camion 2',
      'Totale (€)': '81,85',
      'Durata guida (min)': '90',
    })
  })

  it('il totale è la somma dei mezzi, voce per voce', () => {
    expect(rows[2]).toMatchObject({
      Mezzo: 'Totale',
      Targa: '',
      'Distanza (km)': '230,0',
      'Durata guida (min)': '195',
      'Carburante ed energia (€)': '40,25',
      'Usura e manutenzione (€)': '20,70',
      'Pedaggi stimati (€)': '14,00',
      'Autista (€)': '77,00',
      'Costo fisso (€)': '40,00',
      'Totale (€)': '191,95',
    })
  })

  it('senza il costo a testa: è solo dei viaggi personali', () => {
    expect(readCsv(csv)[0].some((name) => name.startsWith('A testa'))).toBe(false)
  })
})

describe('buildCostStatementCsv — un garage personale', () => {
  const base = fixtureInput()
  const personal = fixtureInput({
    company: { ...base.company, kind: 'personal' },
    activeItems: PERSONAL_COST_ITEMS,
    trip: { ...base.trip, people: 3 },
    parts: [base.parts[0]],
    unassignedStops: [],
  })
  const header = readCsv(buildCostStatementCsv(personal))[0]

  it('non ha le colonne delle voci che non paga: due zeri direbbero «un autista che costa niente»', () => {
    expect(header).not.toContain('Autista (€)')
    expect(header).not.toContain('Costo fisso (€)')
    expect(header).toContain('Pedaggi stimati (€)')
  })

  it('ha il costo a testa con più di una persona, come a video', () => {
    expect(header).toContain('A testa, in 3 (€)')
    const [row] = readCsvRecords(buildCostStatementCsv(personal))
    // 110,10 / 3 = 36,70
    expect(row['A testa, in 3 (€)']).toBe('36,70')
  })

  it('con una persona sola il costo a testa non compare: ripeterebbe il totale', () => {
    const alone = buildCostStatementCsv({ ...personal, trip: { ...personal.trip, people: 1 } })
    expect(readCsv(alone)[0].some((name) => name.startsWith('A testa'))).toBe(false)
  })
})

describe('buildCostStatementCsv — percorsi che mancano o sono vecchi', () => {
  it('un mezzo senza percorso ha celle vuote e non zeri, e il totale lo dice', () => {
    const input = fixtureInput()
    const missing = { ...input, parts: [input.parts[0], { ...input.parts[1], route: undefined }] }
    const rows = readCsvRecords(buildCostStatementCsv(missing))
    expect(rows[1]['Totale (€)']).toBe('')
    expect(rows[1]['Distanza (km)']).toBe('')
    expect(rows[1].Avvertenze).toBe('Percorso non calcolato: costi non disponibili.')
    expect(rows[2].Avvertenze).toBe('Il totale non comprende i mezzi senza percorso calcolato.')
  })

  it("con un percorso non più valido i numeri sono quelli dell'ultimo calcolo, con l'avvertenza", () => {
    const input = fixtureInput()
    const stale = {
      ...input,
      parts: [{ ...input.parts[0], stops: [...input.parts[0].stops].reverse() }],
    }
    const [row] = readCsvRecords(buildCostStatementCsv(stale))
    expect(row['Totale (€)']).toBe('110,10')
    expect(row.Avvertenze).toBe(
      "Percorso non aggiornato rispetto alle tappe: costi dell'ultimo calcolo.",
    )
  })

  it('un mezzo senza tappe non ha avvertenze', () => {
    const input = fixtureInput()
    const idle = { ...input, parts: [{ ...input.parts[0], stops: [], route: undefined }] }
    const [row] = readCsvRecords(buildCostStatementCsv(idle))
    expect(row.Avvertenze).toBe('')
  })
})

describe('buildCostStatementCsv — gli stessi numeri della schermata', () => {
  // Il pianificatore calcola ogni mezzo con `computeCost` alla data del viaggio e con le voci
  // attive del titolare, e mostra `sumCosts` dei mezzi. Il rendiconto deve dire la stessa cosa.
  const prices: FuelPrice[] = [
    { ...sampleFuelPrice(), id: 'fp_old', price: 1.5, validFrom: '2026-01-01' },
    { ...sampleFuelPrice(), id: 'fp_new', price: 1.9, validFrom: '2026-08-01' },
  ]
  const rates = {
    companyId: 'co_t1',
    avoidTolls: false,
    tollPerKm: 0.09,
    defaultDriverCostPerHour: 22,
  }
  const vehicle = {
    ...sampleVehicle(),
    id: 'veh_t1',
    costPerKmExtra: 0.09,
    fixedCostPerTrip: 20,
    driverCostPerHour: 22,
  }

  function priced(date: string, activeItems = { fixedCost: true, driverCost: true }) {
    const input = fixtureInput()
    const part = {
      ...input.parts[0],
      vehicle,
      cost: computeCost({
        vehicle,
        rates,
        fuelPrices: prices,
        activeItems,
        date,
        distanceM: input.parts[0].route!.distanceM,
        durationS: input.parts[0].route!.durationS,
        serviceMinutes: 35,
      }),
    }
    return { input: { ...input, trip: { ...input.trip, date }, activeItems, parts: [part] }, part }
  }

  it('il totale esportato è quello di sumCosts, e dipende dalla data del viaggio', () => {
    const august = priced('2026-08-20T00:00:00.000Z')
    const march = priced('2026-03-10T00:00:00.000Z')

    const rows = (input: ReturnType<typeof priced>['input']) =>
      readCsvRecords(buildCostStatementCsv(input))
    const totalOf = (input: ReturnType<typeof priced>['input']) =>
      rows(input).find((row) => row.Mezzo === 'Totale')!['Totale (€)']

    // I valori attesi sono calcolati a mano, non con la stessa catena di formattazione del codice:
    // 140 km / 10,2 km/l = 13,7255 l, che a 1,90 €/l sono 26,08 € e a 1,50 €/l 20,59 €; più usura
    // 12,60 + fisso 20 + autista (1,75 h di guida + 35 min di sosta = 2,3333 h a 22 €/h) 51,33 +
    // pedaggi 12,60. Agosto: 122,61 €. Marzo: 117,12 €.
    expect(totalOf(august.input)).toBe('122,61')
    expect(totalOf(march.input)).toBe('117,12')
    // A video il totale è la somma dei mezzi; qui è la stessa funzione, formattata per Excel.
    expect(totalOf(august.input)).toBe(
      num(sumCosts([august.part.cost]).total, 2).replaceAll('.', ''),
    )
    expect(totalOf(march.input)).toBe(num(sumCosts([march.part.cost]).total, 2).replaceAll('.', ''))
    // Il gasolio a marzo costava 1,50 e ad agosto 1,90: lo stesso giro costa diversamente, e il
    // rendiconto non lo appiattisce su un prezzo solo.
    expect(totalOf(august.input)).not.toBe(totalOf(march.input))
    expect(august.part.cost.fuelCost).toBeGreaterThan(march.part.cost.fuelCost)
  })

  it('con le voci di un garage il rendiconto non contiene né costo fisso né autista, e il totale è quello senza di loro', () => {
    const personal = priced('2026-08-20T00:00:00.000Z', PERSONAL_COST_ITEMS)
    const header = readCsv(buildCostStatementCsv(personal.input))[0]
    expect(header).not.toContain('Autista (€)')
    expect(personal.part.cost.driverCost).toBe(0)
    expect(personal.part.cost.fixedCost).toBe(0)
    const business = priced('2026-08-20T00:00:00.000Z')
    expect(personal.part.cost.total).toBeLessThan(business.part.cost.total)
  })

  it('i mezzi di prova hanno costi che sommano davvero il totale dichiarato', () => {
    for (const part of fixtureParts()) {
      const { fuelCost, kmCost, tollCost, driverCost, fixedCost, total } = part.cost
      expect(total).toBeCloseTo(fuelCost + kmCost + tollCost + driverCost + fixedCost, 10)
    }
  })
})

describe('buildCostStatementCsv — viaggio, data e totale vuoto', () => {
  it('ogni riga dice a quale viaggio e a quale giorno si riferisce: il costo dipende dalla data', () => {
    const rows = readCsvRecords(buildCostStatementCsv(fixtureInput()))
    expect(rows.map((row) => [row.Viaggio, row.Data])).toEqual([
      ['Distribuzione Veneto / Nord-Est', '2026-08-20'],
      ['Distribuzione Veneto / Nord-Est', '2026-08-20'],
      ['Distribuzione Veneto / Nord-Est', '2026-08-20'],
    ])
  })

  it('se nessun mezzo ha un percorso anche il totale è vuoto: una somma di zeri direbbe «gratis»', () => {
    const input = fixtureInput()
    const none = { ...input, parts: input.parts.map((part) => ({ ...part, route: undefined })) }
    const rows = readCsvRecords(buildCostStatementCsv(none))
    const total = rows[rows.length - 1]
    expect(total.Mezzo).toBe('Totale')
    expect(total['Totale (€)']).toBe('')
    expect(total['Distanza (km)']).toBe('')
    expect(total.Avvertenze).toBe('Il totale non comprende i mezzi senza percorso calcolato.')
  })
})
