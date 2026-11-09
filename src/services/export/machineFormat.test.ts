import { describe, expect, it } from 'vitest'
import { coordinateText, roundCoordinate, utcInstant } from './machineFormat'

describe('coordinateText', () => {
  it('scrive il punto decimale e toglie gli zeri in coda', () => {
    expect(coordinateText(45.5455)).toBe('45.5455')
    expect(coordinateText(11.5)).toBe('11.5')
    expect(coordinateText(-33.8688)).toBe('-33.8688')
    expect(coordinateText(10)).toBe('10')
  })

  it('arrotonda a sei decimali e non lascia la coda binaria di un numero', () => {
    expect(coordinateText(45.54550000000001)).toBe('45.5455')
    expect(coordinateText(11.12345678)).toBe('11.123457')
  })

  it('non scrive mai la notazione esponenziale né un -0', () => {
    expect(coordinateText(0.0000001)).toBe('0')
    expect(coordinateText(-0.0000001)).toBe('0')
    expect(coordinateText(0.000001)).toBe('0.000001')
  })

  it('roundCoordinate dà un numero, per il JSON', () => {
    expect(roundCoordinate(151.20934999)).toBe(151.20935)
    expect(Object.is(roundCoordinate(-1e-9), 0)).toBe(true)
  })
})

describe('utcInstant', () => {
  it("lascia com'è un istante già UTC", () => {
    expect(utcInstant('2026-11-09T10:15:00.000Z')).toBe('2026-11-09T10:15:00.000Z')
  })

  it('riporta a UTC un istante scritto con un offset: GPX vuole un solo modo di dirlo', () => {
    expect(utcInstant('2026-11-09T11:15:00+01:00')).toBe('2026-11-09T10:15:00.000Z')
  })

  it('rifiuta ciò che non è una data invece di scrivere «Invalid Date» in un file', () => {
    expect(() => utcInstant('domani')).toThrow(/Istante non valido/)
  })
})

describe('coordinate non finite', () => {
  it('sollevano invece di scrivere «NaN» in un file che un navigatore rifiuterebbe per intero', () => {
    expect(() => coordinateText(Number.NaN)).toThrow(/Coordinata non valida/)
    expect(() => roundCoordinate(Number.POSITIVE_INFINITY)).toThrow(/Coordinata non valida/)
  })
})
