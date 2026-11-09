import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import { exportAll, importAll } from './backup'
import { BACKUP_TABLES } from './backupSchema'
import { testCarrier, testRateCard } from '@/entities/carrier.fixtures'

/**
 * Il ciclo `exportAll()` → `importAll()` su un database seminato con dati realistici — poche righe
 * per tabella, ma tutte e quindici quelle di `BACKUP_TABLES`. Non basta contare le righe: si
 * confronta il **contenuto**, perché un'importazione che scrive lo stesso numero di righe ma con un
 * campo perso in silenzio è il difetto peggiore che questa rete di sicurezza può avere.
 *
 * L'ordine non è garantito da Dexie fra una scrittura e la lettura successiva, quindi il confronto
 * ordina ogni tabella prima di paragonarla: non importa quale sia la chiave primaria di ciascuna
 * (`id` per quasi tutte, `companyId` per `companySettings`), la serializzazione a stringa dà un
 * ordine stabile senza doverla conoscere tabella per tabella.
 */

type SeedRow = Record<string, unknown>

const SEED: Record<(typeof BACKUP_TABLES)[number], SeedRow[]> = {
  companies: [
    {
      id: 'co_1',
      name: 'Ditta Test',
      kind: 'business',
      vat: 'IT00000000000',
      address: 'Via Test 1, Vicenza',
      phone: '+39 0444 000000',
      email: 'test@example.com',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ],
  depots: [
    {
      id: 'dep_1',
      companyId: 'co_1',
      name: 'Sede Vicenza',
      address: 'Viale della Scienza 12, Vicenza',
      lng: 11.5416,
      lat: 45.5455,
      isDefault: true,
      archivedAt: null,
    },
  ],
  vehicles: [
    {
      id: 'veh_1',
      companyId: 'co_1',
      name: 'Furgone 1',
      plate: 'GK 421 TR',
      typeId: 'van',
      brand: 'Mercedes-Benz',
      model: 'Sprinter 317',
      year: 2022,
      status: 'active',
      driverId: 'drv_1',
      lengthM: 6,
      widthM: 2.05,
      heightM: 2.6,
      grossWeightT: 3.5,
      axles: 2,
      hazmat: false,
      capacityKg: 1400,
      capacityM3: 13,
      powertrain: 'combustion',
      fuelType: 'diesel',
      consumptionKmPerL: 10.2,
      tankLiters: 90,
      costPerKmExtra: 0.09,
      fixedCostPerTrip: 20,
      driverCostPerHour: 22,
      odometerKm: 184000,
      archivedAt: null,
      createdAt: '2026-01-12T08:00:00.000Z',
      updatedAt: '2026-06-30T09:15:00.000Z',
    },
  ],
  places: [
    {
      id: 'pl_1',
      companyId: 'co_1',
      label: 'Verona Quadrante',
      address: 'Via Sommacampagna 61, Verona',
      lng: 10.939,
      lat: 45.416,
      category: 'Cliente',
      defaultServiceMinutes: 25,
      archivedAt: null,
      createdAt: '2026-01-12T08:00:00.000Z',
    },
  ],
  trips: [
    {
      id: 'trip_1',
      companyId: 'co_1',
      name: 'Distribuzione Veneto',
      date: '2026-08-20',
      status: 'planned',
      depotId: 'dep_1',
      vehicleIds: ['veh_1'],
      returnToDepot: true,
      createdAt: '2026-08-11T16:24:03.550Z',
      updatedAt: '2026-08-11T16:24:03.550Z',
    },
  ],
  stops: [
    {
      id: 'stop_1',
      tripId: 'trip_1',
      companyId: 'co_1',
      seq: 0,
      label: 'Verona Quadrante',
      address: 'Via Sommacampagna 61, Verona',
      lng: 10.939,
      lat: 45.416,
      placeId: 'pl_1',
      demandKg: 620,
      demandM3: 4.2,
      serviceMinutes: 25,
      assignedVehicleId: 'veh_1',
    },
  ],
  routes: [
    {
      id: 'rt_1',
      tripId: 'trip_1',
      companyId: 'co_1',
      vehicleId: 'veh_1',
      stopIds: ['stop_1'],
      geometry: [
        [11.5416, 45.5455],
        [10.939, 45.416],
      ],
      distanceM: 61200,
      durationS: 3120,
      provider: 'estimate',
      computedAt: '2026-08-11T16:25:11.004Z',
    },
  ],
  settings: [{ id: 'global', currency: 'EUR', theme: 'dark', activeCompanyId: 'co_1' }],
  fuelPrices: [
    {
      id: 'fp_1',
      companyId: 'co_1',
      fuelType: 'diesel',
      price: 1.75,
      validFrom: '2026-01-01',
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'fp_2',
      companyId: 'co_1',
      fuelType: 'electric',
      price: 0.28,
      validFrom: '2026-01-01',
      createdAt: '2026-01-01T00:00:00.000Z',
    },
  ],
  companySettings: [
    { companyId: 'co_1', avoidTolls: false, tollPerKm: 0.08, defaultDriverCostPerHour: 22 },
  ],
  drivers: [
    {
      id: 'drv_1',
      companyId: 'co_1',
      name: 'Marco Rossi',
      phone: '+39 333 0000000',
      archivedAt: null,
      createdAt: '2026-01-12T08:00:00.000Z',
      updatedAt: '2026-01-12T08:00:00.000Z',
    },
  ],
  maintenanceRecords: [
    {
      id: 'mr_1',
      companyId: 'co_1',
      subjectKind: 'vehicle',
      subjectId: 'veh_1',
      typeId: 'revision',
      date: '2026-02-01',
      amount: 150,
      createdAt: '2026-02-01T00:00:00.000Z',
    },
  ],
  maintenanceSchedules: [
    {
      id: 'ms_1',
      companyId: 'co_1',
      subjectKind: 'vehicle',
      subjectId: 'veh_1',
      typeId: 'insurance',
      dueDate: '2027-01-01',
      recurrence: { months: 12 },
      createdAt: '2026-01-12T08:00:00.000Z',
      updatedAt: '2026-01-12T08:00:00.000Z',
    },
  ],
  // Il listino è di prova, e annida le zone: il giro deve riportarle intatte, null compresi.
  carriers: [{ ...testCarrier({ id: 'car_1', companyId: 'co_1' }) }],
  carrierRateCards: [{ ...testRateCard({ id: 'crc_1', carrierId: 'car_1', ddtFee: null }) }],
}

async function clearBackupTables(): Promise<void> {
  await Promise.all(BACKUP_TABLES.map((table) => db.table(table).clear()))
}

async function seedDatabase(): Promise<void> {
  for (const table of BACKUP_TABLES) {
    await db.table(table).bulkAdd(SEED[table])
  }
}

/** Ordine indipendente dalla chiave primaria di ciascuna tabella. */
function sorted(rows: unknown[]): unknown[] {
  return [...rows].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))
}

