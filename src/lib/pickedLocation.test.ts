import { describe, expect, it } from 'vitest'
import {
  pickFromMapPoint,
  pickFromPlace,
  placeInputFromPick,
  stopInputFromPick,
} from './pickedLocation'
import type { Place } from '@/entities/types'

const place: Place = {
  id: 'pl_1',
  companyId: 'co_1',
  label: 'Cliente Rossi',
  address: 'Via Roma 1, Firenze',
  lng: 11.25,
  lat: 43.77,
  defaultServiceMinutes: 20,
  region: 'Toscana',
  archivedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
}

describe('pickedLocation: la copia dei campi porta la regione', () => {
  it('da un luogo salvato alla tappa', () => {
    const stop = stopInputFromPick('trip_1', 3, pickFromPlace(place))
    expect(stop).toMatchObject({ tripId: 'trip_1', seq: 3, placeId: 'pl_1', region: 'Toscana' })
    expect(stop.demandKg).toBe(0)
    expect(stop.serviceMinutes).toBe(20)
  })

  it('un luogo senza regione non ne inventa una: la chiave manca', () => {
    const { region: _drop, ...bare } = place
    const stop = stopInputFromPick('t', 0, pickFromPlace(bare))
    expect(stop).not.toHaveProperty('region')
    expect(placeInputFromPick('co_1', pickFromPlace(bare))).not.toHaveProperty('region')
  })

  it('dal clic sulla mappa: regione dal geocoder inverso, o niente', () => {
    expect(pickFromMapPoint(11, 43, { label: 'X', address: 'Y', region: 'Toscana' }).region).toBe(
      'Toscana',
    )
    const none = pickFromMapPoint(11, 43, null)
    expect(none.label).toBe('Tappa sulla mappa')
    expect(none).not.toHaveProperty('region')
  })

  it('nel luogo nuovo della rubrica rapida', () => {
    const input = placeInputFromPick('co_1', { ...pickFromPlace(place), region: 'Umbria' })
    expect(input).toMatchObject({ companyId: 'co_1', region: 'Umbria', category: 'Cliente' })
  })
})
