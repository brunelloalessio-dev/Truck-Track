import { describe, expect, it } from 'vitest'
import { assignStopsToVehicles } from './assignment'
import { ctx, EAST, planOf, stop, vehicle, WEST } from './assignment.fixtures'
import type { VehicleTypeId } from '@/entities/types'

/**
 * **I vincoli rigidi non si violano mai**, ed è la promessa su cui si regge l'accettazione di una
 * ripartizione: l'utente non ricontrolla a mano venti tappe, e un carico messo su un mezzo che non
 * lo porta si scopre al magazzino.
 */

describe('assignStopsToVehicles — i vincoli rigidi', () => {
  it('non supera mai la capacità in kg, e lascia fuori ciò che non ci sta', () => {
    // Due tappe da 800 kg su un mezzo solo da 1.000: la seconda non ha dove andare.
    const only = vehicle('v1', { capacityKg: 1000, capacityM3: 100 })
    const stops = [stop('s1', EAST, { demandKg: 800 }), stop('s2', WEST, { demandKg: 800 })]

    const result = assignStopsToVehicles({ ...ctx([only]), stops })

    expect(planOf(result, 'v1').stopIds).toHaveLength(1)
    expect(result.unassigned).toHaveLength(1)
    expect(result.unassigned[0].reason).toContain('già carichi al limite')
  })

  it('non supera mai la capacità in m³', () => {
    const only = vehicle('v1', { capacityKg: 100_000, capacityM3: 10 })
    const stops = [stop('s1', EAST, { demandM3: 6 }), stop('s2', WEST, { demandM3: 6 })]

    const result = assignStopsToVehicles({ ...ctx([only]), stops })

    expect(planOf(result, 'v1').loadM3).toBeLessThanOrEqual(10)
    expect(result.unassigned.map((item) => item.stopId)).toEqual(['s2'])
  })

  it('distingue «nessun mezzo è abbastanza grande» da «sono tutti pieni»', () => {
    // Le due frasi si risolvono in modi diversi: la prima dividendo la consegna, la seconda
    // aggiungendo un mezzo alla ripartizione. Dire sempre la stessa non aiuterebbe né l'una né
    // l'altra.
    const small = vehicle('v1', { capacityKg: 500 })
    const result = assignStopsToVehicles({
      ...ctx([small]),
      stops: [stop('s1', EAST, { demandKg: 3000 })],
    })

    expect(result.unassigned[0].reason).toContain('abbastanza capiente')
    expect(result.unassigned[0].reason).toContain('3,0 t')
  })

  it('non inventa un mezzo quando la flotta inclusa è vuota', () => {
    // Caso limite vero: la schermata lascia togliere tutti i mezzi, e il calcolo deve dirlo invece
    // di restituire un elenco vuoto che si legge come «tutto assegnato».
    const result = assignStopsToVehicles({ ...ctx([]), stops: [stop('s1', EAST)] })

    expect(result.plans).toEqual([])
    expect(result.unassigned).toEqual([
      { stopId: 's1', reason: 'Nessun mezzo incluso nella ripartizione' },
    ])
  })

  it('rispetta la tipologia richiesta dalla tappa e la nomina quando manca', () => {
    const van = vehicle('v1', { typeId: 'van' })
    const result = assignStopsToVehicles({
      ...ctx([van]),
      stops: [stop('s1', EAST, { requiredTypeId: 'refrigerated' as VehicleTypeId })],
    })

    expect(result.plans[0].stopIds).toEqual([])
    expect(result.unassigned[0].reason).toContain('Frigorifero')
  })

  it('manda la tappa sul mezzo della tipologia richiesta anche se non è il più economico', () => {
    const cheap = vehicle('v1', { typeId: 'van', costPerKmExtra: 0 })
    const fridge = vehicle('v2', { typeId: 'refrigerated', costPerKmExtra: 5 })
    const result = assignStopsToVehicles({
      ...ctx([cheap, fridge]),
      stops: [stop('s1', EAST, { requiredTypeId: 'refrigerated' as VehicleTypeId })],
    })

    expect(planOf(result, 'v2').stopIds).toEqual(['s1'])
    expect(result.unassigned).toEqual([])
  })
})

describe('assignStopsToVehicles — i bancali, e il terzo canale di D24', () => {
  it('vincolano davvero quando entrambi i lati li dichiarano', () => {
    const counted = vehicle('v1', { capacityKg: 100_000, capacityM3: 1000, capacityPallets: 10 })
    const stops = [stop('s1', EAST, { demandPallets: 8 }), stop('s2', WEST, { demandPallets: 8 })]

    const result = assignStopsToVehicles({ ...ctx([counted]), stops })

    expect(planOf(result, 'v1').loadPallets).toBe(8)
    expect(result.unassigned).toHaveLength(1)
    expect(result.unverified).toEqual([])
  })

  it('assegnano e segnalano quando li dichiara solo la tappa', () => {
    // La decisione del committente: rifiutare renderebbe inutilizzabile metà flotta appena qualcuno
    // compila un campo facoltativo, assegnare in silenzio farebbe credere a una verifica mai fatta.
    const blind = vehicle('v1', { capacityKg: 100_000, capacityM3: 1000 })
    const result = assignStopsToVehicles({
      ...ctx([blind]),
      stops: [stop('s1', EAST, { demandPallets: 6 })],
    })

    expect(planOf(result, 'v1').stopIds).toEqual(['s1'])
    expect(result.unassigned).toEqual([])
    expect(result.unverified).toEqual([
      { stopId: 's1', vehicleId: 'v1', reason: expect.stringContaining('6 posti a pavimento') },
    ])
  })

  it('non dicono niente quando li dichiara solo il mezzo', () => {
    const counted = vehicle('v1', { capacityPallets: 10 })
    const result = assignStopsToVehicles({
      ...ctx([counted]),
      stops: [stop('s1', EAST)],
    })

    expect(planOf(result, 'v1').stopIds).toEqual(['s1'])
    expect(result.unverified).toEqual([])
  })

  it('lascia fuori la tappa che nessun mezzo che li conta riesce a portare', () => {
    const counted = vehicle('v1', { capacityPallets: 4 })
    const result = assignStopsToVehicles({
      ...ctx([counted]),
      stops: [stop('s1', EAST, { demandPallets: 12 })],
    })

    expect(result.unassigned[0].reason).toContain('12 posti a pavimento')
  })
})
