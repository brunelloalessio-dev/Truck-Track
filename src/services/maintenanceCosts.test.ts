import { describe, expect, it } from 'vitest'
import { actualCostPerKm } from './maintenanceCosts'
import { sampleMaintenanceRecord } from '@/entities/schemas.fixtures'
import type { MaintenanceRecord } from '@/entities/maintenance'

/**
 * Il costo di usura ricavato dal registro. È un **confronto** e non entra in `computeCost`, ma un
 * numero che si affianca a quello dichiarato deve essere giusto tanto quanto: chi lo vede decide se
 * correggere il campo del mezzo, e uno scarto inventato porterebbe a correggere ciò che era giusto.
 */

function record(overrides: Partial<MaintenanceRecord>): MaintenanceRecord {
  return { ...sampleMaintenanceRecord(), subjectKind: 'vehicle', subjectId: 'veh_1', ...overrides }
}

const TRIPS = [
  { date: '2026-01-10', km: 1000 },
  { date: '2026-06-20', km: 1000 },
]

describe('actualCostPerKm', () => {
  it('divide le spese del periodo per i chilometri del periodo', () => {
    const records = [
      record({ id: 'a', date: '2026-02-01', amount: 300 }),
      record({ id: 'b', date: '2026-05-01', amount: 500 }),
    ]
    const result = actualCostPerKm(records, 'veh_1', TRIPS)

    expect(result.amount).toBe(800)
    expect(result.km).toBe(2000)
    expect(result.costPerKm).toBeCloseTo(0.4, 9)
    expect(result.records).toBe(2)
    expect(result.from).toBe('2026-01-10')
    expect(result.to).toBe('2026-06-20')
  })

  it('la finestra è quella dei viaggi, e ciò che le sta fuori non entra', () => {
    // Prendere le spese di un periodo più largo di quello in cui si conoscono i chilometri
    // gonfierebbe il numeratore lasciando fermo il denominatore, cioè il numero, senza che nulla
    // lo segnali.
    const records = [
      record({ id: 'prima', date: '2025-12-01', amount: 900 }),
      record({ id: 'dentro', date: '2026-03-01', amount: 200 }),
      record({ id: 'dopo', date: '2026-09-01', amount: 900 }),
    ]
    const result = actualCostPerKm(records, 'veh_1', TRIPS)

    expect(result.amount).toBe(200)
    expect(result.records).toBe(1)
  })

  it('gli estremi della finestra sono compresi', () => {
    const records = [
      record({ id: 'primo', date: '2026-01-10', amount: 100 }),
      record({ id: 'ultimo', date: '2026-06-20', amount: 100 }),
    ]
    expect(actualCostPerKm(records, 'veh_1', TRIPS).records).toBe(2)
  })

  it('tiene solo le voci intestate a questo mezzo', () => {
    // È la parte che il committente ha deciso: nel registro ci sono anche patenti, CQC e licenze
    // dell'azienda, e nessun chilometro le consuma. Un altro mezzo non è affar suo.
    const records = [
      record({ id: 'mio', date: '2026-03-01', amount: 400 }),
      record({ id: 'altro-mezzo', date: '2026-03-01', amount: 999, subjectId: 'veh_2' }),
      record({
        id: 'persona',
        date: '2026-03-01',
        amount: 999,
        subjectKind: 'driver',
        subjectId: 'veh_1',
      }),
      record({
        id: 'azienda',
        date: '2026-03-01',
        amount: 999,
        subjectKind: 'company',
        subjectId: 'veh_1',
      }),
    ]
    const result = actualCostPerKm(records, 'veh_1', TRIPS)

    expect(result.amount).toBe(400)
    expect(result.records).toBe(1)
  })

  it('comprende le spese a calendario, non solo quelle che i chilometri provocano', () => {
    // Scelta del committente: entrano tutte le voci del mezzo, assicurazione e bollo compresi. Il
    // limite che ne consegue è dichiarato — un mezzo fermo mostra un €/km alto — ed è il motivo
    // per cui la finestra e il conteggio si mostrano accanto al numero.
    const records = [
      record({ id: 'gomme', typeId: 'tires', date: '2026-02-01', amount: 1200 }),
      record({ id: 'bollo', typeId: 'road_tax', date: '2026-03-01', amount: 400 }),
      record({ id: 'assic', typeId: 'insurance', date: '2026-04-01', amount: 1400 }),
    ]
    expect(actualCostPerKm(records, 'veh_1', TRIPS).amount).toBe(3000)
  })

  it('una voce senza importo non conta come zero: non conta affatto', () => {
    // Il modello ammette l'importo assente apposta — una CQC rinnovata è una scadenza chiusa anche
    // senza scontrino. Contarla come zero abbasserebbe una media che non ha nulla da dire.
    const records = [
      record({ id: 'con', date: '2026-03-01', amount: 500 }),
      record({ id: 'senza', date: '2026-03-01', amount: undefined }),
    ]
    const result = actualCostPerKm(records, 'veh_1', TRIPS)

    expect(result.records).toBe(1)
    expect(result.amount).toBe(500)
  })

  it('senza viaggi non calcola niente e lo dice', () => {
    // `null` e non zero: «non lo so» e «non è costato niente» sono due risposte diverse, e
    // mostrarle uguali sarebbe la peggiore delle due.
    const result = actualCostPerKm([record({ amount: 500 })], 'veh_1', [])
    expect(result.costPerKm).toBeNull()
    expect(result.from).toBeNull()
    expect(result.km).toBe(0)
  })

  it('senza spese con un importo non calcola niente', () => {
    const result = actualCostPerKm([], 'veh_1', TRIPS)
    expect(result.costPerKm).toBeNull()
    expect(result.km).toBe(2000)
  })

  it('chilometri a zero non producono un infinito', () => {
    const result = actualCostPerKm([record({ date: '2026-03-01', amount: 500 })], 'veh_1', [
      { date: '2026-03-01', km: 0 },
    ])
    expect(result.costPerKm).toBeNull()
  })

  it("non dipende dall'ordine dei viaggi", () => {
    const records = [record({ date: '2026-03-01', amount: 200 })]
    const dritti = actualCostPerKm(records, 'veh_1', TRIPS)
    const rovesci = actualCostPerKm(records, 'veh_1', [...TRIPS].reverse())
    expect(rovesci).toEqual(dritti)
  })
})
