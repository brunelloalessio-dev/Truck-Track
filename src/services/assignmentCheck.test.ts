import { describe, expect, it } from 'vitest'
import {
  checkAssignment,
  effectiveVehicleId,
  groupStopsByVehicle,
  loadProblem,
} from './assignmentCheck'
import { sampleStop, sampleTrip, sampleVehicle } from '@/entities/schemas.fixtures'
import type { Stop, Vehicle } from '@/entities/types'

/**
 * **Che cosa succede a una ripartizione già fatta quando le tappe cambiano.**
 *
 * È la domanda che il percorso si pone con `isStale` e che l'assegnazione non poteva porsi, perché
 * non ha una fotografia con cui confrontarsi. Questi casi sono la risposta: la si riverifica, e i
 * tre modi in cui una ripartizione smette di valere — una tappa nuova, un carico cresciuto, un
 * mezzo tolto dal viaggio — devono uscire tutti e tre da qui.
 */

function vehicle(id: string, overrides: Partial<Vehicle> = {}): Vehicle {
  return { ...sampleVehicle(), id, name: id, capacityKg: 1000, capacityM3: 10, ...overrides }
}

function stop(id: string, overrides: Partial<Stop> = {}): Stop {
  return {
    ...sampleStop(),
    id,
    label: id,
    demandKg: 100,
    demandM3: 1,
    demandPallets: undefined,
    assignedVehicleId: undefined,
    ...overrides,
  }
}

describe('effectiveVehicleId — l’assenza vuol dire due cose diverse', () => {
  it('su un viaggio con un mezzo solo significa «quel mezzo»', () => {
    // È la situazione di ogni viaggio già in archivio: il pianificatore non ha mai scritto
    // `assignedVehicleId`, e senza questa regola risulterebbero tutte non assegnate.
    const trip = { ...sampleTrip(), vehicleIds: ['v1'] }
    expect(effectiveVehicleId(stop('s1'), trip)).toBe('v1')
  })

  it('su un viaggio con più mezzi significa «non ancora assegnata»', () => {
    const trip = { ...sampleTrip(), vehicleIds: ['v1', 'v2'] }
    expect(effectiveVehicleId(stop('s1'), trip)).toBeUndefined()
  })

  it('il campo scritto vince comunque sul sottinteso', () => {
    const trip = { ...sampleTrip(), vehicleIds: ['v1'] }
    expect(effectiveVehicleId(stop('s1', { assignedVehicleId: 'v9' }), trip)).toBe('v9')
  })
})

describe('groupStopsByVehicle', () => {
  it('tiene una voce anche per il mezzo rimasto senza tappe', () => {
    const trip = { ...sampleTrip(), vehicleIds: ['v1', 'v2'] }
    const groups = groupStopsByVehicle([stop('s1', { assignedVehicleId: 'v1' })], trip)

    expect(groups.byVehicle.get('v2')).toEqual([])
  })

  it('separa le tappe di un mezzo che non fa più parte del viaggio', () => {
    const trip = { ...sampleTrip(), vehicleIds: ['v1', 'v2'] }
    const groups = groupStopsByVehicle(
      [stop('s1', { assignedVehicleId: 'v1' }), stop('s2', { assignedVehicleId: 'venduto' })],
      trip,
    )

    expect(groups.orphans.map((item) => item.id)).toEqual(['s2'])
    expect(groups.unassigned).toEqual([])
  })
})

describe('checkAssignment — i tre modi in cui una ripartizione smette di valere', () => {
  const trip = { ...sampleTrip(), vehicleIds: ['v1', 'v2'] }

  it('non segnala niente quando i conti tornano', () => {
    const check = checkAssignment(
      [stop('s1', { assignedVehicleId: 'v1' }), stop('s2', { assignedVehicleId: 'v2' })],
      trip,
      [vehicle('v1'), vehicle('v2')],
    )

    expect(check.ok).toBe(true)
    expect(check.unverified).toEqual([])
  })

  it('vede una tappa aggiunta dopo, che nessuno ha ancora assegnato', () => {
    const check = checkAssignment([stop('s1', { assignedVehicleId: 'v1' }), stop('nuova')], trip, [
      vehicle('v1'),
      vehicle('v2'),
    ])

    expect(check.unassignedStopIds).toEqual(['nuova'])
    expect(check.ok).toBe(false)
  })

  it('vede un carico cresciuto dopo l’assegnazione', () => {
    /*
     * È il caso che un contrassegno «da rifare» non vedrebbe: nessuno ha toccato l'assegnazione,
     * quindi non ci sarebbe niente da invalidare — è la tappa ad essere diventata più pesante del
     * mezzo su cui sta.
     */
    const check = checkAssignment([stop('s1', { assignedVehicleId: 'v1', demandKg: 1800 })], trip, [
      vehicle('v1'),
      vehicle('v2'),
    ])

    expect(check.loads[0].overKg).toBe(true)
    expect(check.ok).toBe(false)
  })

  it('vede un mezzo tolto dal viaggio, e le tappe che ci erano sopra', () => {
    const check = checkAssignment([stop('s1', { assignedVehicleId: 'venduto' })], trip, [
      vehicle('v1'),
      vehicle('v2'),
    ])

    expect(check.orphanStopIds).toEqual(['s1'])
    expect(check.ok).toBe(false)
  })

  it('segnala i bancali non verificabili senza per questo dire che c’è un problema', () => {
    // Il terzo canale non è un errore: la tappa è assegnata e il giro si può fare. Dice soltanto
    // che una verifica non è stata possibile, ed è per questo che `ok` resta vero.
    const check = checkAssignment(
      [stop('s1', { assignedVehicleId: 'v1', demandPallets: 4 })],
      trip,
      [vehicle('v1'), vehicle('v2')],
    )

    expect(check.unverified).toHaveLength(1)
    expect(check.unverified[0].stopId).toBe('s1')
    expect(check.ok).toBe(true)
  })

  it('confronta i posti a pavimento solo quando il mezzo li dichiara', () => {
    const counted = vehicle('v1', { capacityPallets: 3 })
    const check = checkAssignment(
      [stop('s1', { assignedVehicleId: 'v1', demandPallets: 6 })],
      trip,
      [counted, vehicle('v2')],
    )

    expect(check.loads[0].overPallets).toBe(true)
    expect(check.unverified).toEqual([])
  })

  it('vede la tipologia richiesta aggiunta dopo l’assegnazione', () => {
    const check = checkAssignment(
      [stop('s1', { assignedVehicleId: 'v1', requiredTypeId: 'tanker' })],
      trip,
      [vehicle('v1', { typeId: 'van' }), vehicle('v2')],
    )

    expect(check.loads[0].wrongTypeStopIds).toEqual(['s1'])
    expect(loadProblem(check.loads[0], vehicle('v1', { typeId: 'van' }))).toContain('tipologia')
  })
})

describe('loadProblem', () => {
  const solo = { ...sampleTrip(), vehicleIds: ['v1'] }

  it('tace quando non c’è niente da dire', () => {
    const check = checkAssignment([stop('s1', { assignedVehicleId: 'v1' })], solo, [vehicle('v1')])
    expect(loadProblem(check.loads[0], vehicle('v1'))).toBeNull()
  })

  it('elenca tutte le dimensioni sforate, non solo la prima', () => {
    const check = checkAssignment(
      [stop('s1', { assignedVehicleId: 'v1', demandKg: 5000, demandM3: 50 })],
      solo,
      [vehicle('v1')],
    )

    const message = loadProblem(check.loads[0], vehicle('v1'))
    expect(message).toContain('peso')
    expect(message).toContain('volume')
  })
})
