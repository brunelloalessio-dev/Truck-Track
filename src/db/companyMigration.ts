import { isRow } from './maintenanceMigration'

/**
 * La riscrittura che il blocco 9 porta con sé, come **funzione pura**.
 *
 * Stessa forma e stesse regole di `maintenanceMigration.ts` e `pricingMigration.ts`, e per lo
 * stesso motivo: le stesse righe vanno migrate due volte, da due parti che non si conoscono —
 * l'`upgrade()` di Dexie sull'archivio di questo browser e il passo `4→5` di `backupUpgrades.ts` su
 * un file che qualcuno importa. Due copie divergerebbero al primo campo.
 *
 * Niente Dexie, niente React, nessun accesso all'orologio. L'ingresso non è fidato — metà dei
 * chiamanti passa JSON grezzo che nessuno ha ancora validato — quindi ciò che non ha la forma
 * attesa **passa intatto**: a dire perché un file non va bene resta la validazione, che sa indicare
 * il campo.
 */

/**
 * La riga di un titolare con la propria specie — [D23](../../docs/work-plan/00-decisioni-tecniche.md).
 *
 * **Ogni riga esistente è un'azienda**, e non è una supposizione: fino a questo blocco il garage
 * personale non si poteva creare, perché il contrassegno che lo distingue nasce adesso. Non esiste
 * quindi nessuna riga in archivio che sia un garage e che questo passo scambierebbe per un'azienda.
 *
 * **Una riga che la specie ce l'ha già passa intatta.** Serve alla catena del backup più che a
 * Dexie: un file esportato da una versione nuova e reimportato dopo un innalzamento parziale non
 * deve vedersi riscrivere `personal` in `business`.
 */
export function withCompanyKind(row: unknown): unknown {
  if (!isRow(row)) return row
  if (row.kind === 'business' || row.kind === 'personal') return row
  return { ...row, kind: 'business' }
}
