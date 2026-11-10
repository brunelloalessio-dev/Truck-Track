/**
 * L'unico arrotondamento al centesimo del progetto (docs/regole-codice.md, «Un solo modulo per
 * denaro»). Prima ce n'erano due, e sul limite del centesimo non dicevano la stessa cosa.
 *
 * Il piccolo addendo corregge la rappresentazione binaria: 201 × 0,29 vale 58,28999…, e senza
 * diventerebbe 58,28 invece di 58,29, come in fattura. Vale per qualunque importo in euro e anche
 * per le somme dei report, che altrimenti non riconcilierebbero con le voci che sommano.
 */
export function roundCents(value: number): number {
  return Math.round(value * 100 + 1e-7) / 100
}
