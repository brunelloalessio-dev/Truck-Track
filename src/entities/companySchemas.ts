import { z } from 'zod'
import { idSchema, isoDateSchema } from './schemas'
import type { Company, CompanyKind, Settings } from './company'

/**
 * Validazione del titolare dei mezzi e della riga di impostazioni.
 *
 * Stanno in un file proprio per la stessa ragione di `pricingSchemas.ts` e
 * `maintenanceSchemas.ts`: `schemas.ts` è a ridosso delle 350 righe di H3, e il contrassegno di
 * specie del blocco 9 non ci sarebbe entrato con la documentazione che questo progetto pretende.
 * La direzione dell'import è quella e non l'opposta — qui si riusano le primitive di là, mai il
 * contrario — così il file grande resta indipendente da questo.
 */

const requiredText = z.string().min(1)

/**
 * Le due specie di titolare — [D23](../../docs/work-plan/00-decisioni-tecniche.md).
 *
 * L'enum è **chiuso e obbligatorio**: un file di backup che non porti la specie viene innalzato dal
 * passo `4→5` della catena **prima** di arrivare qui, e ci arriva con `kind: 'business'` già
 * scritto. È il motivo per cui l'innalzamento precede la validazione, e non il contrario.
 */
export const companyKindSchema = z.enum(['business', 'personal']) satisfies z.ZodType<CompanyKind>

export const companySchema = z.object({
  id: idSchema,
  name: requiredText,
  kind: companyKindSchema,
  vat: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  logo: z.string().optional(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
}) satisfies z.ZodType<Company>

export const settingsSchema = z.object({
  id: z.literal('global'),
  currency: z.literal('EUR'),
  // Nessuna `orsApiKey`: la chiave è uscita da `Settings` col blocco 2 bis. I backup più vecchi
  // continuano a passare — `z.object` scarta le chiavi che non conosce — e la chiave che vi è
  // scritta viene semplicemente **lasciata cadere** invece di rientrare nell'archivio.
  //
  // Nemmeno `fuelPrices`, `avoidTolls`, `tollPerKm` e `defaultDriverCostPerHour`: sono uscite col
  // blocco 5 nelle tabelle `fuelPrices` e `companySettings`, perché descrivono **un'azienda** e
  // questa riga è una sola per tutte — [D33](../../docs/work-plan/00-decisioni-tecniche.md). Un
  // file più vecchio le porta ancora, e il passo `v3→v4` della catena le trasferisce **prima** che
  // questo schema le lasci cadere: è il motivo per cui l'innalzamento precede la validazione.
  theme: z.enum(['dark', 'light']),
  activeCompanyId: idSchema.optional(),
}) satisfies z.ZodType<Settings>
