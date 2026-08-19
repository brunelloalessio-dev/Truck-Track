import { describe, expect, it } from 'vitest'
import { backupAge, BACKUP_STALE_DAYS } from './backupJournal'

const NOW = new Date('2026-08-19T10:00:00.000Z')

/** Una data di `n` giorni fa rispetto a `NOW`. */
function daysAgo(n: number): string {
  return new Date(NOW.getTime() - n * 24 * 60 * 60 * 1000).toISOString()
}

describe('backupAge', () => {
  it('distingue «mai fatto» da «fatto e invecchiato»', () => {
    // Sono due stati diversi e vanno detti diversamente: chi non ha mai esportato non sa che si
    // può fare, chi ha esportato tre settimane fa lo sa e se n'è dimenticato.
    expect(backupAge(null, NOW)).toEqual({ freshness: 'never', days: undefined })
    expect(backupAge(daysAgo(30), NOW).freshness).toBe('stale')
  })

  it('conta i giorni interi trascorsi', () => {
    expect(backupAge(daysAgo(0), NOW).days).toBe(0)
    expect(backupAge(daysAgo(3), NOW).days).toBe(3)
    expect(backupAge(daysAgo(3.9), NOW).days).toBe(3)
  })

  it('invecchia esattamente sulla soglia, non un giorno dopo', () => {
    expect(backupAge(daysAgo(BACKUP_STALE_DAYS - 1), NOW).freshness).toBe('fresh')
    expect(backupAge(daysAgo(BACKUP_STALE_DAYS), NOW).freshness).toBe('stale')
  })

  it('tratta una data nel futuro come zero giorni, non come un numero negativo', () => {
    // Orologio spostato, o file arrivato da un altro computer: il promemoria non deve mai
    // sembrare rotto proprio mentre chiede fiducia.
    const age = backupAge(daysAgo(-5), NOW)
    expect(age).toEqual({ freshness: 'fresh', days: 0 })
  })

  it('non si fida di ciò che trova scritto', () => {
    // Il valore arriva da `localStorage`, che chiunque può modificare a mano.
    expect(backupAge('ieri', NOW).freshness).toBe('never')
    expect(backupAge('', NOW).freshness).toBe('never')
  })
})
