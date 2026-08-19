import { z } from 'zod'
import type {
  Company,
  Depot,
  Place,
  RouteLeg,
  Settings,
  Stop,
  TimeWindow,
  Trip,
  Vehicle,
  VehicleRoute,
} from './types'

/**
 * Schemi di validazione delle entità di dominio. Servono a controllare i dati che entrano
 * dall'esterno — file di backup, import, payload di terze parti — prima che tocchino il
 * database: dentro l'applicazione la garanzia la dà già TypeScript.
 *
 * I tipi restano dichiarati una volta sola in `types.ts`: qui non se ne creano copie, e la
 * clausola `satisfies` su ogni schema fa fallire la compilazione se i due divergono.
 */

// ---------------------------------------------------------------- Primitive

/** Un identificativo vuoto non è utilizzabile come chiave: vale come assente. */
export const idSchema = z.string().min(1)

const ISO_DATE_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2}))?$/

/**
 * `Date` normalizza in silenzio i giorni inesistenti — il 30 febbraio diventa il 2 marzo —
 * quindi il solo `Date.parse` promuoverebbe a valida una data che nessun calendario contiene.
 * Il confronto sui componenti è l'unico modo per intercettarla.
 */
function isIsoDate(value: string): boolean {
  const match = ISO_DATE_PATTERN.exec(value)
  if (match === null) return false

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const utc = new Date(Date.UTC(year, month - 1, day))
  const isRealDay =
    utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day

  // La parte oraria la valida il parser: un `T25:00:00Z` produce NaN.
  return isRealDay && !Number.isNaN(Date.parse(value))
}

/** Accetta sia il giorno solo (`2026-08-18`) sia l'istante completo: il progetto usa entrambi. */
export const isoDateSchema = z
  .string()
  .refine(isIsoDate, { message: 'Data non valida: attesa una data ISO 8601' })

const requiredText = z.string().min(1)

/**
 * Grandezze fisiche ed economiche. Le unità sono quelle già dichiarate in `types.ts`; qui si
 * verifica solo il segno, perché una massa, una distanza o un costo negativi non hanno
 * significato e propagherebbero un totale sbagliato in tutti i report.
 */
const nonNegativeNumber = z.number().nonnegative()
const positiveNumber = z.number().positive()
const nonNegativeInteger = z.number().int().nonnegative()

export const lngSchema = z.number().min(-180).max(180)
export const latSchema = z.number().min(-90).max(90)

/** Minuti in un giorno: il limite superiore di una finestra oraria, e non un numero magico. */
export const MINUTES_PER_DAY = 1440

/**
 * Un orario del giorno espresso in minuti dalla mezzanotte. Il 1440 è ammesso e vale la
 * mezzanotte successiva: senza, una finestra «tutto il giorno» non si potrebbe chiudere.
 */
const minutesOfDaySchema = z.number().int().min(0).max(MINUTES_PER_DAY)

/**
 * Un conteggio di pezzi: intero e non negativo. Mezzo bancale non è un carico che si possa
 * caricare, e un conteggio frazionario qui vorrebbe dire soltanto che qualcuno ha diviso un
 * volume per una costante, che è precisamente ciò che [D24] esclude.
 */
const palletCountSchema = z.number().int().nonnegative()

/**
 * Quando l'entità è uscita di scena, oppure `null` se ne fa ancora parte —
 * [D26](../../docs/work-plan/00-decisioni-tecniche.md).
 *
 * **`nullable()` e non `optional()`**, ed è la differenza che conta: `null` è un valore che la
 * riga porta scritto, l'assenza no. Con `optional()` una riga senza il campo e una con `null`
 * direbbero la stessa cosa in due modi, e il primo lettore che ne tratta uno solo non se ne
 * accorge — è lo stesso ragionamento che su `Stop.priority` ha portato alla scelta opposta, dove
 * però l'assenza *era* il significato.
 *
 * Il prezzo è dichiarato: da qui in poi ogni file di backup più vecchio ha bisogno che il passo di
 * innalzamento gli materializzi il campo, o fallisce la validazione.
 */
const archivedAtSchema = isoDateSchema.nullable()

/** Vincoli di campo condivisi: form e validazione leggono da qui, mai numeri scritti a mano. */
export const FIELD_LIMITS = {
  minVehicleYear: 1900,
  maxVehicleYear: 2100,
  minAxles: 2,
  maxAxles: 12,
} as const

