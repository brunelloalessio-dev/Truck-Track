import { z } from 'zod'
import { stopPrioritySchema, stopSchema, vehicleTypeIdSchema } from '@/entities/schemas'
import { clock, parseClock } from '@/lib/format'
import type { Stop } from '@/entities/types'

/**
 * Il form del dettaglio tappa: schema, e le due conversioni fra la riga in archivio e i campi a
 * schermo.
 *
 * Sta in un modulo suo, e puro, perché è la parte che si può sbagliare in silenzio — un campo
 * svuotato che torna zero, una priorità normale scritta in archivio, una finestra a metà — e
 * perché così si collauda senza montare niente.
 *
 * **Tre differenze fra la bozza e il modello, tutte volute:**
 * - la finestra oraria è **due stringhe "HH:MM"**, perché è ciò che parla `<input type="time">`;
 * - i bancali sono `number | null`, perché un campo numerico svuotato non è uno zero;
 * - la priorità nella bozza c'è **sempre**, mentre in archivio `'normal'` corrisponde all'assenza
 *   del campo. Il dialogo deve pur mostrare qualcosa quando nessuno l'ha ancora scelta.
 */

/**
 * Un campo numerico svuotato produce `NaN`, non zero. È il comportamento corretto — zero è un
 * valore, «vuoto» no — ma il messaggio predefinito parlerebbe di `NaN` all'utente.
 */
const requiredNumber = (message: string) =>
  z.number({ error: message }).refine((value) => !Number.isNaN(value), { message })

/**
 * Un orario, o il vuoto. La stringa vuota è l'assenza, e passa: che i due estremi siano
 * coerenti fra loro lo verifica il controllo sull'intero oggetto, perché è una relazione fra
 * due campi e non una proprietà di uno solo.
 */
const clockText = z
  .string()
  .refine((value) => value === '' || parseClock(value) !== null, { message: 'Orario non valido' })

export const stopDraftSchema = stopSchema
  .pick({ demandKg: true, demandM3: true, serviceMinutes: true })
  .extend({
    demandKg: requiredNumber('Indica il peso').nonnegative('Il peso non può essere negativo'),
    demandM3: requiredNumber('Indica il volume').nonnegative('Il volume non può essere negativo'),
    // I bancali sono l'unico campo di carico che può restare vuoto: non tutte le tappe si
    // contano così, ed è la forma che [D24] pretende. `null` è «non dichiarato», non «zero
    // bancali» — che invece è un'informazione, e vuol dire che su questa tappa non ce ne sono.
    demandPallets: z
      .number()
      .int('I bancali si contano a pezzi interi')
      .nonnegative('I bancali non possono essere negativi')
      .nullable(),
    serviceMinutes: requiredNumber('Indica il tempo di sosta').nonnegative(
      'Il tempo di sosta non può essere negativo',
    ),
    windowFrom: clockText,
    windowTo: clockText,
    priority: stopPrioritySchema,
    // La stringa vuota è «nessun vincolo di tipologia», e resta distinta da una tipologia scelta.
    requiredTypeId: z.union([vehicleTypeIdSchema, z.literal('')]),
    notes: z.string(),
  })
  .superRefine((draft, ctx) => {
    const from = parseClock(draft.windowFrom)
    const to = parseClock(draft.windowTo)

    // Una finestra a metà non è una finestra: chi ha scritto solo l'inizio si aspetta un vincolo
    // che nessuno applicherebbe, ed è peggio del non averlo scritto affatto.
    if (from !== null && to === null && draft.windowTo === '') {
      ctx.addIssue({
        code: 'custom',
        path: ['windowTo'],
        message: 'Indica anche la fine della finestra',
      })
    }
    if (to !== null && from === null && draft.windowFrom === '') {
      ctx.addIssue({
        code: 'custom',
        path: ['windowFrom'],
        message: "Indica anche l'inizio della finestra",
      })
    }
    if (from !== null && to !== null && from > to) {
      ctx.addIssue({
        code: 'custom',
        path: ['windowTo'],
        message: 'La fine viene prima dell’inizio',
      })
    }
  })

export type StopDraft = z.infer<typeof stopDraftSchema>

/** La riga in archivio come si presenta nei campi. */
export function toStopDraft(stop: Stop): StopDraft {
  return {
    demandKg: stop.demandKg,
    demandM3: stop.demandM3,
    demandPallets: stop.demandPallets ?? null,
    serviceMinutes: stop.serviceMinutes,
    windowFrom: stop.timeWindow ? clock(stop.timeWindow.fromMinutes) : '',
    windowTo: stop.timeWindow ? clock(stop.timeWindow.toMinutes) : '',
    priority: stop.priority ?? 'normal',
    requiredTypeId: stop.requiredTypeId ?? '',
    notes: stop.notes ?? '',
  }
}

/**
 * I campi come vanno scritti, e **ciò che va cancellato è `undefined` esplicito**.
 *
 * Non è un dettaglio: `Table.update` di Dexie scorre le chiavi dell'oggetto ricevuto e tratta il
 * valore `undefined` come una cancellazione della proprietà. Omettere la chiave, invece, lascia in
 * archivio il valore precedente — quindi una finestra oraria tolta dal dialogo resterebbe lì, e
 * nessuno se ne accorgerebbe finché non conta.
 *
 * `priority: 'normal'` si scrive come assenza per la ragione dichiarata sul tipo: «normale» ha
 * una rappresentazione sola.
 */
export function stopPatchFromDraft(draft: StopDraft): Partial<Stop> {
  const from = parseClock(draft.windowFrom)
  const to = parseClock(draft.windowTo)

  return {
    demandKg: draft.demandKg,
    demandM3: draft.demandM3,
    demandPallets: draft.demandPallets ?? undefined,
    serviceMinutes: draft.serviceMinutes,
    timeWindow: from !== null && to !== null ? { fromMinutes: from, toMinutes: to } : undefined,
    priority: draft.priority === 'normal' ? undefined : draft.priority,
    requiredTypeId: draft.requiredTypeId || undefined,
    notes: draft.notes.trim() || undefined,
  }
}
