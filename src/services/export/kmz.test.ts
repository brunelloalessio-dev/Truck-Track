import { describe, expect, it } from 'vitest'
import { buildKml } from './kml'
import { buildKmz, KMZ_MAIN_FILE } from './kmz'
import { fixtureInput } from './export.fixtures'
import { crc32, zipStored } from './zip'

/**
 * Un lettore di archivi **scritto qui, indipendente dallo scrittore**: parte dalla fine del file,
 * trova il record finale, percorre la directory centrale e poi ciascun file dal suo
 * intestazione locale. Un archivio che questo lettore non sa leggere non lo leggerà nemmeno un
 * programma vero. Resta un limite: due letture dello stesso standard fatte dalla stessa persona
 * possono sbagliare allo stesso modo — per questo ci sono anche i vettori noti del CRC-32, che non
 * sono scritti qui. (Il confronto con `zlib.crc32` di Node non si può fare: i tipi di Node non
 * sono nel perimetro di compilazione di `src/`. L'apertura con un lettore di archivi vero è stata
 * provata a mano con `System.IO.Compression` di Windows, ed è dichiarata nel rapporto.)
 */
function readZip(bytes: Uint8Array): { name: string; data: Uint8Array; crc: number }[] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const endAt = bytes.length - 22
  expect(view.getUint32(endAt, true)).toBe(0x06054b50)
  const count = view.getUint16(endAt + 10, true)
  const centralSize = view.getUint32(endAt + 12, true)
  const centralStart = view.getUint32(endAt + 16, true)
  // La directory centrale finisce esattamente dove comincia il record finale: nessun byte avanza.
  expect(centralStart + centralSize).toBe(endAt)

  const entries: { name: string; data: Uint8Array; crc: number }[] = []
  let at = centralStart
  for (let i = 0; i < count; i++) {
    expect(view.getUint32(at, true)).toBe(0x02014b50)
    expect(view.getUint16(at + 10, true)).toBe(0) // stored
    const crc = view.getUint32(at + 16, true)
    const size = view.getUint32(at + 20, true)
    expect(view.getUint32(at + 24, true)).toBe(size)
    const nameLength = view.getUint16(at + 28, true)
    const localAt = view.getUint32(at + 42, true)
    const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength))

    expect(view.getUint32(localAt, true)).toBe(0x04034b50)
    expect(view.getUint32(localAt + 14, true)).toBe(crc)
    const localName = view.getUint16(localAt + 26, true)
    const dataAt = localAt + 30 + localName + view.getUint16(localAt + 28, true)
    entries.push({ name, data: bytes.subarray(dataAt, dataAt + size), crc })
    at += 46 + nameLength
  }
  return entries
}

describe('crc32', () => {
  it('dà il valore noto dello standard per «123456789»', () => {
    // 0xCBF43926 è il vettore di prova pubblicato del CRC-32/ISO-HDLC, quello di ZIP.
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
  })

  it('coincide con gli altri vettori pubblicati del CRC-32', () => {
    const crcOf = (text: string) => crc32(new TextEncoder().encode(text))
    expect(crcOf('a')).toBe(0xe8b7be43)
    expect(crcOf('The quick brown fox jumps over the lazy dog')).toBe(0x414fa339)
  })

  it('il CRC di un contenuto vuoto è zero', () => {
    expect(crc32(new Uint8Array(0))).toBe(0)
  })
})

describe('zipStored', () => {
  it('scrive un archivio che il lettore indipendente rilegge identico, con più file', () => {
    const encoder = new TextEncoder()
    const files = [
      { name: 'uno.txt', data: encoder.encode('primo') },
      { name: 'cartella/due è.txt', data: encoder.encode('secondo — con accenti') },
      { name: 'vuoto.bin', data: new Uint8Array(0) },
    ]
    const entries = readZip(zipStored(files, new Date('2026-11-09T10:15:30Z')))

    expect(entries.map((entry) => entry.name)).toEqual(files.map((file) => file.name))
    entries.forEach((entry, index) => {
      expect([...entry.data]).toEqual([...files[index].data])
      expect(entry.crc).toBe(crc32(files[index].data))
    })
    // Il file vuoto vale zero per definizione dell'algoritmo, indipendentemente dallo scrittore.
    expect(entries[2].crc).toBe(0)
  })

  it('è deterministico: lo stesso input dà gli stessi byte, perché la data è un argomento', () => {
    const files = [{ name: 'a.txt', data: new TextEncoder().encode('x') }]
    const when = new Date('2026-11-09T10:15:30Z')
    expect([...zipStored(files, when)]).toEqual([...zipStored(files, when)])
  })

  it('scrive data e ora DOS in UTC, secondi a due a due', () => {
    const bytes = zipStored(
      [{ name: 'a', data: new Uint8Array(1) }],
      new Date('2026-11-09T10:15:31Z'),
    )
    const view = new DataView(bytes.buffer)
    // ora: 10:15:30 (31 s arrotonda per difetto ai 2 s) → (10 << 11) | (15 << 5) | 15
    expect(view.getUint16(10, true)).toBe((10 << 11) | (15 << 5) | 15)
    // data: 2026-11-09 → ((2026 - 1980) << 9) | (11 << 5) | 9
    expect(view.getUint16(12, true)).toBe(((2026 - 1980) << 9) | (11 << 5) | 9)
  })

  it('un anno prima del 1980 non si può scrivere in DOS: si ferma al 1980', () => {
    const bytes = zipStored(
      [{ name: 'a', data: new Uint8Array(1) }],
      new Date('1970-01-01T00:00:00Z'),
    )
    expect(new DataView(bytes.buffer).getUint16(12, true) >> 9).toBe(0)
  })
})

describe('buildKmz', () => {
  it('contiene un solo file, doc.kml, identico al KML del viaggio', () => {
    const input = fixtureInput()
    const entries = readZip(buildKmz(input))
    expect(entries).toHaveLength(1)
    expect(entries[0].name).toBe(KMZ_MAIN_FILE)
    expect(new TextDecoder().decode(entries[0].data)).toBe(buildKml(input))
  })

  it('porta i caratteri accentati in UTF-8, e la dimensione è in byte e non in caratteri', () => {
    const entries = readZip(buildKmz(fixtureInput()))
    const text = new TextDecoder().decode(entries[0].data)
    expect(text).toContain('Caffè Perché')
    expect(entries[0].data.length).toBeGreaterThan(text.length)
  })
})
