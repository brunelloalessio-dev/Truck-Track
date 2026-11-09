import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { useSetupProgress } from '@/app/data'
import { SetupChecklist } from '@/features/dashboard/SetupChecklist'
import {
  SETUP_ACTION_RESUME,
  SETUP_ACTION_START,
  SETUP_GAPS_TITLE,
  SETUP_GAP_WORDS,
} from './setupGaps'

vi.mock('@/app/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/app/data')>()),
  useSetupProgress: vi.fn(),
}))

/**
 * Le parole di «cosa manca» vivono in `setupGaps.ts`, ma il riquadro del cruscotto ha ancora le
 * proprie copie — non è un file di chi ha scritto questo modulo. Questo test **rende il riquadro**
 * e lo confronta con la tabella: se un giorno uno dei due cambia una frase senza l'altro, si rompe
 * qui invece di diventare due formulazioni dello stesso fatto, che è ciò che D40 voleva evitare.
 *
 * **Il sottotitolo del riquadro non si confronta, ed è voluto**: nomina «Crea e pianifica» e «queste
 * tre cose», quindi su Flotta o su Sedi sarebbe falso. Il titolo, le tre righe e le due etichette
 * del pulsante invece valgono dovunque.
 */
describe('le parole del cruscotto e quelle dei pulsanti spenti', () => {
  it('il titolo, le tre righe e le due etichette del pulsante sono le stesse', () => {
    vi.mocked(useSetupProgress).mockReturnValue({
      hasCompany: false,
      hasDepot: false,
      hasVehicle: false,
    })
    const { unmount } = render(
      <MemoryRouter>
        <SetupChecklist />
      </MemoryRouter>,
    )
    expect(screen.getByText(SETUP_GAPS_TITLE)).toBeInTheDocument()
    for (const words of SETUP_GAP_WORDS) expect(screen.getByText(words.missing)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: new RegExp(SETUP_ACTION_START) })).toBeInTheDocument()
    unmount()

    // Con un titolare e una sede, le due righe fatte si barrano con la forma «c'è».
    vi.mocked(useSetupProgress).mockReturnValue({
      companyId: 'co',
      hasCompany: true,
      hasDepot: true,
      hasVehicle: false,
    })
    const resumed = render(
      <MemoryRouter>
        <SetupChecklist />
      </MemoryRouter>,
    )
    expect(screen.getByText(SETUP_GAP_WORDS[0].done)).toBeInTheDocument()
    expect(screen.getByText(SETUP_GAP_WORDS[1].done)).toBeInTheDocument()
    expect(screen.getByText(SETUP_GAP_WORDS[2].missing)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: new RegExp(SETUP_ACTION_RESUME) }),
    ).toBeInTheDocument()
    resumed.unmount()

    // E il mezzo da solo (uno stato che il percorso non produce, ma l'archivio sì): la terza.
    vi.mocked(useSetupProgress).mockReturnValue({
      hasCompany: false,
      hasDepot: false,
      hasVehicle: true,
    })
    render(
      <MemoryRouter>
        <SetupChecklist />
      </MemoryRouter>,
    )
    expect(screen.getByText(SETUP_GAP_WORDS[2].done)).toBeInTheDocument()
  })
})
