import { num } from '@/lib/format'

/**
 * **Il modulo CSV, uno solo, con tre chiamanti**: le tappe di un viaggio, il rendiconto dei costi e la
 * serie di ogni grafico dei report. Lo [Step 10](../../../docs/work-plan/10-export.md) lo dice in una
 * nota di sequenza — l'esportazione CSV stava in due piani, non era di nessuno dei due e non la
 * fece nessuno — e la ragione non è solo ordine: i difetti di un CSV (le formule, le virgolette, i
 * numeri) si correggono una volta, qui, per tutti.
 *
 * ## Il dialetto, dichiarato perché Excel non lo indovina
 *
 * Il CSV serve a chi lo apre con **Excel in italiano**, che è il caso d'uso dell'applicazione:
 *
 * - **separatore `;`** — la virgola è il separatore decimale italiano, e con quel separatore Excel
 *   dividerebbe `12,5` in due celle;
 * - **virgola decimale, nessuna migliaia** — `12345,6`, non `12.345,6`: il punto delle migliaia
 *   dentro una cella è un testo per alcune versioni e una data per altre;
 * - **BOM UTF-8 in testa** — senza, Excel apre il file in Windows-1252 e le lettere accentate di
 *   un indirizzo diventano `Ã¨`;
 * - **fine riga CRLF**, anche dopo l'ultima riga: è RFC 4180 ed è ciò che Excel scrive;
 * - **niente riga `sep=;`**: forzerebbe il separatore in Excel ma sporca ogni altro lettore con una
 *   riga che sembra un'intestazione.
 *
 * Chi ha bisogno di un formato per macchine usa il JSON o il GeoJSON, non questo.
 *
 * ## Le formule, neutralizzate
 *
 * Una cella di testo che comincia per `=`, `+`, `-` o `@` — o per tabulazione o ritorno carrello — è
 * una formula per Excel: un indirizzo o una nota digitata da chiunque, aperta da chi riceve il
 * file, diventa un comando. Le celle di testo si **neutralizzano con un apostrofo iniziale**
 * (raccomandazione OWASP), e l'apostrofo si vede: è il segno che la cella è stata toccata. **Il
 * prezzo è dichiarato**: una nota «+39 0444 …» o «- scarico a mano» compare con l'apostrofo davanti.
 *
 * **I numeri non si neutralizzano**, ed è il motivo per cui le celle sono tipizzate: un importo
 * negativo (`-5,50`) comincia per `-`, e trattarlo come testo lo trasformerebbe in una stringa che
 * non si somma. Un numero arriva sempre da `csvNum`, mai da una stringa formattata a mano.
 */

export const CSV_BOM = '﻿'
export const CSV_DELIMITER = ';'
export const CSV_LINE_BREAK = '\r\n'

/** Un numero con la precisione con cui va scritto. Si crea con `csvNum`, non a mano. */
export interface CsvNumber {
  readonly kind: 'number'
  readonly value: number
  readonly decimals: number
}

/** Una cella: testo, numero, o vuota. `undefined` e `null` sono la stessa cella vuota. */
export type CsvCell = string | CsvNumber | null | undefined

export function csvNum(value: number, decimals = 0): CsvNumber {
  return { kind: 'number', value, decimals }
}

/**
 * Un numero con **il minimo di decimali che lo rappresentano**, fino a `maxDecimals`: `620` resta
 * `620` e `4,2` resta `4,2`, senza gli zeri che a una quantità non servono.
 */
export function csvQuantity(value: number, maxDecimals: number): CsvNumber {
  for (let decimals = 0; decimals < maxDecimals; decimals++) {
    if (Math.abs(value - Number(value.toFixed(decimals))) < 1e-9) return csvNum(value, decimals)
  }
  return csvNum(value, maxDecimals)
}

/**
 * Un numero in italiano, **senza il punto delle migliaia**.
 *
 * Passa da `num()` di `src/lib/format.ts`, che è il solo posto in cui si formattano i numeri, e ne
 * toglie il raggruppamento: `Intl` per `it-IT` usa `.` per le migliaia e `,` per i decimali, e
 * `num()` non espone un modo di spegnerlo. La dipendenza dalla locale è **fissata da un test**
 * (`num(12345.6, 1) === '12.345,6'`): se il motore la cambiasse, il test diventa rosso invece di
 * far sparire in silenzio la virgola decimale.
 *
 * Un numero non finito è una cella vuota — «non lo so» e «zero» sono risposte diverse — e uno zero
 * ottenuto arrotondando (`-0,004` a due decimali) è uno zero, non `-0,00`.
 */
function numberText({ value, decimals }: CsvNumber): string {
  if (!Number.isFinite(value)) return ''
  const roundsToZero = Math.round(Math.abs(value) * 10 ** decimals) === 0
  return num(roundsToZero ? 0 : value, decimals).replaceAll('.', '')
}

/** Un testo che Excel leggerebbe come formula: il primo carattere non bianco, o tabulazione/CR. */
const FORMULA_START = /^[\t\r]|^\s*[=+\-@]/

function textCell(text: string): string {
  const neutral = FORMULA_START.test(text) ? `'${text}` : text
  // Le virgolette si raddoppiano dentro una cella fra virgolette (RFC 4180).
  return /[;"\r\n]/.test(neutral) ? `"${neutral.replaceAll('"', '""')}"` : neutral
}

function cellText(cell: CsvCell): string {
  if (cell === null || cell === undefined) return ''
  return typeof cell === 'string' ? textCell(cell) : numberText(cell)
}

/**
 * La tabella come testo CSV, con BOM e CRLF.
 *
 * **Una riga con un numero di celle diverso dall'intestazione è un errore**, non un file storto:
 * una cella in più o in meno sposta in silenzio ogni valore successivo sotto l'intestazione
 * sbagliata, e chi apre il foglio legge un carico dove c'era un indirizzo.
 */
export function toCsv(header: readonly string[], rows: readonly (readonly CsvCell[])[]): string {
  const lines = [header, ...rows].map((row, index) => {
    if (row.length !== header.length) {
      throw new Error(
        `Riga ${index} del CSV con ${row.length} celle, l'intestazione ne ha ${header.length}.`,
      )
    }
    return row.map(cellText).join(CSV_DELIMITER)
  })
  return CSV_BOM + lines.map((line) => line + CSV_LINE_BREAK).join('')
}
