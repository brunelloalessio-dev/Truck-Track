import { describe, expect, it } from 'vitest'
import { checkText, countLines, MAX_LINES } from './guardrails.mjs'
import { countCheckboxes, parseClaim } from './count-checkboxes.mjs'

/*
 * Questi due script esistono per **non far mentire i numeri del piano**, e fino a ieri le loro
 * regex erano verificate leggendole. Il `critic` l'ha rilevato: una regola sorvegliata da una regex
 * che nessuno esercita è una regola sorvegliata da una speranza.
 *
 * I casi qui sotto sono quelli che hanno già prodotto un difetto o che lo produrrebbero:
 * `dexie-react-hooks` che deve passare mentre `@/db/db` no, le chiavi di oggetto che Prettier
 * scrive con lo spazio, i token d'ombra che assomigliano a una soglia, e il conteggio delle righe
 * che sballava di uno per ogni file.
 */

const FILE = '/repo/src/features/trips/Foo.tsx'

describe('checkText — H1', () => {
  it('blocca un `any` esplicito nelle sue tre forme', () => {
    for (const testo of ['const a: any = 1', 'x as any', 'foo<any>()']) {
      expect(checkText(FILE, testo).blocking.join(' ')).toContain('H1')
    }
  })

  it('non blocca una parola che contiene «any»', () => {
    expect(checkText(FILE, 'const company = many(items)').blocking).toEqual([])
  })
})

describe('checkText — H4', () => {
  it('blocca l istanza del database fuori da src/db/', () => {
    expect(checkText(FILE, "import { db } from '@/db/db'").blocking.join(' ')).toContain('H4')
  })

  it('lascia passare `dexie-react-hooks`, che è la libreria di reattività e non l istanza', () => {
    // È la distinzione di D15: `dexie-react-hooks` resta lecita in `data.ts`, l'istanza `db` no.
    const testo = "import { useLiveQuery } from 'dexie-react-hooks'"
    expect(checkText('/repo/src/app/data.ts', testo).blocking).toEqual([])
  })

  it('lascia passare l istanza dentro src/db/, che è casa sua', () => {
    expect(checkText('/repo/src/db/repositories.ts', "import { db } from './db'").blocking).toEqual(
      [],
    )
  })
})

describe('checkText — H5', () => {
  it('blocca un `fetch` fuori da src/services/', () => {
    expect(checkText(FILE, 'await fetch(url)').blocking.join(' ')).toContain('H5')
  })

  it('lascia passare un `fetch` dentro src/services/', () => {
    expect(checkText('/repo/src/services/geocoding.ts', 'await fetch(url)').blocking).toEqual([])
  })
})

describe('checkText — H6', () => {
  it('blocca una soglia predefinita di Tailwind', () => {
    expect(checkText(FILE, 'className="md:flex lg:gap-2"').blocking.join(' ')).toContain('H6')
  })

  it('non scatta su un token d ombra, che contiene la stessa sottostringa', () => {
    expect(checkText(FILE, 'shadow-[var(--shadow-sm)]').blocking).toEqual([])
  })

  it('non scatta su una chiave di oggetto, che Prettier scrive con uno spazio dopo i due punti', () => {
    expect(checkText(FILE, "  sm: 'h-8 px-2.5',").blocking).toEqual([])
  })

  it('non scatta sulle soglie del progetto', () => {
    expect(
      checkText(FILE, 'className="tablet:flex desktop:gap-2 touch:min-h-11"').blocking,
    ).toEqual([])
  })
})

describe('countLines', () => {
  it('conta i ritorni a capo come `wc -l`, non i pezzi dello split', () => {
    // Senza questa regola il conteggio del repository sballava di una riga per file: 245 in tutto.
    expect(countLines('a\nb\nc\n')).toBe(3)
    expect(countLines('a\nb\nc')).toBe(3)
    expect(countLines('')).toBe(0)
  })

  it('la soglia di H3 è quella dichiarata', () => {
    expect(MAX_LINES).toBe(350)
  })
})

describe('countCheckboxes', () => {
  it('conta in modo letterale, comprese le caselle annidate', () => {
    const testo = [
      '- [x] fatta',
      '  - [~] annidata a metà',
      '- [ ] aperta',
      '- [-] rientrata',
    ].join('\n')
    expect(countCheckboxes(testo)).toEqual({ done: 1, half: 1, open: 1, withdrawn: 1, total: 4 })
  })

  it('non conta una riga che parla di caselle senza esserlo', () => {
    expect(countCheckboxes('Il simbolo `[x]` vuol dire completato').total).toBe(0)
  })
})

describe('parseClaim', () => {
  it('legge tutte le forme che il piano usa davvero', () => {
    expect(parseClaim('> Stato: **[~] In corso — 18/26 fatti, 4 a metà, 2 rientrate**')).toEqual({
      done: 18,
      total: 26,
      half: 4,
      withdrawn: 2,
    })
    expect(parseClaim('· _14/25, 4 a metà_ ·')).toEqual({
      done: 14,
      total: 25,
      half: 4,
      withdrawn: 0,
    })
    expect(parseClaim('· _34/34_ · **chiuso**')).toEqual({
      done: 34,
      total: 34,
      half: 0,
      withdrawn: 0,
    })
    expect(parseClaim('· _23/24 chiuse, 1 rientrata_ ·')).toEqual({
      done: 23,
      total: 24,
      half: 0,
      withdrawn: 1,
    })
  })

  it('restituisce null quando la riga non dichiara contatori', () => {
    expect(parseClaim('> Stato: **[x] Completato** · Taglia: **L**')).toBeNull()
  })
})
