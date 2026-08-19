import { z } from 'zod'
import { idSchema, isoDateSchema } from './schemas'
import { allowsSubject } from './maintenanceTypes'
import { MAINTENANCE_TYPE_IDS } from './maintenance'
import type {
  Driver,
  MaintenanceRecord,
  MaintenanceRecurrence,
  MaintenanceSchedule,
  MaintenanceSubjectKind,
  MaintenanceTypeId,
} from './maintenance'

/**
 * Validazione delle tre entità nate da [D25](../../docs/work-plan/00-decisioni-tecniche.md).
 *
 * Stanno in un file proprio per la stessa ragione delle loro interfacce: `schemas.ts` era già a
 * 317 righe e H3 si ferma a 350. La direzione dell'import è quella e non l'opposta — qui si
 * riusano le primitive di là, mai il contrario — così il file grande resta indipendente da questo.
 */

const nonNegativeNumber = z.number().nonnegative()
const nonNegativeInteger = z.number().int().nonnegative()

export const maintenanceSubjectKindSchema = z.enum(['vehicle', 'driver', 'company'])

/**
 * Gli identificativi ammessi, **derivati dall'elenco** e non ricopiati.
 *
 * La tolleranza verso un tipo sconosciuto è stata valutata e scartata, perché non comprava niente:
 * un file che contenga un tipo che qui non c'è viene per forza da una versione successiva
 * dell'applicazione, e quel caso lo intercetta già il controllo di versione di `backupUpgrades.ts`
 * — **prima** che qualcuno guardi questo campo, e con un messaggio che dice che cosa fare.
 */
export const maintenanceTypeIdSchema = z.enum(MAINTENANCE_TYPE_IDS)

/**
 * La cadenza: mesi **oppure** chilometri, mai tutti e due.
 *
 * Una scadenza che tornasse «ogni 12 mesi e ogni 30.000 km» avrebbe due date di scadenza diverse e
 * nessuna regola per scegliere quale vale. Chi ne ha bisogno scrive due righe, che è anche il modo
 * in cui poi le vede separate nell'elenco.
 */
export const maintenanceRecurrenceSchema = z.union([
  z.object({ months: z.number().int().positive() }),
  z.object({ km: z.number().int().positive() }),
]) satisfies z.ZodType<MaintenanceRecurrence>

export const driverSchema = z.object({
  id: idSchema,
  companyId: idSchema,
  name: z.string().min(1),
  phone: z.string().optional(),
  email: z.string().optional(),
  licenceNumber: z.string().optional(),
  notes: z.string().optional(),
  archivedAt: isoDateSchema.nullable(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
}) satisfies z.ZodType<Driver>

/**
 * I chilometri appartengono al mezzo, e a nessun'altra specie.
 *
 * Il form non offre la scelta dove non ha senso, ma un form che non la offre non impedisce a un
 * file di contenerla: è il controllo qui che rende vera la regola, e quello lassù che la rende
 * comoda. Sono due serrature sulla stessa porta, e servono entrambe.
 */
function odometerOnlyOnVehicles(
  value: { subjectKind: MaintenanceSubjectKind; odometerKm?: number },
  ctx: z.RefinementCtx,
): void {
  if (value.odometerKm !== undefined && value.subjectKind !== 'vehicle') {
    ctx.addIssue({
      code: 'custom',
      message: 'I chilometri hanno senso solo su un mezzo',
      path: ['odometerKm'],
    })
  }
}

function typeMatchesSubject(
  value: { subjectKind: MaintenanceSubjectKind; typeId: MaintenanceTypeId },
  ctx: z.RefinementCtx,
): void {
  if (!allowsSubject(value.typeId, value.subjectKind)) {
    ctx.addIssue({
      code: 'custom',
      message: 'Questo tipo di voce non si può attribuire a questa specie di intestatario',
      path: ['typeId'],
    })
  }
}

export const maintenanceRecordSchema = z
  .object({
    id: idSchema,
    companyId: idSchema,
    subjectKind: maintenanceSubjectKindSchema,
    subjectId: idSchema,
    typeId: maintenanceTypeIdSchema,
    date: isoDateSchema,
    description: z.string().optional(),
    // Un importo può essere zero — un intervento in garanzia è una voce del registro con spesa
    // nulla, non una voce senza importo — ma non negativo: quello sarebbe un rimborso, che è
    // un'altra cosa e non appartiene a questo strumento.
    amount: nonNegativeNumber.optional(),
    supplier: z.string().optional(),
    odometerKm: nonNegativeNumber.optional(),
    scheduleId: idSchema.optional(),
    createdAt: isoDateSchema,
  })
  .superRefine((value, ctx) => {
    odometerOnlyOnVehicles(value, ctx)
    typeMatchesSubject(value, ctx)
  }) satisfies z.ZodType<MaintenanceRecord>

export const maintenanceScheduleSchema = z
  .object({
    id: idSchema,
    companyId: idSchema,
    subjectKind: maintenanceSubjectKindSchema,
    subjectId: idSchema,
    typeId: maintenanceTypeIdSchema,
    dueDate: isoDateSchema.optional(),
    dueOdometerKm: nonNegativeInteger.optional(),
    recurrence: maintenanceRecurrenceSchema.optional(),
    expectedAmount: nonNegativeNumber.optional(),
    notes: z.string().optional(),
    completedAt: isoDateSchema.optional(),
    createdAt: isoDateSchema,
    updatedAt: isoDateSchema,
  })
  .superRefine((value, ctx) => {
    typeMatchesSubject(value, ctx)

    // Una scadenza senza scadenza non è una scadenza: non comparirebbe in nessun elenco e non si
    // potrebbe mai chiudere. È l'unico vincolo che mette in relazione due campi, ed è il motivo
    // per cui i due sono opzionali uno per uno ma non insieme.
    if (value.dueDate === undefined && value.dueOdometerKm === undefined) {
      ctx.addIssue({
        code: 'custom',
        message: 'Serve una data di scadenza oppure i chilometri a cui scade',
        path: ['dueDate'],
      })
    }

    // Stessa regola dell'odometro sul movimento, applicata ai due campi che qui lo rappresentano:
    // una persona non ha un odometro, e l'azienda nemmeno.
    if (value.subjectKind !== 'vehicle') {
      if (value.dueOdometerKm !== undefined) {
        ctx.addIssue({
          code: 'custom',
          message: 'Una scadenza a chilometri vale solo su un mezzo',
          path: ['dueOdometerKm'],
        })
      }
      if (value.recurrence !== undefined && 'km' in value.recurrence) {
        ctx.addIssue({
          code: 'custom',
          message: 'Una cadenza in chilometri vale solo su un mezzo',
          path: ['recurrence'],
        })
      }
    }
  }) satisfies z.ZodType<MaintenanceSchedule>
