/**
 * Stile condiviso da `Field` e `FieldGroup`: etichetta, suggerimento ed errore devono restare
 * identici fra un campo singolo e un gruppo di controlli, altrimenti la stessa riga cambia aspetto
 * a seconda di cosa contiene.
 */
export const FIELD_LABEL_CLASS =
  'block text-[13px] font-medium text-muted uppercase tracking-wide mb-1.5'

export const FIELD_HINT_CLASS = 'block text-[13px] text-subtle mt-1'

/** L'errore non è un suggerimento: si distingue per colore e per peso, non solo per il testo. */
export const FIELD_ERROR_CLASS = 'block text-[13px] font-medium text-danger mt-1'
