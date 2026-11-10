import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { fixtureInput } from '@/services/export/export.fixtures'
import type { ExportBase } from '@/services/export/buildExportInput'

const download = vi.fn()
const copy = vi.fn().mockResolvedValue(undefined)
let current: ExportBase | undefined

vi.mock('@/lib/downloadFile', () => ({ downloadFile: (...args: unknown[]) => download(...args) }))
vi.mock('@/lib/copyText', () => ({ copyText: (text: string) => copy(text) }))
vi.mock('sonner', () => ({ toast: Object.assign(vi.fn(), { success: vi.fn(), warning: vi.fn() }) }))
vi.mock('./useExportData', () => ({ useExportData: () => current }))

import { ExportMenu } from './ExportMenu'

function base(): ExportBase {
  const { generatedAt: _instant, ...rest } = fixtureInput()
  return rest
}

function openMenu() {
  const trigger = screen.getByRole('button', { name: /esporta/i })
  trigger.focus()
  fireEvent.keyDown(trigger, { key: 'Enter' })
}

describe('ExportMenu', () => {
  beforeEach(() => {
    download.mockClear()
    copy.mockClear()
    current = base()
  })
  afterEach(() => {
    current = undefined
  })

  it('finché il viaggio non è letto il pulsante è spento', () => {
    current = undefined
    render(<ExportMenu tripId="trip_t1" />)
    expect(screen.getByRole('button', { name: /esporta/i })).toBeDisabled()
  })

  it('un GPX scaricato ha il nome del viaggio, la data e il tipo giusto', () => {
    render(<ExportMenu tripId="trip_t1" />)
    openMenu()
    fireEvent.click(screen.getByRole('menuitem', { name: /GPX/ }))
    expect(download).toHaveBeenCalledTimes(1)
    const [content, fileName, mimeType] = download.mock.calls[0]
    expect(String(content)).toContain('<gpx')
    expect(fileName).toBe('distribuzione-veneto-nord-est-2026-08-20.gpx')
    expect(mimeType).toBe('application/gpx+xml')
  })

  it('«Copia gli indirizzi» scrive negli appunti il testo dell’elenco', () => {
    render(<ExportMenu tripId="trip_t1" />)
    openMenu()
    fireEvent.click(screen.getByRole('menuitem', { name: /Copia gli indirizzi/ }))
    expect(copy).toHaveBeenCalledTimes(1)
    expect(copy.mock.calls[0][0]).toContain('Distribuzione Veneto / Nord-Est')
  })

  it('senza tappe le voci restano nel menu, spente, con il motivo scritto', () => {
    current = {
      ...base(),
      parts: base().parts.map((part) => ({ ...part, stops: [] })),
      unassignedStops: [],
    }
    render(<ExportMenu tripId="trip_t1" />)
    openMenu()
    const gpx = screen.getByRole('menuitem', { name: /GPX/ })
    expect(gpx).toHaveAttribute('aria-disabled', 'true')
    expect(gpx).toHaveTextContent('Il viaggio non ha tappe.')
    fireEvent.click(gpx)
    expect(download).not.toHaveBeenCalled()
  })

  it('il collegamento Google Maps si apre come elenco, con più collegamenti se il giro è lungo', () => {
    render(<ExportMenu tripId="trip_t1" />)
    openMenu()
    fireEvent.click(screen.getByRole('menuitem', { name: /Google Maps/ }))
    const links = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href')?.startsWith('https://www.google.com/maps'))
    expect(links.length).toBeGreaterThanOrEqual(1)
    for (const link of links) {
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      expect(link).toHaveAttribute('target', '_blank')
    }
  })
})
