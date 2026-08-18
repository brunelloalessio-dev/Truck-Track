import { createContext, useContext } from 'react'

export interface FieldContextValue {
  /** Identificativo da mettere sul controllo, così l'etichetta lo raggiunge con `htmlFor`. */
  controlId: string
  /** Identificativo del suggerimento o del messaggio d'errore, quale dei due è in scena. */
  describedBy: string | undefined
  invalid: boolean
}

export const FieldContext = createContext<FieldContextValue | null>(null)

/**
 * I controlli leggono qui il proprio identificativo e il proprio stato di errore.
 *
 * Restituisce `null` fuori da un `Field`, e va bene così: un `Input` isolato resta un input
 * valido, semplicemente senza etichetta collegata.
 */
export function useFieldControl(): FieldContextValue | null {
  return useContext(FieldContext)
}
