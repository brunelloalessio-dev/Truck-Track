/**
 * Un lettore CSV **indipendente dallo scrittore**, per i test: RFC 4180 con il separatore `;`,
 * celle fra virgolette con `""` per le virgolette e a capo dentro la cella, BOM tolto.
 *
 * Serve perché un test che confronta il testo prodotto con una stringa scritta a mano verifica che
 * lo scrittore sia sé stesso; riletto con un parser, verifica che **chi apre il file ritrovi i
 * valori**: è la proprietà che conta, e quella che si rompe quando un `;` o un a capo finiscono in
 * una cella.
 */
export function readCsv(text: string): string[][] {
  const body = text.startsWith('﻿') ? text.slice(1) : text
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false

  for (let i = 0; i < body.length; i++) {
    const char = body[i]
    if (quoted) {
      if (char === '"' && body[i + 1] === '"') {
        cell += '"'
        i++
      } else if (char === '"') {
        quoted = false
      } else {
        cell += char
      }
    } else if (char === '"') {
      quoted = true
    } else if (char === ';') {
      row.push(cell)
      cell = ''
    } else if (char === '\r' && body[i + 1] === '\n') {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
      i++
    } else {
      cell += char
    }
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell)
    rows.push(row)
  }
  return rows
}

/** Le righe di un CSV come oggetti, con l'intestazione come chiavi. */
export function readCsvRecords(text: string): Record<string, string>[] {
  const [header, ...rows] = readCsv(text)
  return rows.map((row) => Object.fromEntries(header.map((name, index) => [name, row[index]])))
}
