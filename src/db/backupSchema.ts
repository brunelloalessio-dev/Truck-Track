import { z } from 'zod'
import {
  depotSchema,
  isoDateSchema,
  placeSchema,
  stopSchema,
  tripSchema,
  vehicleRouteSchema,
  vehicleSchema,
} from '@/entities/schemas'
import { companySchema, settingsSchema } from '@/entities/companySchemas'
import { companySettingsSchema, fuelPriceSchema } from '@/entities/pricingSchemas'
import {
  driverSchema,
  maintenanceRecordSchema,
  maintenanceScheduleSchema,
} from '@/entities/maintenanceSchemas'
import { carrierRateCardSchema, carrierSchema } from '@/entities/carrierSchemas'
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
  'fuelPrices',
  'companySettings',
  'drivers',
  'maintenanceRecords',
  'maintenanceSchedules',
  'carriers',
  'carrierRateCards',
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
  /*
   * **I prezzi e le tariffe restano nel file, e per azienda.** Sono la parte che rende leggibile un
   * consuntivo: senza lo storico dei prezzi, un archivio ripristinato rivaluterebbe otto mesi di
   * viaggi al prezzo più vecchio che si ritrova, che è il difetto che il blocco 5 esiste per
   * togliere — [D33](../../docs/work-plan/00-decisioni-tecniche.md).
   */
  fuelPrices: z.array(fuelPriceSchema),
  companySettings: z.array(companySettingsSchema),
  /*
   * **La rubrica e le sue scadenze contengono dati personali, e restano nel file** — deciso dal
   * committente il 19 agosto 2026, [D25](../../docs/work-plan/00-decisioni-tecniche.md).
   *
   * Ometterle sembrerebbe prudenza e sarebbe il contrario: un backup che salta una tabella smette
   * di essere una copia fedele, e al ripristino le scadenze delle persone sparirebbero **in
   * silenzio** — una perdita muta, peggio del rischio che si voleva evitare, su quella che è
   * l'unica rete di sicurezza dichiarata contro R03. La cifratura con una password scelta
   * all'esportazione è stata valutata e scartata: proteggerebbe davvero, ma aggiunge un modo nuovo
   * di perdere tutto — password dimenticata, backup inutilizzabile — a uno strumento che esiste
   * per non perdere i dati. Al posto suo c'è un avviso, accanto al pulsante che esporta.
   */
  drivers: z.array(driverSchema),
  maintenanceRecords: z.array(maintenanceRecordSchema),
  maintenanceSchedules: z.array(maintenanceScheduleSchema),
  /*
   * **Vettori e listini restano nel file**, come la rubrica in D25: sono dati che l'utente ha
   * scritto, e un ripristino che li perdesse in silenzio non sarebbe una copia fedele. D28 non si
   * applica — non c'è niente qui che debba restare fuori dal backup.
   */
  carriers: z.array(carrierSchema),
  carrierRateCards: z.array(carrierRateCardSchema),
})

/** Le chiavi che `Settings` dichiara **oggi**, prese dallo schema e non ricopiate a mano. */
const DECLARED_SETTINGS_KEYS = new Set(Object.keys(settingsSchema.shape))

/**
 * La riga delle impostazioni come deve entrare nel file: solo i campi che il modello dichiara.
 *
 * È la seconda serratura sulla stessa porta, e serve. La prima è che `orsApiKey` è uscita da
 * `Settings` col blocco 2 bis. Ma la riga **già scritta** da chi la chiave l'aveva viene ripulita
 * da una manutenzione che parte dopo l'avvio e non viene attesa: fra i due momenti esiste una
 * finestra, stretta e reale, in cui un'esportazione partirebbe con la chiave ancora dentro.
 * Filtrando qui, la promessa «la chiave non è nel file» non dipende dall'ordine di due promesse.
 *
 * L'elenco è **derivato dallo schema**, non scritto: un campo che esce dal modello esce dal file
 * per il fatto di essere uscito dal modello, senza che nessuno debba ricordarsene. Vive in questo
 * modulo, e non accanto all'esportazione, perché qui non si conosce Dexie — ed è ciò che rende la
 * regola collaudabile senza aprire un database.
 */
export function settingsRowForBackup(row: unknown): unknown {
  if (typeof row !== 'object' || row === null) return row
  return Object.fromEntries(Object.entries(row).filter(([key]) => DECLARED_SETTINGS_KEYS.has(key)))
}

export const backupFileSchema = z.object({
  app: z.literal('truck-track'),
  // Qui si controlla solo che il numero sia un numero. *Quale* numero sia accettabile lo decide
  // `backupUpgrades.ts`, che è chi innalza il file — e che gira **prima** di questa validazione,
  // proprio perché un file più vecchio deve poter essere recuperato invece che respinto.
  schemaVersion: z.number().int().positive(),
  exportedAt: isoDateSchema,
  data: backupDataSchema,
}) satisfies z.ZodType<BackupFile>
