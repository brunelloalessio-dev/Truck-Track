import { z } from 'zod'
import { fuelTypeSchema, idSchema, isoDateSchema } from './schemas'
import {
  MAX_MAX_DAY_HOURS,
  MIN_MAX_DAY_HOURS,
  type CompanySettings,
  type FuelPrice,
} from './pricing'

/**
 * Validazione delle due entità nate da [D33](../../docs/work-plan/00-decisioni-tecniche.md).
 *
 * Stanno in un file proprio per la stessa ragione di `maintenanceSchemas.ts`: `schemas.ts` è a
 * ridosso delle 350 righe di H3. La direzione dell'import è quella e non l'opposta — qui si
 * riusano le primitive di là, mai il contrario — così il file grande resta indipendente da questo.
 */

const nonNegativeNumber = z.number().nonnegative()

/**
 * `validFrom` accetta anche l'istante completo, come tutte le date del progetto, ma chi scrive un
 * prezzo scrive un **giorno**: è `priceAt` a tagliare a dieci caratteri prima di confrontare, così
 * un prezzo salvato con l'ora e un viaggio salvato senza si confrontano comunque sul calendario.
 */
export const fuelPriceSchema = z.object({
  id: idSchema,
  companyId: idSchema,
  fuelType: fuelTypeSchema,
  price: nonNegativeNumber,
  validFrom: isoDateSchema,
  createdAt: isoDateSchema,
}) satisfies z.ZodType<FuelPrice>

/**
 * **La chiave primaria è `companyId`**, e lo schema non ne dichiara un secondo: la riga *è*
 * l'azienda vista dal lato dei costi. Vedi `CompanySettings` in `pricing.ts`.
 */
export const companySettingsSchema = z.object({
  companyId: idSchema,
  avoidTolls: z.boolean(),
  tollPerKm: nonNegativeNumber,
  defaultDriverCostPerHour: nonNegativeNumber,
  maxDayHours: z.number().min(MIN_MAX_DAY_HOURS).max(MAX_MAX_DAY_HOURS).optional(),
}) satisfies z.ZodType<CompanySettings>
