/**
 * Uno scrittore ZIP minimo, **senza compressione**, per il KMZ.
 *
 * **Perché lo scrive questo progetto e non una libreria.** Un KMZ è un archivio ZIP con dentro un
 * solo file, `doc.kml`: il formato è fissato e piccolo, e una dipendenza nuova per una cosa di
 * centocinquanta righe è un debito su bundle e aggiornamenti che questo progetto non prende senza
 * conferma. Il costo vero è un altro — **un formato binario scritto a mano si sbaglia in silenzio**
 * — e per questo il test legge l'archivio con un lettore indipendente, confronta il CRC con quello
 * di Node, e fissa il vettore noto del CRC-32 (`123456789` → `0xCBF43926`).
 *
 * **Il vantaggio che si rinuncia ad avere è la compressione**, ed è l'unico che il KMZ ha su un KML:
 * i metodi di un archivio sono «stored» e «deflate», e qui c'è solo il primo. Un viaggio di
 * cinquanta tappe pesa qualche decina di kilobyte: non è un problema, ed è dichiarato.
 */

const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

/** CRC-32 (IEEE 802.3), quello che ogni archivio ZIP scrive accanto a ciascun file. */
export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

export interface ZipEntry {
  name: string
  data: Uint8Array
}

/** Data e ora nel formato DOS di ZIP: anno dal 1980, secondi a due a due. In UTC, per essere stabile. */
function dosDateTime(modified: Date): { date: number; time: number } {
  const year = Math.max(modified.getUTCFullYear(), 1980)
  return {
    date: ((year - 1980) << 9) | ((modified.getUTCMonth() + 1) << 5) | modified.getUTCDate(),
    time:
      (modified.getUTCHours() << 11) |
      (modified.getUTCMinutes() << 5) |
      (modified.getUTCSeconds() >> 1),
  }
}

/** Bit 11 del campo generale: i nomi dei file sono in UTF-8. */
const FLAG_UTF8_NAMES = 0x0800
const LOCAL_HEADER_SIGNATURE = 0x04034b50
const CENTRAL_HEADER_SIGNATURE = 0x02014b50
const END_SIGNATURE = 0x06054b50
const VERSION_NEEDED = 20
const LOCAL_HEADER_SIZE = 30
const CENTRAL_HEADER_SIZE = 46
const END_RECORD_SIZE = 22

/**
 * L'archivio con i file dati, **senza compressione**.
 *
 * `modified` è un argomento e non l'ora corrente, perché lo stesso input deve produrre gli stessi
 * byte: chi chiama passa l'istante dell'esportazione.
 */
export function zipStored(entries: readonly ZipEntry[], modified: Date): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder()
  const { date, time } = dosDateTime(modified)
  const named = entries.map((entry) => ({ ...entry, nameBytes: encoder.encode(entry.name) }))

  const localSize = named.reduce(
    (sum, entry) => sum + LOCAL_HEADER_SIZE + entry.nameBytes.length + entry.data.length,
    0,
  )
  const centralSize = named.reduce(
    (sum, entry) => sum + CENTRAL_HEADER_SIZE + entry.nameBytes.length,
    0,
  )
  const out = new Uint8Array(localSize + centralSize + END_RECORD_SIZE)
  const view = new DataView(out.buffer)

  let offset = 0
  const offsets: number[] = []
  for (const entry of named) {
    offsets.push(offset)
    view.setUint32(offset, LOCAL_HEADER_SIGNATURE, true)
    view.setUint16(offset + 4, VERSION_NEEDED, true)
    view.setUint16(offset + 6, FLAG_UTF8_NAMES, true)
    view.setUint16(offset + 8, 0, true) // metodo 0: stored
    view.setUint16(offset + 10, time, true)
    view.setUint16(offset + 12, date, true)
    view.setUint32(offset + 14, crc32(entry.data), true)
    view.setUint32(offset + 18, entry.data.length, true) // dimensione compressa
    view.setUint32(offset + 22, entry.data.length, true) // dimensione originale
    view.setUint16(offset + 26, entry.nameBytes.length, true)
    view.setUint16(offset + 28, 0, true) // nessun campo extra
    out.set(entry.nameBytes, offset + LOCAL_HEADER_SIZE)
    out.set(entry.data, offset + LOCAL_HEADER_SIZE + entry.nameBytes.length)
    offset += LOCAL_HEADER_SIZE + entry.nameBytes.length + entry.data.length
  }

  const centralStart = offset
  named.forEach((entry, index) => {
    view.setUint32(offset, CENTRAL_HEADER_SIGNATURE, true)
    view.setUint16(offset + 4, VERSION_NEEDED, true) // versione di chi l'ha scritto
    view.setUint16(offset + 6, VERSION_NEEDED, true) // versione necessaria
    view.setUint16(offset + 8, FLAG_UTF8_NAMES, true)
    view.setUint16(offset + 10, 0, true)
    view.setUint16(offset + 12, time, true)
    view.setUint16(offset + 14, date, true)
    view.setUint32(offset + 16, crc32(entry.data), true)
    view.setUint32(offset + 20, entry.data.length, true)
    view.setUint32(offset + 24, entry.data.length, true)
    view.setUint16(offset + 28, entry.nameBytes.length, true)
    // extra, commento, disco di partenza, attributi interni ed esterni: tutti zero
    view.setUint32(offset + 42, offsets[index], true)
    out.set(entry.nameBytes, offset + CENTRAL_HEADER_SIZE)
    offset += CENTRAL_HEADER_SIZE + entry.nameBytes.length
  })

  view.setUint32(offset, END_SIGNATURE, true)
  view.setUint16(offset + 8, named.length, true)
  view.setUint16(offset + 10, named.length, true)
  view.setUint32(offset + 12, centralSize, true)
  view.setUint32(offset + 16, centralStart, true)
  return out
}
