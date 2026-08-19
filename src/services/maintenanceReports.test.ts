import { describe, expect, it } from 'vitest'
import {
  maintenanceCostPerKmByVehicle,
  maintenanceSpendByMonth,
  maintenanceSpendByType,
  maintenanceSpendByVehicle,
  scheduleVsActual,
  unattributedMaintenanceSpend,
} from './maintenanceReports'
import {
  sampleMaintenanceRecord,
  sampleMaintenanceSchedule,
  sampleVehicle,
} from '@/entities/schemas.fixtures'
import type { MaintenanceRecord, MaintenanceSchedule } from '@/entities/maintenance'
import type { Vehicle } from '@/entities/types'

/**
 * Le aggregazioni della sezione 17B. Segue lo stile di `maintenanceCosts.test.ts`: un costruttore
 * di fixture per specie di riga, e un caso per ogni regola scritta nel commento della funzione.
 */

function record(overrides: Partial<MaintenanceRecord>): MaintenanceRecord {
  return { ...sampleMaintenanceRecord(), ...overrides }
}

function schedule(overrides: Partial<MaintenanceSchedule>): MaintenanceSchedule {
  return { ...sampleMaintenanceSchedule(), ...overrides }
}

function vehicle(overrides: Partial<Vehicle>): Vehicle {
  return { ...sampleVehicle(), ...overrides }
}

const V1 = vehicle({ id: 'veh_1', name: 'Furgone 1' })
const V2 = vehicle({ id: 'veh_2', name: 'Furgone 2' })

describe('maintenanceSpendByVehicle', () => {
  it('raggruppa per mezzo e ordina dal più caro', () => {
    const rows = maintenanceSpendByVehicle(
      [
        record({ id: 'a', subjectKind: 'vehicle', subjectId: 'veh_1', amount: 100 }),
        record({ id: 'b', subjectKind: 'vehicle', subjectId: 'veh_2', amount: 500 }),
        record({ id: 'c', subjectKind: 'vehicle', subjectId: 'veh_1', amount: 50 }),
      ],
      [V1, V2],
    )

    expect(rows).toEqual([
      { vehicle: V2, amount: 500, count: 1 },
      { vehicle: V1, amount: 150, count: 2 },
    ])
  })

  it('lascia fuori le voci senza importo', () => {
    const rows = maintenanceSpendByVehicle(
      [
        record({ id: 'a', subjectKind: 'vehicle', subjectId: 'veh_1', amount: 100 }),
        record({ id: 'b', subjectKind: 'vehicle', subjectId: 'veh_1', amount: undefined }),
      ],
      [V1],
    )

    expect(rows).toEqual([{ vehicle: V1, amount: 100, count: 1 }])
  })

  it('lascia fuori persone e azienda: è D38, non un dimenticato', () => {
    const rows = maintenanceSpendByVehicle(
      [
        record({ id: 'a', subjectKind: 'vehicle', subjectId: 'veh_1', amount: 100 }),
        record({ id: 'b', subjectKind: 'driver', subjectId: 'drv_1', amount: 999 }),
        record({ id: 'c', subjectKind: 'company', subjectId: 'co_demo1', amount: 999 }),
      ],
      [V1],
    )

    expect(rows).toEqual([{ vehicle: V1, amount: 100, count: 1 }])
  })

  it('un mezzo non passato dal chiamante si esclude invece di comparire senza nome', () => {
    const rows = maintenanceSpendByVehicle(
      [record({ id: 'a', subjectKind: 'vehicle', subjectId: 'veh_sconosciuto', amount: 100 })],
      [V1],
    )

    expect(rows).toEqual([])
  })
})

describe('maintenanceSpendByType', () => {
  it('raggruppa per tipo su tutte le specie, e ordina dal più caro', () => {
    const rows = maintenanceSpendByType([
      record({ id: 'a', typeId: 'service', subjectKind: 'vehicle', amount: 200 }),
      record({ id: 'b', typeId: 'driving_licence', subjectKind: 'driver', amount: 500 }),
      record({ id: 'c', typeId: 'service', subjectKind: 'vehicle', amount: 100 }),
    ])

    expect(rows).toEqual([
      { typeId: 'driving_licence', label: 'Patente', amount: 500, count: 1 },
      { typeId: 'service', label: 'Tagliando', amount: 300, count: 2 },
    ])
  })

  it('le voci senza importo non contano', () => {
    const rows = maintenanceSpendByType([
      record({ id: 'a', typeId: 'service', amount: 200 }),
      record({ id: 'b', typeId: 'service', amount: undefined }),
    ])

    expect(rows).toEqual([{ typeId: 'service', label: 'Tagliando', amount: 200, count: 1 }])
  })
})