beforeEach(async () => {
  await clearBackupTables()
})

describe('exportAll → importAll', () => {
  it('il giro di andata e ritorno lascia ogni tabella identica, contenuto compreso', async () => {
    await seedDatabase()
    const backup = await exportAll()

    await clearBackupTables()
    const summary = await importAll(backup)

    for (const table of BACKUP_TABLES) {
      expect(summary[table]).toBe(SEED[table].length)
      const rows = await db.table(table).toArray()
      expect(sorted(rows)).toEqual(sorted(SEED[table]))
    }
  })

  it('sostituisce integralmente le tabelle: una riga estranea non sopravvive', async () => {
    await seedDatabase()
    const backup = await exportAll()

    // Una riga che il file non conosce, scritta dopo l'esportazione: se `importAll` si limitasse
    // ad aggiungere invece di sostituire, questa sopravviverebbe silenziosamente all'importazione.
    await db.companies.add({
      id: 'co_intrusa',
      name: 'Non dovrebbe restare',
      kind: 'business',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    })

    await importAll(backup)

    const companies = await db.companies.toArray()
    expect(companies.map((c) => c.id)).toEqual(['co_1'])
  })

  it('respinge un file che non è di Truck Track', async () => {
    const backup = await exportAll()
    await expect(importAll({ ...backup, app: 'altra-app' as typeof backup.app })).rejects.toThrow(
      'non è un backup di Truck Track',
    )
  })
})
