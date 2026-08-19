/**
 * Campi numerici che possono restare **vuoti**, e in cui vuoto non è zero.
 *
 * `NumberInput` non serve qui, ed è giusto che non serva: quel componente esiste per i campi
 * obbligatori del mezzo, dove il valore c'è sempre e il problema era il testo a metà digitazione.
 * Qui il problema è un altro — «nessun importo» e «importo zero» sono due risposte diverse, e la
 * seconda esiste davvero (un intervento in garanzia). Un componente che tiene `value: number` non
 * ha modo di rappresentare la prima.
 *
 * Lo stato resta quindi la stringa digitata, e la conversione avviene al salvataggio: è la stessa
 * forma che il form del mezzo usa per le date, e per lo stesso motivo.
 */

/** La stringa di un campo numerico → il valore da salvare. Vuoto e non-numero diventano assenti. */
export function optionalNumber(text: string): number | undefined {
  const trimmed = text.trim()
  if (trimmed === '') return undefined
  // La virgola è il separatore decimale italiano, e chi digita un importo la usa.
  const value = Number(trimmed.replace(',', '.'))
  return Number.isFinite(value) && value >= 0 ? value : undefined
}

/** Il valore in archivio → la stringa da mostrare. Assente diventa vuoto, non zero. */
export function numberText(value: number | undefined): string {
  return value === undefined ? '' : String(value)
}
