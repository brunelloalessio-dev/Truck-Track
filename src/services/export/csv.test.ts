import { describe, expect, it } from 'vitest'
import { CSV_BOM, csvNum, csvQuantity, toCsv } from './csv'
import { readCsv } from './csvTestHelpers'
import { num } from '@/lib/format'

/** Il valore di una cella di testo come lo ritrova chi apre il file. */
function roundTrip(text: string): string {
  return readCsv(toCsv(['x'], [[text]]))[1][0]
}

describe('toCsv — il dialetto', () => {
  const csv = toCsv(['A', 'B'], [['uno', 'due']])

  it('comincia con il BOM UTF-8, che Excel cerca per non aprire il file in Windows-1252', () => {
    expect(csv.startsWith(CSV_BOM)).toBe(true)
    expect(CSV_BOM).toBe('﻿')
  })

  it("separa con «;» e termina ogni riga, anche l'ultima, con CRLF", () => {
    expect(csv).toBe('﻿A;B\r\nuno;due\r\n')
  })

  it('una tabella senza righe è la sola intestazione', () => {
    expect(toCsv(['A'], [])).toBe('﻿A\r\n')
  })

  it('rifiuta una riga con un numero di celle diverso: sposterebbe in silenzio ogni valore', () => {
    expect(() => toCsv(['A', 'B'], [['solo']])).toThrow(
      /Riga 1 del CSV con 1 celle, l'intestazione ne ha 2/,
    )
    expect(() => toCsv(['A'], [['a', 'b']])).toThrow(/Riga 1/)
  })
})

describe('toCsv — le virgolette', () => {
  it('mette fra virgolette una cella con «;», virgolette, a capo o ritorno carrello', () => {
    expect(toCsv(['x'], [['a;b']])).toBe('﻿x\r\n"a;b"\r\n')
    expect(toCsv(['x'], [['a\nb']])).toBe('﻿x\r\n"a\nb"\r\n')
    expect(toCsv(['x'], [['a\rb']])).toBe('﻿x\r\n"a\rb"\r\n')
  })

  it('raddoppia le virgolette dentro una cella', () => {
    expect(toCsv(['x'], [['dice "ciao"']])).toBe('﻿x\r\n"dice ""ciao"""\r\n')
  })

  it('non mette fra virgolette la virgola: in questo dialetto è il separatore decimale', () => {
    expect(toCsv(['x'], [['Roma, Via 1']])).toBe('﻿x\r\nRoma, Via 1\r\n')
  })

  it('un testo ostile — separatore, virgolette e a capo insieme — si rilegge identico', () => {
    const hostile = 'Consegna "urgente"; chiedere di Luca\nsecondo piano'
    expect(roundTrip(hostile)).toBe(hostile)
    expect(roundTrip('Caffè Perché — 🚚')).toBe('Caffè Perché — 🚚')
  })

  it('una riga con una cella vuota e una nulla ha due celle vuote, non una sola', () => {
    expect(readCsv(toCsv(['a', 'b', 'c'], [[null, undefined, 'x']]))[1]).toEqual(['', '', 'x'])
  })
})

describe('toCsv — le formule', () => {
  it.each(['=SOMMA(A1:A9)', '+39 0444 123456', '-1+1', '@cmd', '\tx', '\rx'])(
    'neutralizza «%s» con un apostrofo iniziale',
    (text) => {
      expect(roundTrip(text)).toBe(`'${text}`)
    },
  )

  it('neutralizza anche una formula preceduta da spazi', () => {
    expect(roundTrip('  =1+1')).toBe("'  =1+1")
  })

  it('non tocca un testo che contiene quei caratteri ma non comincia con loro', () => {
    expect(roundTrip('Via Roma 1 = casa')).toBe('Via Roma 1 = casa')
    expect(roundTrip('a-b+c@d')).toBe('a-b+c@d')
  })

  it('una formula con un a capo dentro resta neutralizzata e fra virgolette', () => {
    expect(readCsv(toCsv(['x'], [['=1+1\nsecondo']]))[1][0]).toBe("'=1+1\nsecondo")
  })

  it('i numeri NON si neutralizzano: un importo negativo resta un numero', () => {
    expect(toCsv(['x'], [[csvNum(-5.5, 2)]])).toBe('﻿x\r\n-5,50\r\n')
    // ... mentre lo stesso testo digitato come stringa è una formula potenziale.
    expect(roundTrip('-5,50')).toBe("'-5,50")
  })

  it("anche l'intestazione passa dalle stesse regole", () => {
    expect(readCsv(toCsv(['=x'], []))[0]).toEqual(["'=x"])
  })
})

