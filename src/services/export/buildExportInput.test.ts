import { describe, expect, it } from 'vitest'
import {
  sampleCompany,
  sampleCompanySettings,
  sampleDepot,
  sampleDriver,
  sampleFuelPrice,
  sampleRoute,
  sampleStop,
  sampleTrip,
  sampleVehicle,
} from '@/entities/schemas.fixtures'
import { BUSINESS_COST_ITEMS } from '@/services/costs'
import { buildExportBase, withInstant, type ExportSource } from './buildExportInput'

function source(overrides: Partial<ExportSource> = {}): ExportSource {
  return {
    company: sampleCompany(),
    trip: sampleTrip(),
    stops: [sampleStop()],
    depots: [sampleDepot()],
    vehicles: [sampleVehicle()],
    drivers: [sampleDriver()],
    routes: [{ ...sampleRoute(), provider: 'ors' }],
    rates: sampleCompanySettings(),
    fuelPrices: [sampleFuelPrice()],
    activeItems: BUSINESS_COST_ITEMS,
    ...overrides,
  }
}

describe('buildExportBase', () => {
  it('compone il giro del mezzo con tappe, percorso, autista ridotto a id e nome e costo', () => {
    const base = buildExportBase(source())
    expect(base.parts).toHaveLength(1)
    const [part] = base.parts
    expect(part.stops.map((stop) => stop.id)).toEqual(['stop_demo1'])
    expect(part.route?.id).toBe('rt_demo1')
    // Solo id e nome: patente e telefono non escono.
    expect(part.driver).toEqual({ id: 'drv_demo1', name: 'Marco Rossi' })
    expect(part.cost.distanceM).toBe(118_400)
    expect(part.cost.total).toBeGreaterThan(0)
    // Il titolare è ridotto: niente partita IVA, niente indirizzo.
    expect(base.company).toEqual({ id: 'co_demo1', name: 'Brunello Logistica', kind: 'business' })
  })

  it('un mezzo senza percorso ha il costo a zero: chi esporta lo dichiara a parte', () => {
    const base = buildExportBase(source({ routes: [] }))
    expect(base.parts[0].route).toBeUndefined()
    expect(base.parts[0].cost.total).toBe(0)
  })

  it('il costo si calcola alla data del viaggio, non a quella di oggi', () => {
    const early = { ...sampleFuelPrice(), id: 'fp_a', price: 1, validFrom: '2026-01-01' }
    const late = { ...sampleFuelPrice(), id: 'fp_b', price: 3, validFrom: '2026-12-01' }
    const base = buildExportBase(source({ fuelPrices: [early, late] }))
    const cheap = buildExportBase(source({ fuelPrices: [early] }))
    // Il viaggio è di agosto: il prezzo di dicembre non lo tocca.
    expect(base.parts[0].cost.fuelCost).toBeCloseTo(cheap.parts[0].cost.fuelCost, 6)
  })

  it('le tappe senza mezzo e quelle rimaste su un mezzo uscito stanno insieme, in fondo', () => {
    const free = { ...sampleStop(), id: 'st_free', assignedVehicleId: undefined, seq: 1 }
    const orphan = { ...sampleStop(), id: 'st_orphan', assignedVehicleId: 'veh_uscito', seq: 2 }
    const trip = { ...sampleTrip(), vehicleIds: ['veh_demo1', 'veh_demo2'] }
    const base = buildExportBase(
      source({
        trip,
        stops: [sampleStop(), free, orphan],
        vehicles: [sampleVehicle(), { ...sampleVehicle(), id: 'veh_demo2', name: 'Camion' }],
      }),
    )
    expect(base.parts[0].stops.map((stop) => stop.id)).toEqual(['stop_demo1'])
    expect(base.unassignedStops.map((stop) => stop.id)).toEqual(['st_free', 'st_orphan'])
  })

  it('ripiega sulla prima sede se quella del viaggio non si trova', () => {
    const other = { ...sampleDepot(), id: 'dep_altra', name: 'Altra sede' }
    const base = buildExportBase(
      source({ trip: { ...sampleTrip(), depotId: 'dep_sparita' }, depots: [other] }),
    )
    expect(base.depot?.id).toBe('dep_altra')
  })

  it('un mezzo che il viaggio cita ma non esiste più non produce un giro', () => {
    const base = buildExportBase(source({ vehicles: [] }))
    expect(base.parts).toEqual([])
  })
})

describe('withInstant', () => {
  it("è l'unico punto che legge l'orologio, e lo scrive in ISO", () => {
    const base = buildExportBase(source())
    expect(withInstant(base, new Date('2026-11-10T08:00:00.000Z')).generatedAt).toBe(
      '2026-11-10T08:00:00.000Z',
    )
  })
})
