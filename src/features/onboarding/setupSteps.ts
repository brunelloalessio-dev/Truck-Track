import type { SetupProgress } from '@/app/data'

/**
 * I passi del percorso guidato, dichiarati una volta sola.
 *
 * I primi tre non si saltano perché sono **il minimo che rende l'applicazione utilizzabile**: senza
 * un titolare non esiste niente a cui appendere i dati, senza una sede il pianificatore non ha un
 * punto di partenza — `Trip.depotId` è obbligatorio — e senza un mezzo non c'è niente da mandare in
 * giro. Gli ultimi due si saltano: un titolare nasce già con prezzi predefiniti, e senza chiave le
 * distanze restano stimate.
 */
export type SetupStepId = 'owner' | 'depot' | 'vehicle' | 'prices' | 'apiKey' | 'done'

export interface SetupStepDef {
  id: SetupStepId
  /** Etichetta breve dell'avanzamento. La schermata finale non è un passo e non compare. */
  short: string
  skippable: boolean
}

export const SETUP_STEPS: SetupStepDef[] = [
  { id: 'owner', short: 'Chi sei', skippable: false },
  { id: 'depot', short: 'Partenza', skippable: false },
  { id: 'vehicle', short: 'Mezzo', skippable: false },
  { id: 'prices', short: 'Prezzi', skippable: true },
  { id: 'apiKey', short: 'Itinerari', skippable: true },
]

/** Quanti passi si contano nell'avanzamento: la schermata finale non è uno di loro. */
export const SETUP_STEP_COUNT = SETUP_STEPS.length

export function setupStep(id: SetupStepId): SetupStepDef | undefined {
  return SETUP_STEPS.find((step) => step.id === id)
}

/** La posizione, da 1, del passo nell'avanzamento. `0` per la schermata finale. */
export function setupStepNumber(id: SetupStepId): number {
  return SETUP_STEPS.findIndex((step) => step.id === id) + 1
}

/** Il passo dopo, oppure la schermata finale se questo era l'ultimo. */
export function nextSetupStep(id: SetupStepId): SetupStepId {
  const index = SETUP_STEPS.findIndex((step) => step.id === id)
  return SETUP_STEPS[index + 1]?.id ?? 'done'
}

/** Il passo prima, oppure `undefined` se si è già sul primo (o sulla schermata finale). */
export function previousSetupStep(id: SetupStepId): SetupStepId | undefined {
  const index = SETUP_STEPS.findIndex((step) => step.id === id)
  return index > 0 ? SETUP_STEPS[index - 1].id : undefined
}

/**
 * Da dove riprende chi torna.
 *
 * **Si guarda l'archivio e non un avanzamento scritto da qualche parte**, perché un avanzamento
 * scritto mentirebbe: un titolare cancellato a mano lascerebbe il percorso convinto di essere al
 * quarto passo. Le tre condizioni sono le stesse che il cruscotto mostra come «cosa manca», e sono
 * la stessa funzione — se divergessero, il riquadro rimanderebbe a un passo già fatto.
 *
 * Quando non manca più niente si riprende dai **prezzi**: sono il primo passo saltabile, cioè il
 * primo che si può ancora voler fare.
 */
export function firstOpenStep(progress: SetupProgress): SetupStepId {
  if (!progress.hasCompany) return 'owner'
  if (!progress.hasDepot) return 'depot'
  if (!progress.hasVehicle) return 'vehicle'
  return 'prices'
}
