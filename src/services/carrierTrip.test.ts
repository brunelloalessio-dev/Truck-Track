import { describe, expect, it } from 'vitest'
import { defaultCarrierLeg } from './carrierTrip'
import { sampleDepot, sampleRoute, sampleVehicle } from '@/entities/schemas.fixtures'
import { haversine, DETOUR_FACTOR } from '@/lib/geo'

const depot = sampleDepot()
const stop = { id: 'stop_a', lng: 11.25, lat: 43.77 }

describe('defaultCarrierLeg: chilometri e ore senza chiamate esterne', () => {
  it('stima in linea d’aria con detour, andata e ritorno, e lo dichiara', () => {
    const leg = defaultCarrierLeg({
      depot,
      stop,
      returnToDepot: true,
      routes: [],
      vehicle: sampleVehicle(),
    })
    const oneWay = haversine([depot.lng, depot.lat], [stop.lng, stop.lat]) * DETOUR_FACTOR
    expect(leg?.source).toBe('estimated')
    expect(leg?.distanceM).toBeCloseTo(oneWay * 2, 6)
    expect(leg?.durationS).toBeGreaterThan(0)
  })

  it('solo andata se il viaggio non rientra', () => {
    const both = defaultCarrierLeg({
      depot,
      stop,
      returnToDepot: true,
      routes: [],
      vehicle: undefined,
    })
    const one = defaultCarrierLeg({
      depot,
      stop,
      returnToDepot: false,
      routes: [],
      vehicle: undefined,
    })
    expect(one!.distanceM * 2).toBeCloseTo(both!.distanceM, 6)
  })

  it('usa l’itinerario calcolato solo se è fatto di questa tappa e basta', () => {
    const vehicle = sampleVehicle()
    const route = {
      ...sampleRoute(),
      vehicleId: vehicle.id,
      stopIds: ['stop_a'],
      distanceM: 400_000,
      durationS: 18_000,
      provider: 'ors' as const,
    }
    const own = defaultCarrierLeg({ depot, stop, returnToDepot: true, routes: [route], vehicle })
    expect(own).toEqual({ distanceM: 400_000, durationS: 18_000, source: 'route' })

    const many = { ...route, stopIds: ['stop_a', 'stop_b'] }
    const fallback = defaultCarrierLeg({
      depot,
      stop,
      returnToDepot: true,
      routes: [many],
      vehicle,
    })
    expect(fallback?.source).toBe('estimated')
  })

  it('un itinerario di ripiego resta «stimato»', () => {
    const vehicle = sampleVehicle()
    const route = {
      ...sampleRoute(),
      vehicleId: vehicle.id,
      stopIds: ['stop_a'],
      provider: 'estimate' as const,
    }
    expect(
      defaultCarrierLeg({ depot, stop, returnToDepot: true, routes: [route], vehicle })?.source,
    ).toBe('estimated')
  })

  it('senza sede e senza itinerario non c’è niente da stimare', () => {
    expect(
      defaultCarrierLeg({
        depot: undefined,
        stop,
        returnToDepot: true,
        routes: [],
        vehicle: undefined,
      }),
    ).toBeNull()
  })
})
