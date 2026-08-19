/**
 * Le categorie fisse della rubrica luoghi. `Place.category` nel dominio resta una stringa
 * libera — un file di backup più vecchio può portarne una diversa — ma il form propone solo
 * queste quattro: un elenco aperto renderebbe il filtro della Fase 4c inutile, perché ogni luogo
 * potrebbe avere una categoria scritta in un modo leggermente diverso dagli altri.
 */
export const PLACE_CATEGORIES = ['Cliente', 'Fornitore', 'Deposito', 'Altro'] as const

export type PlaceCategory = (typeof PLACE_CATEGORIES)[number]

/**
 * Un luogo la cui categoria non è (più) una delle quattro — importato da un backup più vecchio,
 * o scritto da un'altra versione del form — ricade su 'Altro' invece di far fallire il form di
 * modifica o di lasciare il `<select>` senza un'opzione selezionata.
 */
export function sanitizeCategory(value: string | undefined): PlaceCategory {
  return (PLACE_CATEGORIES as readonly string[]).includes(value ?? '')
    ? (value as PlaceCategory)
    : 'Altro'
}
