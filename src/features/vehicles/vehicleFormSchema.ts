import { z } from 'zod'
import { FIELD_LIMITS, isoDateSchema, vehicleSchema } from '@/entities/schemas'

/**
 * Una data non compilata arriva dal campo come stringa vuota, non come valore assente.
 *
 * Si accetta qui e si converte in valore assente al salvataggio, invece di trasformarla nello
 * schema: una trasformazione renderebbe il tipo in ingresso `unknown`, e da lì in poi il form
 * perderebbe ogni controllo sui propri campi.
 */
const optionalDate = z
  .string()
  .optional()
  .refine((value) => !value || isoDateSchema.safeParse(value).success, {
    message: 'Data non valida',
  })

/**
 * Un campo numerico svuotato produce `NaN`, non zero. È il comportamento corretto — zero è un
 * valore, "vuoto" no — ma il messaggio predefinito parlerebbe di `NaN` all'utente.
 */
const requiredNumber = (message: string) =>
  z.number({ error: message }).refine((value) => !Number.isNaN(value), { message })

/**
 * Schema del form mezzo: parte da quello di dominio e ne riscrive i messaggi.
 *
 * I vincoli sono gli stessi del dominio — è lo stesso schema, non una seconda copia che può
 * divergere — ma qui i messaggi si rivolgono a chi sta compilando, e dicono cosa fare invece di
 * descrivere il tipo che non torna.
 */
export const vehicleDraftSchema = vehicleSchema
  .omit({ id: true, companyId: true, createdAt: true, updatedAt: true })
  .extend({
    name: z.string().min(1, 'Il nome è obbligatorio'),
    plate: z.string().min(1, 'La targa è obbligatoria'),

    lengthM: requiredNumber('Indica la lunghezza').positive(
      'La lunghezza deve essere maggiore di zero',
    ),
    widthM: requiredNumber('Indica la larghezza').positive(
      'La larghezza deve essere maggiore di zero',
    ),
    heightM: requiredNumber("Indica l'altezza").positive(
      "L'altezza serve per il calcolo del percorso",
    ),
    grossWeightT: requiredNumber('Indica la massa complessiva').positive(
      'La massa deve essere maggiore di zero',
    ),
    axles: requiredNumber('Indica il numero di assi')
      .int('Gli assi sono un numero intero')
      .min(FIELD_LIMITS.minAxles, `Almeno ${FIELD_LIMITS.minAxles} assi`)
      .max(FIELD_LIMITS.maxAxles, `Al massimo ${FIELD_LIMITS.maxAxles} assi`),

    capacityKg: requiredNumber('Indica la portata').nonnegative(
      'La portata non può essere negativa',
    ),
    capacityM3: requiredNumber('Indica il volume').nonnegative('Il volume non può essere negativo'),

    /*
     * I bancali sono l'unico campo di capacità che può restare vuoto, ed è la forma che
     * [D24](../../../docs/work-plan/00-decisioni-tecniche.md) pretende: il vincolo che li
     * confronta con quelli della tappa si applica **solo quando entrambi i lati hanno il dato**.
     * `null` è «non dichiarato», e resta distinto da zero — che invece vuol dire che su questo
     * mezzo i bancali non ci stanno.
     */
    capacityPallets: z
      .number()
      .int('I bancali si contano a pezzi interi')
      .nonnegative('I posti non possono essere negativi')
      .nullable(),

    consumptionKmPerL: requiredNumber('Indica il consumo').positive(
      'Il consumo deve essere maggiore di zero',
    ),
    tankLiters: requiredNumber('Indica la capacità del serbatoio').positive(
      'Il serbatoio deve essere maggiore di zero',
    ),

    costPerKmExtra: requiredNumber('Indica il costo extra').nonnegative(
      'Il costo non può essere negativo',
    ),
    fixedCostPerTrip: requiredNumber('Indica il costo fisso').nonnegative(
      'Il costo non può essere negativo',
    ),
    driverCostPerHour: requiredNumber("Indica il costo dell'autista").nonnegative(
      'Il costo non può essere negativo',
    ),
    odometerKm: requiredNumber('Indica i chilometri').nonnegative(
      'I chilometri non possono essere negativi',
    ),

    year: z
      .number()
      .int()
      .min(FIELD_LIMITS.minVehicleYear, `Non prima del ${FIELD_LIMITS.minVehicleYear}`)
      .max(FIELD_LIMITS.maxVehicleYear, `Non dopo il ${FIELD_LIMITS.maxVehicleYear}`)
      .nullable(),

    revisionDue: optionalDate,
    insuranceDue: optionalDate,
  })

export type VehicleDraft = z.infer<typeof vehicleDraftSchema>
