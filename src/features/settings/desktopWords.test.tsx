import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { FirstRunScreen } from '@/app/startup/FirstRunScreen'
import { ConfirmProvider } from '@/components/ui'
import { ApiKeyStep } from '@/features/onboarding/ApiKeyStep'
import { storageWords } from '@/lib/storageWords'
import { ArchiveCard } from './ArchiveCard'
import { BackupAgeNote } from './BackupAgeNote'
import { DataManagementCard } from './DataManagementCard'
import { RoutingServiceCard } from './RoutingServiceCard'

/**
 * Le sei schermate che nominavano «il browser», **rese** nei due luoghi in cui girano.
 *
 * `storageWords.test.ts` guarda il lessico; qui si guarda che i componenti lo **usino**. Il difetto
 * che questo test prende è l'altro: una frase tornata letterale in un componente, che il lessico
 * non vede e che nel programma installato direbbe ancora «browser». Per questo, oltre a cercare le
 * frasi attese, nel luogo desktop si controlla **tutto il testo della schermata**.
 */
const ELECTRON =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/156.0.8078.80 Electron/45.2.3 Safari/537.36'

afterEach(() => {
  vi.restoreAllMocks()
})

function asDesktop() {
  vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(ELECTRON)
}

function show(element: ReactElement) {
  return render(<ConfirmProvider>{element}</ConfirmProvider>)
}

describe('nel programma installato', () => {
  it('il primo avvio dice «computer» e spiega a chi usava la versione web dove sono i suoi dati', () => {
    asDesktop()
    const { container } = show(<FirstRunScreen />)
    const words = storageWords('desktop')
    expect(screen.getByRole('heading', { name: words.firstRunTitle })).toBeInTheDocument()
    expect(screen.getByText(words.firstRunReason, { exact: false })).toBeInTheDocument()
    expect(screen.getByText(words.firstRunFootnote)).toBeInTheDocument()
    expect(container).not.toHaveTextContent(/browser/i)
  })

  it('le impostazioni dell’archivio e dei dati non nominano il browser', async () => {
    asDesktop()
    const archive = show(<ArchiveCard />)
    const words = storageWords('desktop')
    expect(await screen.findByText(words.archiveSubtitle)).toBeInTheDocument()
    // jsdom non ha `navigator.storage`: l'esito è «non dichiarato», e la frase è quella desktop.
    expect(await screen.findByText(words.persistence.unsupported)).toBeInTheDocument()
    expect(await screen.findByText(words.spaceUnknown)).toBeInTheDocument()
    expect(archive.container).not.toHaveTextContent(/browser|\bsito\b/i)
    archive.unmount()

    const data = show(<DataManagementCard />)
    expect(screen.getByText(words.dataSubtitle)).toBeInTheDocument()
    expect(screen.getByText(words.noBackupLead)).toBeInTheDocument()
    expect(data.container).not.toHaveTextContent(/browser|\bsito\b/i)
  })

  it('nel caso vero del desktop, dove `persisted()` vale subito true, la promessa è quella del programma', async () => {
    // D41: in Electron la conservazione risulta concessa al primo avvio, senza chiederla. jsdom non
    // ha `navigator.storage`, quindi lo si sostituisce per il tempo di questa prova.
    asDesktop()
    Object.defineProperty(window.navigator, 'storage', {
      configurable: true,
      value: {
        persisted: async () => true,
        estimate: async () => ({ usage: 4_000_000, quota: 40_000_000_000 }),
      },
    })
    try {
      const { container } = show(<ArchiveCard />)
      expect(
        await screen.findByText(storageWords('desktop').persistence.persisted),
      ).toBeInTheDocument()
      expect(container).not.toHaveTextContent(/browser|\bsito\b/i)
    } finally {
      // Si toglie la proprietà messa sull'istanza: il getter di jsdom sta sul prototipo.
      Reflect.deleteProperty(window.navigator, 'storage')
    }
  })

  it('l’avviso «nessun backup» dice che cosa si rischia senza parlare del browser', () => {
    asDesktop()
    const { container } = show(<BackupAgeNote />)
    const words = storageWords('desktop')
    expect(screen.getByText(words.noBackupLead)).toBeInTheDocument()
    expect(screen.getByText(words.noBackupRest, { exact: false })).toBeInTheDocument()
    expect(container).not.toHaveTextContent(/browser|\bsito\b/i)
  })

  it('la chiave del servizio resta «su questo computer», nelle impostazioni e nel percorso guidato', () => {
    asDesktop()
    const words = storageWords('desktop')
    const settings = show(<RoutingServiceCard />)
    expect(screen.getByText(words.keyHint)).toBeInTheDocument()
    expect(settings.container).not.toHaveTextContent(/browser/i)
    settings.unmount()

    const step = show(<ApiKeyStep onNext={() => undefined} onBack={() => undefined} />)
    expect(screen.getByText(words.keyFootnote)).toBeInTheDocument()
    expect(step.container).not.toHaveTextContent(/browser/i)
  })
})

describe('nel browser', () => {
  it('le parole restano quelle di sempre', async () => {
    const first = show(<FirstRunScreen />)
    expect(
      screen.getByRole('heading', { name: "L'archivio di questo browser è vuoto" }),
    ).toBeInTheDocument()
    first.unmount()

    const archive = show(<ArchiveCard />)
    expect(
      await screen.findByText(
        "I dati vivono in questo browser: qui c'è quanto il browser promette e quanto spazio occupano",
      ),
    ).toBeInTheDocument()
    expect(await screen.findByText('Questo browser non dichiara lo spazio occupato.')).toBeVisible()
    archive.unmount()

    const note = show(<BackupAgeNote />)
    expect(screen.getByText('Nessun backup su questo browser.')).toBeInTheDocument()
    note.unmount()

    show(<RoutingServiceCard />)
    expect(
      screen.getByText('Resta su questo browser e non viene mai inviata altrove.'),
    ).toBeInTheDocument()
  })
})
