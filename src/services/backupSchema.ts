import { z } from 'zod'
import {
  companySchema,
  depotSchema,
  isoDateSchema,
  placeSchema,
  settingsSchema,
  stopSchema,
  tripSchema,
  vehicleRouteSchema,
  vehicleSchema,
} from '@/entities/schemas'
import type { BackupFile } from './backup'

/**
 * Schema del file di backup completo, nella forma prodotta da `exportAll`.
 *
 * L'importazione sostituisce integralmente le tabelle: un file corrotto o troncato che passi
 * inosservato cancella i dati buoni e li rimpiazza con spazzatura, e in un'applicazione
 * local-first non c'è una copia sul server da cui tornare indietro. La validazione va quindi
 * eseguita sull'intero file *prima* di aprire la transazione di scrittura.
 */

/**
 * Le tabelle che l'esportazione scrive sempre tutte: se ne manca una il file è incompleto.
 *
 * Ricalca `TABLES` di `backup.ts`, che non si può importare perché quel modulo tira dentro
 * `@/db/db` (H4). Chi aggiunge una tabella deve aggiornare entrambi gli elenchi.
 */
export const BACKUP_TABLES = [
  'companies',
  'depots',
  'vehicles',
  'places',
  'trips',
  'stops',
  'routes',
  'settings',
] as const

export const backupDataSchema = z.object({
  companies: z.array(companySchema),
  depots: z.array(depotSchema),
  vehicles: z.array(vehicleSchema),
  places: z.array(placeSchema),
  trips: z.array(tripSchema),
  stops: z.array(stopSchema),
  routes: z.array(vehicleRouteSchema),
  settings: z.array(settingsSchema),
})

export const backupFileSchema = z.object({
  app: z.literal('truck-track'),
  // La compatibilità con lo schema corrente resta a `importAll`, che conosce SCHEMA_VERSION:
  // qui si controlla solo che il numero sia un numero, senza importare il layer del database.
  schemaVersion: z.number().int().positive(),
  exportedAt: isoDateSchema,
  data: backupDataSchema,
}) satisfies z.ZodType<BackupFile>
