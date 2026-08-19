import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Badge } from './Badge'

/**
 * Il test di esempio dello Step 01: il primo componente React collaudato con Testing Library
 * sopra `environment: 'jsdom'`. `Badge` è la scelta più semplice del catalogo — nessuna
 * dipendenza da Dexie, dal router o da un contesto — proprio perché deve dimostrare l'ambiente,
 * non il componente.
 */
describe('Badge', () => {
  it('mostra il contenuto ricevuto', () => {
    render(<Badge>Scaduto</Badge>)
    expect(screen.getByText('Scaduto')).toBeInTheDocument()
  })

  it('applica la tonalità richiesta', () => {
    render(<Badge tone="danger">Fermo</Badge>)
    expect(screen.getByText('Fermo')).toHaveClass('text-danger')
  })
})
