import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ConsumptionUncheckedNote } from './ConsumptionUncheckedNote'
import { sampleVehicle } from '@/entities/schemas.fixtures'

const named = (name: string) => ({ ...sampleVehicle(), name })

describe('ConsumptionUncheckedNote', () => {
  it('non disegna niente quando ogni mezzo ha il consumo reale', () => {
    const { container } = render(<ConsumptionUncheckedNote vehicles={[]} />)
    expect(container.firstChild).toBeNull()
  })

  it('nomina i mezzi e dice perché il silenzio non è un esito', () => {
    render(<ConsumptionUncheckedNote vehicles={[named('Furgone A'), named('Camion B')]} />)
    expect(screen.getByText(/non verificabile per Furgone A, Camion B/)).toBeTruthy()
    expect(screen.getByText(/manca il consumo reale/)).toBeTruthy()
  })

  it('abbrevia dopo tre nomi', () => {
    const many = ['Uno', 'Due', 'Tre', 'Quattro', 'Cinque'].map(named)
    render(<ConsumptionUncheckedNote vehicles={many} />)
    expect(screen.getByText(/Uno, Due, Tre e altri 2/)).toBeTruthy()
  })
})
