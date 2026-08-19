const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/**
 * La lettera con cui un mezzo si riconosce dentro un viaggio: A, B, C…
 *
 * **È così che due giri si distinguono sulla mappa, e non con due colori.** La casella dello Step 07
 * chiedeva «un colore per mezzo», ma [D12](../../../docs/work-plan/00-decisioni-tecniche.md) riserva
 * il colore agli stati, e con quattro mezzi servirebbero quattro tinte che non dicono niente di
 * niente. Una lettera davanti al numero della tappa — «A1», «B2» — si legge anche in bianco e nero,
 * regge a qualunque numero di mezzi, e non chiede all'occhio di trasportare una tonalità da una
 * parte all'altra dello schermo.
 *
 * Oltre la ventiseiesima si passa al numero: una flotta così su un viaggio solo non esiste, e
 * inventare «AA» costerebbe una regola in più da ricordare per un caso che non capita.
 */
export function vehicleLetter(index: number): string {
  return ALPHABET[index] ?? String(index + 1)
}
