import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

const showError = vi.fn()

vi.mock('@/app/errors', () => ({ showError: (error: unknown) => showError(error) }))
vi.mock('@/lib/copyText', () => ({ copyText: vi.fn().mockResolvedValue(undefined) }))
vi.mock('sonner', () => ({ toast: Object.assign(vi.fn(), { success: vi.fn() }) }))

import { ShareLinkRow } from './ShareLinkRow'

const HREF = 'https://www.google.com/maps/dir/?api=1&origin=45.4384,10.9916&destination=45.5,11.1'

describe('ShareLinkRow e codice QR', () => {
  beforeEach(() => showError.mockClear())

  it('il QR non c’è finché non lo si chiede, poi compare col nome del collegamento e si richiude', () => {
    render(
      <ul>
        <ShareLinkRow label="Collegamento 1 di 2" href={HREF} />
      </ul>,
    )
    expect(screen.queryByRole('img')).toBeNull()
    const toggle = screen.getByRole('button', { name: 'Mostra il codice QR: Collegamento 1 di 2' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(toggle)
    const qr = screen.getByRole('img', { name: 'Codice QR: Collegamento 1 di 2' })
    expect(qr.querySelector('path')?.getAttribute('d')).toMatch(/^M\d+ \d+h\d+v1h-\d+z/)
    // Nessun colore dichiarato dal disegno: lo prende dal contenitore.
    expect(qr.querySelector('path')).toHaveAttribute('fill', 'currentColor')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(toggle)
    expect(screen.queryByRole('img')).toBeNull()
  })

  it('un collegamento troppo lungo per un QR passa da showError e non apre niente', () => {
    render(
      <ul>
        <ShareLinkRow label="Troppo lungo" href={`https://example.com/${'a'.repeat(4000)}`} />
      </ul>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Mostra il codice QR: Troppo lungo' }))
    expect(showError).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('img')).toBeNull()
  })
})