describe('maintenanceSpendByMonth', () => {
  it('raggruppa sulla data registrata e ordina dal più vecchio', () => {
    const rows = maintenanceSpendByMonth([
      record({ id: 'a', date: '2026-03-14', amount: 100 }),
      record({ id: 'b', date: '2026-01-05', amount: 50 }),
      record({ id: 'c', date: '2026-03-20', amount: 25 }),
    ])

    expect(rows).toEqual([
      { month: '2026-01', amount: 50, count: 1 },
      { month: '2026-03', amount: 125, count: 2 },
    ])
  })

  it('le voci senza importo non contano', () => {
    const rows = maintenanceSpendByMonth([
      record({ id: 'a', date: '2026-03-14', amount: 100 }),
      record({ id: 'b', date: '2026-03-14', amount: undefined }),
    ])

    expect(rows).toEqual([{ month: '2026-03', amount: 100, count: 1 }])
  })
})

describe('unattributedMaintenanceSpend', () => {
  it('somma solo persone e azienda, mai i mezzi', () => {
    const result = unattributedMaintenanceSpend([
      record({ id: 'a', subjectKind: 'driver', subjectId: 'drv_1', amount: 100 }),
      record({ id: 'b', subjectKind: 'company', subjectId: 'co_demo1', amount: 50 }),
      record({ id: 'c', subjectKind: 'vehicle', subjectId: 'veh_1', amount: 999 }),
    ])

    expect(result).toEqual({ amount: 150, count: 2 })
  })

  it('le voci senza importo non contano', () => {
    const result = unattributedMaintenanceSpend([
      record({ id: 'a', subjectKind: 'driver', amount: undefined }),
    ])

    expect(result).toEqual({ amount: 0, count: 0 })
  })
})

describe('maintenanceCostPerKmByVehicle', () => {
  it('calcola il €/km solo per i mezzi con almeno un viaggio', () => {
    const records = [
      record({
        id: 'a',
        subjectKind: 'vehicle',
        subjectId: 'veh_1',
        date: '2026-01-01',
        amount: 200,
      }),
    ]
    const trips = new Map([['veh_1', [{ date: '2026-01-01', km: 100 }]]])

    const rows = maintenanceCostPerKmByVehicle([V1, V2], records, trips)

    expect(rows).toHaveLength(1)
    expect(rows[0].vehicle).toBe(V1)
    expect(rows[0].result.costPerKm).toBeCloseTo(2, 9)
  })

  it('un mezzo senza viaggi non compare, nemmeno con una mappa vuota per lui', () => {
    const trips = new Map([['veh_1', []]])
    const rows = maintenanceCostPerKmByVehicle([V1], [], trips)
    expect(rows).toEqual([])
  })
})

describe('scheduleVsActual', () => {
  it('accoppia previsto e speso per tipo quando lo schedule esiste con expectedAmount', () => {
    const schedules = [schedule({ id: 'sch_1', typeId: 'revision', expectedAmount: 300 })]
    const records = [
      record({ id: 'a', typeId: 'revision', scheduleId: 'sch_1', amount: 350 }),
      record({ id: 'b', typeId: 'revision', scheduleId: 'sch_1', amount: 250 }),
    ]

    const rows = scheduleVsActual(records, schedules)

    expect(rows).toEqual([
      {
        typeId: 'revision',
        label: 'Revisione',
        count: 2,
        expectedTotal: 600,
        actualTotal: 600,
        delta: 0,
        skipped: 0,
      },
    ])
  })

  it('un movimento senza scheduleId non entra nel confronto', () => {
    const rows = scheduleVsActual([record({ id: 'a', typeId: 'revision', amount: 100 })], [])
    expect(rows).toEqual([])
  })

  it('schedule non più trovato: va in skipped, non ignorato in silenzio', () => {
    const records = [
      record({ id: 'a', typeId: 'revision', scheduleId: 'sch_sparito', amount: 100 }),
    ]
    const rows = scheduleVsActual(records, [])

    expect(rows).toEqual([
      {
        typeId: 'revision',
        label: 'Revisione',
        count: 0,
        expectedTotal: 0,
        actualTotal: 0,
        delta: 0,
        skipped: 1,
      },
    ])
  })

  it('schedule trovato ma senza expectedAmount: va in skipped', () => {
    const schedules = [schedule({ id: 'sch_1', typeId: 'revision', expectedAmount: undefined })]
    const records = [record({ id: 'a', typeId: 'revision', scheduleId: 'sch_1', amount: 100 })]

    const rows = scheduleVsActual(records, schedules)

    expect(rows).toEqual([
      {
        typeId: 'revision',
        label: 'Revisione',
        count: 0,
        expectedTotal: 0,
        actualTotal: 0,
        delta: 0,
        skipped: 1,
      },
    ])
  })

  it('un movimento senza importo non entra, nemmeno come skipped', () => {
    const schedules = [schedule({ id: 'sch_1', typeId: 'revision', expectedAmount: 300 })]
    const records = [
      record({ id: 'a', typeId: 'revision', scheduleId: 'sch_1', amount: undefined }),
    ]

    expect(scheduleVsActual(records, schedules)).toEqual([])
  })
})
