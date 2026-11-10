import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PersistenceState } from '@/services/storagePersistence'
import { currentStorageWords, storageWords, type StorageWords } from './storageWords'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Ogni frase del lessico, a qualunque profondità: `persistence` è un oggetto, il resto testo. */
function sentences(words: StorageWords): string[] {
  const walk = (value: string | object): string[] =>
    typeof value === 'string' ? [value] : Object.values(value).flatMap(walk)
  return walk(words)
}

describe('il lessico del programma installato', () => {
  const desktop = sentences(storageWords('desktop'))

  it('non nomina il browser, i dati del sito o la navigazione privata, che lì non esistono', () => {
    // La frase sulla versione web ne parla senza nominare il browser: dice «versione web».
    for (const sentence of desktop) {
      expect(sentence).not.toMatch(/browser/i)
      expect(sentence).not.toMatch(/\bsito\b/i)
      expect(sentence).not.toMatch(/navigazione privata/i)
    }
  })

  it('non promette di essere «al sicuro»: il disco si rompe e il computer si perde', () => {
    for (const sentence of desktop) expect(sentence).not.toMatch(/sicur/i)
  })

  it('dice dove stanno i dati: questo computer, in una cartella dell’applicazione', () => {
    const words = storageWords('desktop')
    expect(words.firstRunTitle).toBe("L'archivio di questo computer è vuoto")
    expect(words.archiveSubtitle).toContain('questo computer')
    expect(words.archiveSubtitle).toContain("cartella dell'applicazione")
    expect(words.firstRunFootnote).toContain("cartella dell'applicazione")
  })

  it('spiega a chi usava la versione web che i suoi dati sono rimasti lì, e come portarli', () => {
    const { firstRunReason } = storageWords('desktop')
    expect(firstRunReason).toContain('versione web')
    expect(firstRunReason).toMatch(/esporta un backup/)
  })

  it('il backup resta consigliato in ogni frase che parla di perdita', () => {
    const words = storageWords('desktop')
    expect(words.persistence.persisted).toMatch(/serve il backup/)
    expect(words.persistence.unsupported).toMatch(/backup/)
    expect(words.dataSubtitle).toMatch(/senza backup/)
  })

  it('non lascia nessuna frase vuota', () => {
    for (const sentence of desktop) expect(sentence.trim().length).toBeGreaterThan(10)
  })
})

describe('il lessico del browser', () => {
  it('conserva le parole di sempre, a cominciare dal titolo di cui D28 pretende «il fatto»', () => {
    const words = storageWords('browser')
    expect(words.firstRunTitle).toBe("L'archivio di questo browser è vuoto")
    expect(words.noBackupLead).toBe('Nessun backup su questo browser.')
    expect(words.keyHint).toBe('Resta su questo browser e non viene mai inviata altrove.')
  })

  it('e non nomina il computer come luogo dei dati diverso dal browser', () => {
    for (const sentence of sentences(storageWords('browser'))) {
      expect(sentence).not.toMatch(/cartella dell'applicazione/i)
    }
  })
})

describe('le due versioni', () => {
  it('hanno le stesse chiavi: una frase aggiunta a una sola non compila né passa', () => {
    expect(Object.keys(storageWords('desktop')).sort()).toEqual(
      Object.keys(storageWords('browser')).sort(),
    )
    expect(Object.keys(storageWords('desktop').persistence).sort()).toEqual(
      Object.keys(storageWords('browser').persistence).sort(),
    )
  })

  it('coprono tutti gli esiti di persistenceState(), controllato dal compilatore', () => {
    // Se `PersistenceState` guadagnasse un esito che il lessico non ha, questa riga non compila.
    const all: Record<PersistenceState, string> = storageWords('desktop').persistence
    expect(Object.keys(all)).toHaveLength(3)
  })

  it('dicono due cose diverse: nessuna frase è identica fra le due versioni, tranne quelle neutre', () => {
    const browser = storageWords('browser')
    const desktop = storageWords('desktop')
    expect(desktop.firstRunTitle).not.toBe(browser.firstRunTitle)
    expect(desktop.persistence.persisted).not.toBe(browser.persistence.persisted)
    expect(desktop.keyFootnote).not.toBe(browser.keyFootnote)
  })
})

describe('gli errori e le schermate di avvio', () => {
  it('nel programma installato parlano di questo computer e di un’altra finestra', () => {
    const { errors, startup, imageUnsupported } = storageWords('desktop')
    expect(errors.QuotaExceededError).toContain('questo computer')
    expect(errors.VersionError).toContain("un'altra finestra")
    expect(errors.NotFoundError).toContain("un'altra finestra")
    expect(startup.blockedTitle).toBe("Un'altra finestra tiene aperto l'archivio")
    expect(imageUnsupported).toContain('Questo computer')
    for (const sentence of sentences(storageWords('desktop'))) {
      expect(sentence).not.toMatch(/schede?/i)
    }
  })

  it('nel browser restano quelle di sempre', () => {
    const { errors, startup, imageUnsupported } = storageWords('browser')
    expect(errors.VersionError).toContain("un'altra scheda")
    expect(startup.outdatedTitle).toBe('Questa scheda non è più aggiornata')
    expect(imageUnsupported).toBe("Il browser non supporta l'elaborazione di questa immagine.")
  })
})

describe('currentStorageWords', () => {
  it('segue il luogo in cui gira: browser in jsdom, desktop con lo user agent di Electron', () => {
    expect(currentStorageWords()).toBe(storageWords('browser'))
    vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/156.0.8078.80 Electron/45.2.3 Safari/537.36',
    )
    expect(currentStorageWords()).toBe(storageWords('desktop'))
  })
})
