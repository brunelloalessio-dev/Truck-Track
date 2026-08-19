import { z } from 'zod'

/**
 * Un campo numerico svuotato produce `NaN`, non zero. È il comportamento corretto — zero è un
 * valore, "vuoto" no — ma il messaggio predefinito parlerebbe di `NaN` all'utente.
 */
export const requiredNumber = (message: string) =>
  z.number({ error: message }).refine((value) => !Number.isNaN(value), { message })
