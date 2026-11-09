import { csvNum, toCsv, type CsvCell } from './csv'

/**
 * CSV della serie di un grafico dei report: il terzo chiamante del modulo CSV.
 *
 * È **generico sul tipo del punto** perché i punti dei grafici — `MonthlyPoint`, `WeekdayPoint`,
 * `StopFrequency`, le serie per mezzo — vivono in `src/features/reports/`, e un servizio non importa
 * dalle feature. Chi cabla un grafico dichiara le **sue colonne**: l'intestazione, con l'unità fra
 * parentesi come nel resto dei file, e come si ricava il valore da un punto. Qui c'è solo la parte
 * che non cambia da un grafico all'altro, cioè che cosa è una colonna e come finisce in un CSV.
 *
 * I valori sono **quelli del grafico**, già arrotondati da chi li ha prodotti: il file dice ciò che
 * il grafico disegna, non una versione più precisa che a video non esiste.
 */
export interface SeriesColumn<Row> {
  /** L'intestazione, con l'unità: «Costo (€)», «Distanza (km)». */
  header: string
  /** Decimali dei numeri di questa colonna; due se non indicato. Ignorato per un testo. */
  decimals?: number
  value: (row: Row) => string | number | null | undefined
}

export function seriesToCsv<Row>(
  columns: readonly SeriesColumn<Row>[],
  rows: readonly Row[],
): string {
  return toCsv(
    columns.map((column) => column.header),
    rows.map((row) =>
      columns.map((column): CsvCell => {
        const value = column.value(row)
        return typeof value === 'number' ? csvNum(value, column.decimals ?? 2) : value
      }),
    ),
  )
}
