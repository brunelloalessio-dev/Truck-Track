import { describe, expect, it } from 'vitest'
import { readCsv } from '@/services/export/csvTestHelpers'
import { sampleVehicle } from '@/entities/schemas.fixtures'
import { reportCsvEntries, type ReportCsvSource } from './reportCsvs'

const SOURCE: ReportCsvSource = {
  range: { from: '2026-03', to: '2026-04' },
  monthly: [
    {
      month: '2026-03',
      costo: 150.5,
      carburante: 80,
      pedaggi: 20,
      autista: 40,
      altro: 10.5,
      km: 412.3,
      viaggi: 4,
    },
    {
      month: '2026-04',
      costo: 0,
      carburante: 0,
      pedaggi: 0,
      autista: 0,
      altro: 0,
      km: 0,
      viaggi: 0,
    },
  ],
  weekdays: [{ giorno: 'Lun', viaggi: 3, km: 200.25 }],
  usage: [
    {
      vehicle: sampleVehicle(),
      trips: 4,
      km: 412.3,
      cost: 150.5,
      costPerKm: 0.365,
      hours: 9.5,
      fuelLiters: 40.2,
      consumption: { actualKmPerL: null, deltaPercent: null, anomalous: false },
    },
    {
      vehicle: { ...sampleVehicle(), id: 'v2', name: 'Fermo' },
      trips: 0,
      km: 0,
      cost: 0,
      costPerKm: 0,
      hours: 0,
      fuelLiters: 0,
      consumption: { actualKmPerL: null, deltaPercent: null, anomalous: false },
    },
  ],
  stops: [{ label: 'Verona Quadrante', address: 'Via Sommacampagna 61', visite: 5, costo: 90 }],
  vehicleKm: {
    points: [{ month: '2026-03', veh_demo1: 412.3 }],
    series: [{ id: 'veh_demo1', name: 'Furgone 1' }],
  },
}

function find(id: string, items = { fixedCost: true, driverCost: true }) {
  const entry = reportCsvEntries(SOURCE, items).find((item) => item.id === id)
  if (!entry) throw new Error(`voce ${id} mancante`)
  return entry
}

describe('reportCsvEntries', () => {
  it('il rendiconto è il grafico dei costi: stessi mesi, stessi numeri, virgola decimale', () => {
    const rows = readCsv(find('rendiconto-costi').csv)
    expect(rows[0]).toContain('Autista (€)')
    expect(rows[1][0]).toBe('2026-03')
    expect(rows[1].at(-1)).toBe('150,50')
    // I mesi senza viaggi restano: il grafico li disegna, il file non li nasconde.
    expect(rows).toHaveLength(3)
  })

  it("su un garage la colonna autista non c'è: due zeri direbbero che costa niente", () => {
    const rows = readCsv(find('rendiconto-costi', { fixedCost: false, driverCost: false }).csv)
    expect(rows[0].some((header) => header.startsWith('Autista'))).toBe(false)
    expect(rows[0]).toContain('Usura e manutenzione (€)')
  })

  it('il confronto fra mezzi esclude chi non ha viaggi, come la tabella a video', () => {
    const rows = readCsv(find('confronto-mezzi').csv)
    expect(rows).toHaveLength(2)
    expect(rows[1][0]).toBe('Furgone 1')
    expect(rows[1]).toContain('0,365')
  })

  it('una colonna per serie nei chilometri per mezzo', () => {
    const rows = readCsv(find('chilometri-per-mezzo').csv)
    expect(rows[0]).toEqual(['Mese', 'Furgone 1 (km)'])
    expect(rows[1]).toEqual(['2026-03', '412,3'])
  })

  it('il nome del file porta il periodo e non ha caratteri vietati', () => {
    for (const entry of reportCsvEntries(SOURCE, { fixedCost: true, driverCost: true })) {
      expect(entry.fileName).toMatch(/^report-.*-2026-03-2026-04\.csv$/)
    }
  })
})
