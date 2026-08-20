import { describe, expect, it } from 'vitest'
import {
  firstOpenStep,
  nextSetupStep,
  previousSetupStep,
  SETUP_STEPS,
  setupStepNumber,
} from './setupSteps'
import type { SetupProgress } from '@/app/data'

function progress(partial: Partial<SetupProgress> = {}): SetupProgress {
  return {
    companyId: 'co_1',
    hasCompany: true,
    hasDepot: true,
    hasVehicle: true,
    ...partial,
  }
}

describe('firstOpenStep', () => {
  it('manda al primo passo un archivio senza titolari', () => {
    expect(firstOpenStep({ hasCompany: false, hasDepot: false, hasVehicle: false })).toBe('owner')
  })

  it('riprende dalla sede chi ha abbandonato dopo il primo passo', () => {
    // È il caso scritto nella definizione di completato dello Step 18: chi esce al secondo passo
    // ritrova la propria azienda già creata e riprende da lì, senza crearne una seconda.
    expect(firstOpenStep(progress({ hasDepot: false, hasVehicle: false }))).toBe('depot')
  })

  it('riprende dal mezzo chi ha già titolare e sede', () => {
    expect(firstOpenStep(progress({ hasVehicle: false }))).toBe('vehicle')
  })

  it('con tutto a posto riprende dal primo passo saltabile', () => {
    expect(firstOpenStep(progress())).toBe('prices')
  })
})

describe('la sequenza dei passi', () => {
  it('i primi tre non si saltano, gli ultimi due sì', () => {
    expect(SETUP_STEPS.filter((step) => !step.skippable).map((step) => step.id)).toEqual([
      'owner',
      'depot',
      'vehicle',
    ])
    expect(SETUP_STEPS.filter((step) => step.skippable).map((step) => step.id)).toEqual([
      'prices',
      'apiKey',
    ])
  })

  it('dopo l’ultimo passo viene la schermata finale, che non è un passo', () => {
    expect(nextSetupStep('apiKey')).toBe('done')
    expect(setupStepNumber('done')).toBe(0)
  })

  it('dal primo passo non si torna indietro', () => {
    expect(previousSetupStep('owner')).toBeUndefined()
    expect(previousSetupStep('depot')).toBe('owner')
  })

  it('numera i passi da uno', () => {
    expect(setupStepNumber('owner')).toBe(1)
    expect(setupStepNumber('apiKey')).toBe(SETUP_STEPS.length)
  })
})
