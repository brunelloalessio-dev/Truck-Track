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
 * È l'unico elenco, e `backup.ts` lo importa da qui. La direzione conta: questo modulo non
 * conosce Dexie, ed è il motivo per cui esiste — la validazione di un backup deve poter girare
 * *prima* di aprire la transazione che cancella i dati buoni. Prendere l'elenco dall'altro
 * verso trascinerebbe il database dentro il percorso di validazione.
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

/**
 * Qui le tabelle compaiono una seconda volta, e volutamente: `BACKUP_TABLES` dice *quali*
 * tabelle, questo dice *com'è fatta ciascuna*. Che i due elenchi coincidano non è deducibile
 * dai tipi, ed è sorvegliato dal test qui accanto: è lì che si accorge, chi aggiunge una
 * tabella, di averne aggiornato uno solo.
 */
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
