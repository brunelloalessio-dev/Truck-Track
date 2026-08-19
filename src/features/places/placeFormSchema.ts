import { z } from 'zod'
import { placeSchema } from '@/entities/schemas'
import { requiredNumber } from '@/lib/requiredNumber'
import { PLACE_CATEGORIES } from './placeCategories'

/**
 * Schema del form luogo: parte da quello di dominio, come `vehicleDraftSchema` e
 * `depotDraftSchema` — stessa validazione, non una seconda copia che può divergere.
 *
 * `companyId` esce perché lo assegna `PlaceFormDialog`, non chi compila; `createdAt` e
 * `archivedAt` perché non sono cose che si scrivono in un form — l'archiviazione resta il gesto
 * dell'elenco, con la propria conferma.
 */
export const placeDraftSchema = placeSchema
  .omit({ id: true, companyId: true, createdAt: true, archivedAt: true })
  .extend({
    label: z.string().min(1, 'Il nome è obbligatorio'),
    // Non si scrive a mano: arriva dal `LocationPicker`, come in `depotDraftSchema`. Vuoto vuol
    // dire che nessun punto è stato ancora scelto, ed è il messaggio che lo dice.
    address: z
      .string()
      .min(1, 'Scegli una posizione: cercala, clicca sulla mappa o trascina il segnaposto'),
    // Il form propone solo le quattro categorie fisse — vedi `placeCategories.ts` — mentre lo
    // schema di dominio resta una stringa libera per non respingere un file di backup più vecchio.
    category: z.enum(PLACE_CATEGORIES),
    defaultServiceMinutes: requiredNumber('Indica il tempo di servizio').nonnegative(
      'Il tempo di servizio non può essere negativo',
    ),
  })

export type PlaceDraft = z.infer<typeof placeDraftSchema>