describe('toCsv — i numeri', () => {
  it('la locale che questo modulo presuppone: il punto delle migliaia e la virgola dei decimali', () => {
    // Se un motore cambiasse la locale it-IT, togliere i «.» cancellerebbe la virgola decimale: questo
    // test lo fa vedere subito invece di far sparire i decimali in ogni CSV.
    expect(num(12345.6, 1)).toBe('12.345,6')
  })

  it('scrive la virgola decimale e nessun raggruppamento', () => {
    expect(toCsv(['x'], [[csvNum(12345.6, 1)]])).toBe('﻿x\r\n12345,6\r\n')
    expect(toCsv(['x'], [[csvNum(1234567.891, 2)]])).toBe('﻿x\r\n1234567,89\r\n')
    expect(toCsv(['x'], [[csvNum(4.2, 3)]])).toBe('﻿x\r\n4,200\r\n')
  })

  it('un intero ha zero decimali', () => {
    expect(toCsv(['x'], [[csvNum(620)]])).toBe('﻿x\r\n620\r\n')
  })

  it('uno zero ottenuto arrotondando è «0,00», non «-0,00»', () => {
    expect(toCsv(['x'], [[csvNum(-0.004, 2)]])).toBe('﻿x\r\n0,00\r\n')
    expect(toCsv(['x'], [[csvNum(-0, 2)]])).toBe('﻿x\r\n0,00\r\n')
    expect(toCsv(['x'], [[csvNum(-0.006, 2)]])).toBe('﻿x\r\n-0,01\r\n')
  })

  it('un numero non finito è una cella vuota: «non lo so» non è zero', () => {
    expect(toCsv(['x'], [[csvNum(Number.NaN)], [csvNum(Number.POSITIVE_INFINITY)]])).toBe(
      '﻿x\r\n\r\n\r\n',
    )
  })
})

describe('csvQuantity', () => {
  it('usa il minimo di decimali che rappresentano il valore, fino al massimo', () => {
    expect(csvQuantity(620, 1)).toEqual(csvNum(620, 0))
    expect(csvQuantity(4.2, 2)).toEqual(csvNum(4.2, 1))
    expect(csvQuantity(0.125, 2)).toEqual(csvNum(0.125, 2))
    expect(csvQuantity(7.5, 1)).toEqual(csvNum(7.5, 1))
  })
})

describe('toCsv — le formule: altri prefissi', () => {
  it('neutralizza una formula dopo un a capo e dopo uno spazio non separabile', () => {
    expect(roundTrip('\n=1+1')).toBe("'\n=1+1")
    expect(roundTrip('\u00A0=1+1')).toBe("'\u00A0=1+1")
  })

  it('il BOM è davvero il carattere U+FEFF, e non una stringa vuota che i test non vedrebbero', () => {
    // Un editor che toglie un carattere invisibile da una costante lascerebbe `CSV_BOM = ''` e i
    // test sopra verdi: il confronto con la stessa costante non lo scoprirebbe.
    expect(CSV_BOM.length).toBe(1)
    expect(CSV_BOM.charCodeAt(0)).toBe(0xfeff)
  })
})
