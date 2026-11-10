import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PRINT_SETTLE_MS, printCurrentPage } from './printPage'

describe('printCurrentPage', () => {
  const root = document.documentElement

  beforeEach(() => {
    vi.useFakeTimers()
    root.className = 'dark'
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    root.className = ''
  })

  it('passa al tema chiaro e alla pagina senza shell per stampare, e rimette tutto a afterprint', async () => {
    let seen = ''
    vi.spyOn(window, 'print').mockImplementation(() => {
      seen = root.className
    })
    const job = printCurrentPage()
    // Subito: classe messa, tema chiaro, ma la finestra non è ancora aperta (i grafici si assestano).
    expect(root.classList.contains('print-page')).toBe(true)
    expect(root.classList.contains('dark')).toBe(false)
    expect(window.print).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(PRINT_SETTLE_MS)
    await job
    expect(window.print).toHaveBeenCalledTimes(1)
    expect(seen).toBe('print-page')
    // Il ritorno di print() non basta: finché l'anteprima non si chiude si resta così.
    expect(root.classList.contains('print-page')).toBe(true)
    window.dispatchEvent(new Event('afterprint'))
    expect(root.className).toBe('dark')
  })

  it('se print() solleva rimette subito il tema e la classe', async () => {
    vi.spyOn(window, 'print').mockImplementation(() => {
      throw new Error('niente stampa')
    })
    const job = printCurrentPage()
    await vi.advanceTimersByTimeAsync(PRINT_SETTLE_MS)
    await job
    expect(root.className).toBe('dark')
  })

  it('un tema che era già chiaro resta chiaro', async () => {
    root.className = ''
    vi.spyOn(window, 'print').mockImplementation(() => undefined)
    const job = printCurrentPage()
    await vi.advanceTimersByTimeAsync(PRINT_SETTLE_MS)
    await job
    window.dispatchEvent(new Event('afterprint'))
    expect(root.className).toBe('')
  })
})
