import { z } from 'zod'
import {
  depotSchema,
  idSchema,
  isoDateSchema,
  stopSchema,
  tripSchema,
  vehicleRouteSchema,
  vehicleSchema,
} from '@/entities/schemas'
import { companyKindSchema } from '@/entities/companySchemas'
import type { Depot, IsoDate, Stop, Trip, Vehicle, VehicleRoute } from '@/entities/types'
import type { ExportCompany, ExportDriver } from './types'

/**
 * La forma del file JSON di un viaggio, e la sua versione.
 *
 * **Non è il file di backup, e non ne condivide la versione** — [D31](../../../docs/work-plan/00-decisioni-tecniche.md).
 * Un backup è l'archivio intero, ha una versione che dice quali tabelle contiene e una catena di
 * innalzamenti (`src/db/backupUpgrades.ts`); questo è **un viaggio**, con il suo giro e ciò che lo
 * spiega, e cambia quando cambia questa forma e non quando cambia lo schema di Dexie. Alzare
 * `BACKUP_SCHEMA_VERSION` per un formato che non c'entra, o leggere un file di viaggio come un
 * backup, vuol dire svuotare le tabelle per riempirle con la cosa sbagliata: per questo i due file
 * portano un contrassegno diverso (`kind: 'trip'`) e il lettore riconosce un backup e lo dice.
 *
 * **Si riusano gli schemi delle entità** (`tripSchema`, `stopSchema`, …): la validazione di un
 * viaggio è la stessa che il backup applica alle stesse righe, e due copie divergerebbero al primo
 * campo nuovo. Ne seguono i limiti — un campo nuovo del modello entra nel file senza toccare questo
 * modulo — e un obbligo: **se un campo nuovo cambia la forma in modo non compatibile, si alza
 * `TRIP_EXPORT_FORMAT_VERSION`** e si scrive il passo che legge la versione precedente, come
 * `backupUpgrades.ts` ha fatto per i backup.
 */

/** La versione di **questo** formato. Oggi la sola, e per questo il lettore non ha una catena. */
export const TRIP_EXPORT_FORMAT_VERSION = 1

/**
 * **Il file contiene dati personali, e lo dice** — [D25](../../../docs/work-plan/00-decisioni-tecniche.md).
 * Le targhe e i numeri di telaio, gli indirizzi delle tappe e le
 * note dei mezzi, che possono essere la casa o il numero di una persona. **Non il nome dell'autista
 * né le note delle tappe**, che stanno solo nel foglio di viaggio stampato — D49. Il file non è cifrato, per la stessa ragione per cui non lo è il backup:
 * una password dimenticata renderebbe il file inutilizzabile, e la scelta è un avviso accanto al
 * pulsante che esporta — che è lavoro dell'interfaccia.
 */
export const PERSONAL_DATA_NOTICE =
  'Questo file contiene dati personali: le targhe e i numeri di telaio dei mezzi, gli indirizzi delle tappe e le note dei mezzi, che possono riferirsi a persone, e il nome del titolare, che in un garage personale è il tuo. Non è cifrato: condividilo solo con chi deve riceverlo.'

/** Il file, com'è scritto e com'è letto. */
export interface TripExportFile {
  app: 'truck-track'
  kind: 'trip'
  formatVersion: number
  exportedAt: IsoDate
  containsPersonalData: true
  personalDataNotice: string
  /** Che cosa il file non dice o dice meno bene: gli stessi avvisi di `exportWarnings`. */
  warnings: string[]
  company: ExportCompany
  /** `null` quando la sede del viaggio non è disponibile, o il pianificatore ne mostrava un'altra. */
  depot: Depot | null
  trip: Trip
  /** Tutte le tappe del viaggio, **nell'ordine del viaggio** (`seq`), assegnate o no. */
  stops: Stop[]
  /** I soli mezzi che fanno un giro in questo viaggio. */
  vehicles: Vehicle[]
  /**
   * Gli autisti. **I file scritti oggi lo hanno vuoto** — D49 —, ma la forma della versione 1 lo
   * prevede (solo id e nome) e i file già scritti con un elenco si leggono ancora.
   */
  drivers: ExportDriver[]
  /**
   * I percorsi **ancora validi** — quelli che descrivono le tappe di adesso nello stesso ordine.
   * Un percorso vecchio non si scrive e `warnings` lo dice: una geometria che non corrisponde alle
   * tappe non serve a una reimportazione, che assegna identificativi nuovi e ricalcola.
   */
  routes: VehicleRoute[]
}

const exportCompanySchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  kind: companyKindSchema,
}) satisfies z.ZodType<ExportCompany>

const exportDriverSchema = z.object({
  id: idSchema,
  name: z.string().min(1),
}) satisfies z.ZodType<ExportDriver>

export const tripExportFileSchema = z.object({
  app: z.literal('truck-track'),
  kind: z.literal('trip'),
  // Il numero lo ha già giudicato `parseTripExport`, con un messaggio per ogni caso: qui si
  // richiede solo che sia quello che questo codice sa leggere.
  formatVersion: z.literal(TRIP_EXPORT_FORMAT_VERSION),
  exportedAt: isoDateSchema,
  containsPersonalData: z.literal(true),
  personalDataNotice: z.string(),
  warnings: z.array(z.string()),
  company: exportCompanySchema,
  depot: depotSchema.nullable(),
  trip: tripSchema,
  stops: z.array(stopSchema),
  vehicles: z.array(vehicleSchema),
  drivers: z.array(exportDriverSchema),
  routes: z.array(vehicleRouteSchema),
}) satisfies z.ZodType<TripExportFile>
