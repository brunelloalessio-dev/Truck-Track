import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import { fixtureInput } from '@/services/export/export.fixtures'
import { CostSummaryPrint } from './CostSummaryPrint'
import { PrintPortal } from './PrintPortal'
import { TripSheetPrint } from './TripSheetPrint'

describe('TripSheetPrint', () => {
  it('porta azienda, viaggio, mezzo, autista, orari e lo spazio per le firme', () => {
    render(<TripSheetPrint input={fixtureInput()} />)
    expect(screen.getByText(/Trasporti Ferrari & Figli/)).toBeInTheDocument()
    expect(screen.getByText('Foglio di viaggio')).toBeInTheDocument()
    expect(screen.getByText(/Furgone 1 \(GK 421 TR\)/)).toBeInTheDocument()
    expect(screen.getByText('Marco Bianchi')).toBeInTheDocument()
    // Partenza 08:00, prima tappa a 30 minuti (fixture): arrivo 08:30.
    expect(screen.getAllByText('08:30').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Firma dell'autista/)).toHaveLength(2)
  })

  it("le note delle tappe e il nome dell'autista ci sono, anche se i file non li portano (D49)", () => {
    const base = fixtureInput()
    const input = {
      ...base,
      parts: base.parts.map((part) => ({
        ...part,
        driver: { id: 'drv_riservato', name: 'Autista Riservato' },
        stops: part.stops.map((stop) => ({ ...stop, notes: 'NOTA-RISERVATA-XYZ' })),
      })),
    }
    render(<TripSheetPrint input={input} />)
    expect(screen.getAllByText('Autista Riservato').length).toBeGreaterThan(0)
    expect(screen.getAllByText('NOTA-RISERVATA-XYZ').length).toBeGreaterThan(0)
  })

  it('un foglio per mezzo, e le tappe senza mezzo in una sezione a parte', () => {
    const { container } = render(<TripSheetPrint input={fixtureInput()} />)
    expect(container.querySelectorAll('section.print-break')).toHaveLength(2)
    expect(screen.getByText('Tappe senza un mezzo')).toBeInTheDocument()
  })

  it('riporta le avvertenze dei generatori: chi riceve la carta non vede i banner', () => {
    const input = fixtureInput()
    render(
      <TripSheetPrint
        input={{ ...input, parts: input.parts.map((part) => ({ ...part, route: undefined })) }}
      />,
    )
    expect(screen.getAllByText(/non è stato calcolato/).length).toBeGreaterThan(0)
  })

  it('su un garage non ci sono carico né finestre orarie', () => {
    const input = fixtureInput({ company: { id: 'g', name: 'Il mio garage', kind: 'personal' } })
    render(<TripSheetPrint input={input} />)
    expect(screen.queryByText('Carico')).not.toBeInTheDocument()
    expect(screen.queryByText('Finestra')).not.toBeInTheDocument()
  })
})

describe('CostSummaryPrint', () => {
  it('mostra le voci attive, il totale e la data dei prezzi', () => {
    render(<CostSummaryPrint input={fixtureInput()} />)
    expect(screen.getByText('Riepilogo costi')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Autista' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Costo fisso' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Totale' })).toBeInTheDocument()
    expect(screen.getByText(/prezzi del carburante in vigore il/)).toBeInTheDocument()
  })

  it('un garage non ha la colonna dell’autista né del costo fisso (D39)', () => {
    const input = fixtureInput({
      company: { id: 'g', name: 'Il mio garage', kind: 'personal' },
      activeItems: { fixedCost: false, driverCost: false },
    })
    render(<CostSummaryPrint input={input} />)
    expect(screen.queryByRole('columnheader', { name: 'Autista' })).not.toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Costo fisso' })).not.toBeInTheDocument()
  })

  it('un mezzo senza percorso ha «—» e non zero, e il totale dice che lo ha escluso', () => {
    const input = fixtureInput()
    const [first, second] = input.parts
    render(
      <CostSummaryPrint input={{ ...input, parts: [first, { ...second, route: undefined }] }} />,
    )
    const row = screen.getByRole('cell', { name: /Camion 2/ }).closest('tr')
    if (!row) throw new Error('riga mancante')
    expect(within(row).getAllByText('—').length).toBeGreaterThan(3)
    expect(screen.getByText(/Esclusi 1 mezzi senza percorso/)).toBeInTheDocument()
  })
})

describe('PrintPortal', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('monta il documento sotto body, apre la stampa una volta e poi avvisa', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    const onDone = vi.fn()
    const { container } = render(
      <PrintPortal onDone={onDone}>
        <p>Documento</p>
      </PrintPortal>,
    )
    // Non dentro il contenitore del test: sotto body, come vuole `src/print.css`.
    expect(container).toBeEmptyDOMElement()
    expect(document.body.querySelector(':scope > #print-root')).toHaveTextContent('Documento')
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1))
    expect(print).toHaveBeenCalledTimes(1)
  })

  it('se la stampa solleva, lo dice e libera comunque il documento', async () => {
    vi.spyOn(window, 'print').mockImplementation(() => {
      throw new Error('stampa non disponibile')
    })
    const onDone = vi.fn()
    render(
      <PrintPortal onDone={onDone}>
        <p>Documento</p>
      </PrintPortal>,
    )
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1))
  })
})
