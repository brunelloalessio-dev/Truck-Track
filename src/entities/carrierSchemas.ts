import { z } from 'zod'
import { idSchema, isoDateSchema } from './schemas'
import { isoDay } from '@/lib/day'
import { ITALIAN_REGIONS } from './carrierRegions'
import type { Carrier, CarrierRateCard, CarrierZone } from './carrier'

/**
 * Validazione del vettore e del suo listino — Step 19. File proprio per la stessa ragione di
 * `pricingSchemas.ts`: `schemas.ts` è a ridosso delle 350 righe di H3, e da qui si riusano le sue
 * primitive senza che lui conosca questo file.
 */

const money = z.number().nonnegative()
/** Una tariffa che può mancare: `null` è «mancante», non zero — vedi `CarrierZone`. */
const optionalMoney = money.nullable()
/** Una frazione: 0,22 è il 22 %. Oltre 1 è quasi certamente una percentuale scritta per intero. */
const fraction = z.number().min(0).max(1)

const KNOWN_REGIONS = new Set(ITALIAN_REGIONS)

export const carrierSchema = z.object({
  id: idSchema,
  companyId: idSchema,
  name: z.string().min(1),
  notes: z.string().optional(),
  archivedAt: isoDateSchema.nullable(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
}) satisfies z.ZodType<Carrier>

/**
 * **Le regioni devono essere canoniche**, e non per pignoleria: un refuso — «Tosacna» — darebbe a
 * quella zona lo stato «zona mancante» per sempre, senza che nessuno capisca perché. Respinto qui,
 * il refuso si vede il giorno in cui si scrive.
 */
export const carrierZoneSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  regions: z.array(
    z.string().refine((name) => KNOWN_REGIONS.has(name), {
      message: 'Regione sconosciuta: si usa il nome canonico',
    }),
  ),
  flatRate: optionalMoney,
  secondBandPerKg: optionalMoney,
  overPerKg: optionalMoney,
}) satisfies z.ZodType<CarrierZone>

export const carrierRateCardSchema = z
  .object({
    id: idSchema,
    carrierId: idSchema,
    validFrom: isoDateSchema,
    validUntil: isoDateSchema.optional(),
    createdAt: isoDateSchema,
    flatRateMaxKg: z.number().positive(),
    secondBandMaxKg: z.number().positive(),
    fuelSurchargeRate: fraction.nullable(),
    ddtFee: optionalMoney,
    insurancePerKg: optionalMoney,
    cashOnDeliveryFee: optionalMoney,
    vatRate: fraction,
    zones: z.array(carrierZoneSchema),
  })
  .superRefine((card, ctx) => {
    // Le fasce si susseguono: una seconda fascia che finisce prima del forfait non ha pesi.
    if (card.secondBandMaxKg <= card.flatRateMaxKg) {
      ctx.addIssue({
        code: 'custom',
        path: ['secondBandMaxKg'],
        message: 'La seconda fascia deve finire dopo il forfait',
      })
    }
    // Il confronto è sul giorno, come per `validFrom` di `FuelPrice`.
    if (card.validUntil !== undefined && isoDay(card.validUntil) < isoDay(card.validFrom)) {
      ctx.addIssue({
        code: 'custom',
        path: ['validUntil'],
        message: 'La validità finisce prima di cominciare',
      })
    }
    // Una regione in due zone avrebbe due prezzi, e quello mostrato dipenderebbe dall'ordine.
    const seenRegions = new Set<string>()
    const seenIds = new Set<string>()
    card.zones.forEach((zone, index) => {
      if (seenIds.has(zone.id)) {
        ctx.addIssue({ code: 'custom', path: ['zones', index, 'id'], message: 'Zona ripetuta' })
      }
      seenIds.add(zone.id)
      for (const region of zone.regions) {
        if (seenRegions.has(region)) {
          ctx.addIssue({
            code: 'custom',
            path: ['zones', index, 'regions'],
            message: `${region} sta già in un'altra zona`,
          })
        }
        seenRegions.add(region)
      }
    })
  }) satisfies z.ZodType<CarrierRateCard>
