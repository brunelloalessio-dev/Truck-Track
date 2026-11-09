import { describe, expect, it } from 'vitest'
import { TripExportError, parseTripExport, serializeTripExport } from './tripExportFile'
import { fixtureInput } from './export.fixtures'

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
