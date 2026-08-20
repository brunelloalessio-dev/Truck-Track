import { z } from 'zod'
import { FIELD_LIMITS, vehicleSchema } from '@/entities/schemas'
import { requiredNumber } from '@/lib/requiredNumber'

/**
 * Schema del form mezzo: parte da quello di dominio e ne riscrive i messaggi.
 *
 * I vincoli sono gli stessi del dominio — è lo stesso schema, non una seconda copia che può
 * divergere — ma qui i messaggi si rivolgono a chi sta compilando, e dicono cosa fare invece di
 * descrivere il tipo che non torna.
 */
export const vehicleDraftSchema = vehicleSchema
  // `archivedAt` esce come i quattro campi tecnici: non è una cosa che si compila in un form —
  // l'archiviazione è un gesto proprio, con la sua conferma, in fondo alla scheda del mezzo.
  .omit({ id: true, companyId: true, createdAt: true, updatedAt: true, archivedAt: true })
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

    /*
     * I due campi elettrici seguono la forma dei bancali: `null` è «non dichiarato» e resta
     * distinto da zero. Sono **obbligatori nel form** su un elettrico e su un plug-in — lo impone
     * il `superRefine` più sotto — e **facoltativi nello schema di dominio**, che valida anche ciò
     * che arriva da un file di backup: là respingerli farebbe rifiutare l'archivio intero di chi
     * ha una riga incompleta, qui l'errore ha davanti la persona che può correggerlo.
     */
    consumptionKwhPer100Km: z
      .number()
      .positive('Il consumo elettrico deve essere maggiore di zero')
      .nullable(),
    electricRangeKm: z
      .number()
      .positive("L'autonomia elettrica deve essere maggiore di zero")
      .nullable(),
    tankLiters: requiredNumber('Indica la capacità del serbatoio').positive(
      'Il serbatoio deve essere maggiore di zero',
    ),

    /*
     * **I tre campi del blocco 9 sono `.nullable()` e non `.optional()`**, e la differenza non è
     * di stile: `undefined` non è un valore che un controllo possa rendere, quindi un campo
     * facoltativo che il form deve poter mostrare **vuoto** ha bisogno di `null`. È la stessa forma
     * dei bancali, e serve allo stesso scopo — tenere «non dichiarato» distinto da zero. Qui lo
     * zero sarebbe per giunta un'affermazione falsa: «questa auto fa zero km con un litro».
     *
     * Restano facoltativi anche a garage: «non l'ho ancora misurato» è il caso normale, non un dato
     * mancante da rimproverare.
     */
    batteryCapacityKwh: z
      .number()
      .positive('La capacità della batteria deve essere maggiore di zero')
      .nullable(),
    actualConsumptionKmPerL: z
      .number()
      .positive('Il consumo reale deve essere maggiore di zero')
      .nullable(),
    actualConsumptionKwhPer100Km: z
      .number()
      .positive('Il consumo reale deve essere maggiore di zero')
      .nullable(),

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

    /*
     * Il riferimento all'autista arriva dal `<select>` come **stringa vuota** quando nessuno è
     * scelto, non come valore assente: è il modo in cui un `<option value="">` si esprime. Si
     * accetta qui e si converte in valore assente al salvataggio, esattamente come si faceva con
     * le date — trasformarlo nello schema renderebbe il tipo in ingresso `unknown`, e da lì in poi
     * il form perderebbe ogni controllo sui propri campi.
     */
    driverId: z.string().optional(),
    /** Stessa forma di `driverId`: stringa vuota dal `<select>` quando nessuna sede è scelta. */
    depotId: z.string().optional(),
    chassisNumber: z.string().optional(),
    /*
     * Il peso a vuoto segue i bancali: `null` è «non dichiarato», distinto da zero — un mezzo che
     * pesa davvero zero a vuoto non esiste, quindi zero qui sarebbe sempre un dato inventato e non
     * un valore letto sul libretto.
     */
    emptyWeightKg: z.number().nonnegative('Il peso non può essere negativo').nullable(),
  })
  /*
   * **Quello che una motorizzazione pretende, lo pretende qui.**
   *
   * `computeCost` sa già che cosa fare con un dato che manca — un elettrico senza consumo consuma
   * zero, un plug-in senza autonomia si comporta da termico — ma quei ripieghi esistono per il
   * file di backup di qualcun altro, non per un mezzo che qualcuno sta scrivendo adesso. Un
   * elettrico salvato senza consumo produrrebbe **costo carburante zero su ogni suo viaggio**, e
   * un costo che manca non si nota come si nota un errore in un form.
   */
  .superRefine((draft, ctx) => {
    const needsElectric = draft.powertrain === 'electric' || draft.powertrain === 'plugin_hybrid'
    if (needsElectric && draft.consumptionKwhPer100Km === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['consumptionKwhPer100Km'],
        message: 'Indica il consumo elettrico',
      })
    }
    if (draft.powertrain === 'plugin_hybrid' && draft.electricRangeKm === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['electricRangeKm'],
        message: "Indica l'autonomia elettrica: è il punto in cui si accende il termico",
      })
    }
  })

export type VehicleDraft = z.infer<typeof vehicleDraftSchema>
