import { afterEach, describe, expect, it, vi } from 'vitest'
import { describeError, isAbortError, technicalDetail } from './errorMessage'

/** Un errore con un nome proprio, nella forma in cui arrivano quelli di IndexedDB e di Dexie. */
function named(name: string, message = 'technical text'): Error {
  return Object.assign(new Error(message), { name })
}

describe('describeError', () => {
  it('traduce la quota esaurita, che è il guasto che questa applicazione deve saper dire', () => {
    const text = describeError(named('QuotaExceededError'))
    expect(text).toContain('spazio')
    expect(text).toContain('backup')
  })

  it("guarda dentro l'errore che Dexie ha incartato", () => {
    // Senza questo, una quota esaurita arriva come generico errore di transazione e l'utente
    // legge «operazione non riuscita» invece della sola frase che gli fa fare la cosa giusta.
    const wrapped = Object.assign(named('TransactionError', 'Transaction aborted'), {
      inner: named('QuotaExceededError'),
    })
    expect(describeError(wrapped)).toBe(describeError(named('QuotaExceededError')))
  })

  it('lascia passare il messaggio di un `Error` semplice, che in questo progetto è già italiano', () => {
    expect(describeError(new Error('Calcolo itinerario non riuscito: 429'))).toBe(
      'Calcolo itinerario non riuscito: 429',
    )
  })

  it('riconosce la rete assente da un `TypeError` di fetch', () => {
    expect(describeError(new TypeError('Failed to fetch'))).toContain('rete')
  })

  it("ripiega sulla frase di chi chiama quando l'errore non si sa raccontare", () => {
    expect(describeError('rottura', 'Salvataggio non riuscito.')).toBe('Salvataggio non riuscito.')
    expect(describeError(undefined, 'Salvataggio non riuscito.')).toBe('Salvataggio non riuscito.')
    expect(describeError(named('ErroreMaiVisto'), 'Salvataggio non riuscito.')).toBe(
      'Salvataggio non riuscito.',
    )
  })

  it('non si perde in un anello di errori annidati', () => {
    const loop: { name: string; message: string; inner?: unknown } = {
      name: 'AlfaError',
      message: 'a',
    }
    loop.inner = loop
    expect(describeError(loop, 'Fine.')).toBe('Fine.')
  })

  it('legge il nome anche da un oggetto che non eredita da Error', () => {
    expect(describeError({ name: 'VersionError', message: 'x' })).toContain('Ricarica')
  })
})

describe('describeError nel programma installato', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('nel browser nomina il browser e la scheda, nel desktop il computer e la finestra', () => {
    expect(describeError(named('QuotaExceededError'))).toContain('browser')
    expect(describeError(named('NotFoundError'))).toContain("un'altra scheda")
    vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/156.0.8078.80 Electron/45.2.3 Safari/537.36',
    )
    for (const name of [
      'QuotaExceededError',
      'VersionError',
      'MissingAPIError',
      'InvalidStateError',
      'SecurityError',
      'UnknownError',
      'NotFoundError',
    ]) {
      expect(describeError(named(name))).not.toMatch(/browser|scheda|sito|navigazione privata/i)
    }
    expect(describeError(named('NotFoundError'))).toContain("un'altra finestra")
  })
})

describe('isAbortError', () => {
  it('riconosce la cancellazione volontaria, che non è un guasto', () => {
    expect(isAbortError(named('AbortError'))).toBe(true)
    expect(isAbortError(new Error('qualcos altro'))).toBe(false)
    expect(isAbortError(null)).toBe(false)
  })
})

describe('technicalDetail', () => {
  it('affianca il testo tecnico quando aggiunge qualcosa', () => {
    expect(technicalDetail(named('QuotaExceededError', 'DB full'))).toBe(
      'QuotaExceededError: DB full',
    )
  })

  it('tace quando ripeterebbe la frase già mostrata', () => {
    expect(technicalDetail(new Error('Geocoding non riuscito (503)'))).toBeUndefined()
  })

  it('tace su ciò che non ha alcun messaggio', () => {
    expect(technicalDetail({})).toBeUndefined()
    expect(technicalDetail(42)).toBeUndefined()
  })
})
