import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useSetupProgress, type SetupProgress } from '@/app/data'
import { SetupGapNote } from './SetupGapNote'
import { SETUP_PATH } from './setupPath'

// `useSetupProgress` legge Dexie con una `useLiveQuery`: qui interessa che cosa **si disegna** dato
// un avanzamento, non la lettura. Il resto del modulo resta quello vero.
vi.mock('@/app/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/app/data')>()),
  useSetupProgress: vi.fn(),
}))

function renderNote(
  progress: SetupProgress | undefined,
  needs: Parameters<typeof SetupGapNote>[0]['needs'],
) {
  vi.mocked(useSetupProgress).mockReturnValue(progress)
  return render(
    <MemoryRouter initialEntries={['/qui']}>
      <Routes>
        <Route path="/qui" element={<SetupGapNote id="nota" needs={needs} />} />
        <Route path={SETUP_PATH} element={<p>Percorso guidato</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

const NOTHING: SetupProgress = { hasCompany: false, hasDepot: false, hasVehicle: false }

describe('SetupGapNote', () => {
  it('non disegna niente finché l’archivio non ha risposto: un riquadro che lampeggia mente', () => {
    const { container } = renderNote(undefined, ['company'])
    expect(container).toBeEmptyDOMElement()
  })

  it('senza titolare dice che cosa manca con le parole del cruscotto, e porta a cominciare', () => {
    renderNote(NOTHING, ['company'])
    expect(screen.getByText('Manca ancora qualcosa per pianificare')).toBeInTheDocument()
    expect(screen.getByText('Un’azienda o il tuo garage')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Comincia/ })).toBeInTheDocument()
  })

  it('porta la propria `id`, che è ciò a cui il pulsante spento si collega', () => {
    const { container } = renderNote(NOTHING, ['company'])
    expect(container.querySelector('#nota')).not.toBeNull()
  })

  it('col titolare ma senza sede, per chi pretende la sede, dice la sede e propone di riprendere', () => {
    renderNote({ companyId: 'co', hasCompany: true, hasDepot: false, hasVehicle: false }, ['depot'])
    expect(screen.getByText('La sede da cui partono i viaggi')).toBeInTheDocument()
    expect(screen.queryByText('Almeno un mezzo in flotta')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Riprendi da dove eri/ })).toBeInTheDocument()
  })

  it('non disegna niente quando ciò che il pulsante pretende c’è', () => {
    const { container } = renderNote(
      { companyId: 'co', hasCompany: true, hasDepot: true, hasVehicle: false },
      ['company', 'depot'],
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('il pulsante porta al percorso guidato', () => {
    renderNote(NOTHING, ['company'])
    fireEvent.click(screen.getByRole('button', { name: /Comincia/ }))
    expect(screen.getByText('Percorso guidato')).toBeInTheDocument()
  })

  it('il testo è nel documento e non in un `title`, che un dito non vede', () => {
    renderNote(NOTHING, ['company'])
    const text = screen.getByText('Un’azienda o il tuo garage')
    expect(text).toBeInTheDocument()
    expect(text.closest('[title]')).toBeNull()
  })

  it('la `id` sta sul testo e non sul pulsante: la descrizione non include «Comincia»', () => {
    const { container } = renderNote(NOTHING, ['company'])
    const described = container.querySelector('#nota')
    expect(described).toHaveTextContent('Un’azienda o il tuo garage')
    expect(described).not.toHaveTextContent('Comincia')
  })
})
