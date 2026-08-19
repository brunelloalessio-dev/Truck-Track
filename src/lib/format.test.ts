import { describe, expect, it } from 'vitest'
import { clock, parseClock, timeRange } from './format'

/**
 * `clock` e `parseClock` sono le due metà della stessa conversione, e l'unica cosa che davvero
 * conta è che siano l'una l'inversa dell'altra: fra il campo orario del browser, che parla in
 * "HH:MM", e il modello, che tiene i minuti dalla mezzanotte, non ci deve essere perdita.
 *
 * Erano collaudate da nulla: `clock` esisteva dal blocco 1 e non aveva **un solo chiamante**.
 */

describe('parseClock', () => {
  it("è l'inverso di clock su ogni minuto della giornata", () => {
    for (let minutes = 0; minutes < 1440; minutes++) {
      expect(parseClock(clock(minutes))).toBe(minutes)
    }
  })

  it('legge la forma che produce il campo orario del browser', () => {
    expect(parseClock('00:00')).toBe(0)
    expect(parseClock('08:30')).toBe(510)
    expect(parseClock('23:59')).toBe(1439)
  })

  it("accetta l'ora senza lo zero davanti, che è come la si digita", () => {
    expect(parseClock('8:30')).toBe(510)
  })

  it('ignora lo spazio attorno', () => {
    expect(parseClock('  09:15 ')).toBe(555)
  })

  it('rifiuta un campo svuotato invece di leggerlo come mezzanotte', () => {
    // È la ragione per cui la firma restituisce `null` e non un numero: uno zero silenzioso qui
    // sarebbe un orario plausibile e inventato, e nessuno se ne accorgerebbe.
    expect(parseClock('')).toBeNull()
    expect(parseClock('   ')).toBeNull()
  })

  it('rifiuta un orario che non esiste', () => {
    expect(parseClock('24:00')).toBeNull()
    expect(parseClock('25:00')).toBeNull()
    expect(parseClock('08:60')).toBeNull()
    expect(parseClock('08:99')).toBeNull()
  })

  it('rifiuta ciò che non è un orario', () => {
    expect(parseClock('otto e mezza')).toBeNull()
    expect(parseClock('830')).toBeNull()
    expect(parseClock('08.30')).toBeNull()
    expect(parseClock('08:3')).toBeNull()
    expect(parseClock('08:30:00')).toBeNull()
    expect(parseClock('-1:00')).toBeNull()
  })
})

describe('timeRange', () => {
  it('scrive la finestra come si legge', () => {
    expect(timeRange(480, 720)).toBe('08:00 – 12:00')
  })

  it('porta a 00:00 la mezzanotte di fine giornata, che nel modello è 1440', () => {
    // Il modello ammette 1440 come limite superiore di una finestra: `clock` lo riporta a
    // 00:00 con il modulo 24, ed è la forma giusta da mostrare.
    expect(timeRange(0, 1440)).toBe('00:00 – 00:00')
  })
})