// -------------------------------------------------------------------- Enum

export const vehicleTypeIdSchema = z.enum([
  'car',
  'pickup',
  'van',
  'small_truck',
  'truck',
  'semi',
  'refrigerated',
  'tanker',
])

export const fuelTypeSchema = z.enum(['diesel', 'petrol', 'lpg', 'cng', 'electric'])

/** Vedi `Powertrain` in `types.ts`: «ibrido» è una motorizzazione, non un carburante. */
export const powertrainSchema = z.enum(['combustion', 'hybrid', 'plugin_hybrid', 'electric'])

export const vehicleStatusSchema = z.enum(['active', 'maintenance', 'inactive'])

export const tripStatusSchema = z.enum(['draft', 'planned', 'running', 'done', 'cancelled'])

export const routeProviderSchema = z.enum(['ors', 'estimate'])

export const stopPrioritySchema = z.enum(['low', 'normal', 'high'])

/** Vedi `RouteFallbackReason` in `types.ts`. */
export const routeFallbackReasonSchema = z.enum([
  'no_api_key',
  'service_unreachable',
  'quota_exceeded',
  'no_route_for_vehicle',
])

// ----------------------------------------------------------------- Entità

export const companySchema = z.object({
  id: idSchema,
  name: requiredText,
  vat: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  logo: z.string().optional(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
}) satisfies z.ZodType<Company>

export const depotSchema = z.object({
  id: idSchema,
  companyId: idSchema,
  name: requiredText,
  address: requiredText,
  lng: lngSchema,
  lat: latSchema,
  isDefault: z.boolean(),
  archivedAt: archivedAtSchema,
}) satisfies z.ZodType<Depot>

export const vehicleSchema = z.object({
  id: idSchema,
  companyId: idSchema,
  name: requiredText,
  plate: requiredText,
  typeId: vehicleTypeIdSchema,
  // Marca e modello possono restare vuoti — su un mezzo di servizio spesso non si compilano —
  // mentre nome e targa no: quelli identificano il mezzo negli elenchi e nei documenti.
  brand: z.string(),
  model: z.string(),
  year: z
    .number()
    .int()
    .min(FIELD_LIMITS.minVehicleYear)
    .max(FIELD_LIMITS.maxVehicleYear)
    .nullable(),
  status: vehicleStatusSchema,
  driverId: idSchema.optional(),
  depotId: idSchema.optional(),

  lengthM: positiveNumber,
  widthM: positiveNumber,
  heightM: positiveNumber,
  grossWeightT: positiveNumber,
  emptyWeightKg: nonNegativeNumber.optional(),
  axles: z.number().int().min(FIELD_LIMITS.minAxles).max(FIELD_LIMITS.maxAxles),
  hazmat: z.boolean(),
  chassisNumber: z.string().optional(),

  capacityKg: nonNegativeNumber,
  capacityM3: nonNegativeNumber,
  capacityPallets: palletCountSchema.optional(),

  powertrain: powertrainSchema,
  fuelType: fuelTypeSchema,
  // Un consumo pari a zero manderebbe a infinito i litri stimati nel calcolo dei costi.
  consumptionKmPerL: positiveNumber,
  /*
   * I due campi elettrici sono **opzionali qui e obbligatori nel form**, e la differenza è
   * deliberata. Questo schema valida anche ciò che arriva da un file di backup: pretenderli su un
   * `plugin_hybrid` significherebbe respingere l'intero archivio di chi ha una riga incompleta,
   * mentre `computeCost` sa già che cosa fare con un dato che manca — e lo dichiara. Il posto in
   * cui un plug-in senza autonomia va impedito è il momento in cui qualcuno lo scrive, cioè
   * `vehicleFormSchema.ts`, dove l'errore ha davanti la persona che può correggerlo.
   */
  consumptionKwhPer100Km: positiveNumber.optional(),
  electricRangeKm: nonNegativeNumber.optional(),
  // Il serbatoio invece ammette lo zero: un mezzo elettrico non ne ha uno.
  tankLiters: nonNegativeNumber,

  costPerKmExtra: nonNegativeNumber,
  fixedCostPerTrip: nonNegativeNumber,
  driverCostPerHour: nonNegativeNumber,

  odometerKm: nonNegativeNumber,
  notes: z.string().optional(),
  // Le due date di scadenza non stanno più qui: sono diventate due `MaintenanceSchedule` —
  // [D23](../../docs/work-plan/00-decisioni-tecniche.md). Due date sganciate dal registro
  // tornavano a divergerne al primo intervento: si faceva la revisione, nasceva il movimento, e
  // il campo sul mezzo restava indietro a mentire.
  archivedAt: archivedAtSchema,

  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
}) satisfies z.ZodType<Vehicle>

export const placeSchema = z.object({
  id: idSchema,
  companyId: idSchema,
  label: requiredText,
  address: requiredText,
  lng: lngSchema,
  lat: latSchema,
  category: z.string().optional(),
  contact: z.string().optional(),
  defaultServiceMinutes: nonNegativeNumber,
  notes: z.string().optional(),
  archivedAt: archivedAtSchema,
  createdAt: isoDateSchema,
}) satisfies z.ZodType<Place>

export const tripSchema = z.object({
  id: idSchema,
  companyId: idSchema,
  name: requiredText,
  date: isoDateSchema,
  status: tripStatusSchema,
  depotId: idSchema,
  vehicleIds: z.array(idSchema),
  returnToDepot: z.boolean(),
  startTimeMinutes: minutesOfDaySchema.optional(),
  notes: z.string().optional(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
}) satisfies z.ZodType<Trip>

/**
 * La finestra oraria come oggetto proprio, perché il vincolo che la rende sensata mette in
 * relazione i suoi due campi e non può vivere su nessuno dei due da solo.
 *
 * Rovesciata non è «vuota»: è un intervallo che non contiene niente, e un ottimizzatore che lo
 * leggesse dichiarerebbe la tappa impossibile senza saper dire perché.
 *
 * **Una finestra di ampiezza zero — «08:00–08:00» — è invece ammessa, e la scelta è dichiarata.**
 * Non è un intervallo degenere da respingere: è un appuntamento, che nella distribuzione esiste
 * eccome. Regge perché lo [Step 07](../../docs/work-plan/07-ottimizzazione-vrp.md) tratta le
 * finestre come **vincoli morbidi con penalità**, non come rifiuti: sotto quel modello «alle 8 in
 * punto» degrada in «il più vicino possibile alle 8», che è ciò che chi l'ha scritta intende.
 * Vietarla costringerebbe a scrivere 08:00–08:01 per dire la stessa cosa, peggio.
 */
export const timeWindowSchema = z
  .object({
    fromMinutes: minutesOfDaySchema,
    toMinutes: minutesOfDaySchema,
  })
  .refine((window) => window.fromMinutes <= window.toMinutes, {
    message: "L'inizio della finestra viene dopo la sua fine",
    path: ['toMinutes'],
  }) satisfies z.ZodType<TimeWindow>

export const stopSchema = z.object({
  id: idSchema,
  tripId: idSchema,
  // Denormalizzato dal viaggio, e l'invariante che lo rende sicuro sta su `Stop.companyId`.
  companyId: idSchema,
  // La sequenza è una posizione nell'itinerario: interi da zero in su, senza buchi di segno.
  seq: nonNegativeInteger,
  label: requiredText,
  address: requiredText,
  lng: lngSchema,
  lat: latSchema,
  placeId: idSchema.optional(),
  demandKg: nonNegativeNumber,
  demandM3: nonNegativeNumber,
  demandPallets: palletCountSchema.optional(),
  serviceMinutes: nonNegativeNumber,
  timeWindow: timeWindowSchema.optional(),
  priority: stopPrioritySchema.optional(),
  requiredTypeId: vehicleTypeIdSchema.optional(),
  assignedVehicleId: idSchema.optional(),
  notes: z.string().optional(),
}) satisfies z.ZodType<Stop>

export const routeLegSchema = z.object({
  distanceM: nonNegativeNumber,
  durationS: nonNegativeNumber,
}) satisfies z.ZodType<RouteLeg>

export const vehicleRouteSchema = z.object({
  id: idSchema,
  tripId: idSchema,
  companyId: idSchema,
  vehicleId: idSchema,
  stopIds: z.array(idSchema),
  geometry: z.array(z.tuple([lngSchema, latSchema])),
  distanceM: nonNegativeNumber,
  durationS: nonNegativeNumber,
  legs: z.array(routeLegSchema).optional(),
  provider: routeProviderSchema,
  fallbackReason: routeFallbackReasonSchema.optional(),
  computedAt: isoDateSchema,
}) satisfies z.ZodType<VehicleRoute>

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
