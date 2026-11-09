import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import {
  checkText,
  countLines,
  DECLARED_CALLS,
  isGuardedFile,
  MAX_LINES,
  scanRepository,
  toPosix,
} from './guardrails.mjs'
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

/*
 * **I percorsi di Windows.** Su Windows `join`, `relative` e il `file_path` che l'hook riceve hanno le
 * barre rovesce, e fino al blocco 10 ogni confronto con `/src/db/` falliva in silenzio: quattro
 * violazioni HARD false su `npm run guardrails`, e un hook che non scattava mai. I casi qui sotto
 * sono quelli — e li esercitano con stringhe di Windows scritte a mano, così passano anche su Linux.
 */
const WIN_ROOT = 'C:\\Users\\x\\Truck-Track'
const WIN_FEATURE = `${WIN_ROOT}\\src\\features\\trips\\Foo.tsx`
const WIN_DB = `${WIN_ROOT}\\src\\db\\db.ts`
const WIN_SERVICES = `${WIN_ROOT}\\src\\services\\geocoding.ts`
// Un worktree: il percorso ha un prefisso in più prima di `electron\`.
const WIN_PROTOCOL = `${WIN_ROOT}\\.claude\\worktrees\\agent-1\\electron\\protocol.ts`
const WIN_ELECTRON_MAIN = `${WIN_ROOT}\\electron\\main.ts`

describe('percorsi di Windows', () => {
  it('toPosix porta le barre rovesce a barre', () => {
    expect(toPosix('C:\\a\\b\\c.ts')).toBe('C:/a/b/c.ts')
    expect(toPosix('src/db/db.ts')).toBe('src/db/db.ts')
  })

  it('H4: l istanza del database è lecita in src\\db e bloccata altrove', () => {
    const testo = "import { db } from './db'\nimport Dexie from 'dexie'"
    expect(checkText(WIN_DB, testo).blocking).toEqual([])
    expect(checkText(WIN_FEATURE, testo).blocking.join(' ')).toContain('H4')
  })

  it('H5: `fetch` è lecito in src\\services e bloccato altrove', () => {
    expect(checkText(WIN_SERVICES, 'await fetch(url)').blocking).toEqual([])
    expect(checkText(WIN_FEATURE, 'await fetch(url)').blocking.join(' ')).toContain('H5')
  })

  it('isGuardedFile guarda src/ ed electron/, con ogni separatore, e nient altro', () => {
    expect(isGuardedFile(WIN_FEATURE)).toBe(true)
    expect(isGuardedFile(WIN_ELECTRON_MAIN)).toBe(true)
    expect(isGuardedFile('/repo/src/features/trips/Foo.tsx')).toBe(true)
    expect(isGuardedFile('src/app/data.ts')).toBe(true)
    expect(isGuardedFile(`${WIN_ROOT}\\scripts\\guardrails.mjs`)).toBe(false)
    expect(isGuardedFile(`${WIN_ROOT}\\docs\\work-plan\\README.md`)).toBe(false)
    expect(isGuardedFile(`${WIN_ROOT}\\src\\index.css`)).toBe(false)
  })
})

describe('electron/ sotto i guardrail', () => {
  it('H1, H4 e H6 si applicano come in src/', () => {
    expect(checkText(WIN_ELECTRON_MAIN, 'const a: any = 1').blocking.join(' ')).toContain('H1')
    expect(
      checkText(WIN_ELECTRON_MAIN, "import { db } from '@/db/db'").blocking.join(' '),
    ).toContain('H4')
    expect(checkText(WIN_ELECTRON_MAIN, 'className="md:flex"').blocking.join(' ')).toContain('H6')
  })

  it('H5: `fetch(` è vietato in electron/, che non ha un services/', () => {
    expect(checkText(WIN_ELECTRON_MAIN, 'await fetch(url)').blocking.join(' ')).toContain('H5')
    expect(checkText(WIN_ELECTRON_MAIN, 'await net.fetch(url)').blocking.join(' ')).toContain('H5')
  })

  it('il falso positivo dichiarato: `net.fetch` su un file locale, in protocol.ts', () => {
    const lecite = [
      'if (await isFile(file)) return net.fetch(pathToFileURL(file).toString())',
      'if (isRouterPath(url.pathname)) return net.fetch(index)',
    ].join('\n')
    expect(checkText(WIN_PROTOCOL, lecite).blocking).toEqual([])
    expect(checkText('electron/protocol.ts', lecite).blocking).toEqual([])
  })

  it('l eccezione è puntuale: ogni altra chiamata in protocol.ts resta una violazione', () => {
    // Un'altra forma di `net.fetch`, un servizio vero, e un `fetch` nudo accanto a uno lecito.
    for (const testo of [
      "return net.fetch('https://example.com/')",
      'return net.fetch(request.url)',
      'return fetch(url)',
      'net.fetch(pathToFileURL(file).toString())\nawait fetch(servizio)',
    ]) {
      expect(checkText(WIN_PROTOCOL, testo).blocking.join(' ')).toContain('H5')
    }
  })

  it('l eccezione non esce da protocol.ts: né in un altro file di electron/ né in src/', () => {
    const lecita = 'return net.fetch(pathToFileURL(file).toString())'
    expect(checkText(WIN_ELECTRON_MAIN, lecita).blocking.join(' ')).toContain('H5')
    expect(checkText(WIN_FEATURE, lecita).blocking.join(' ')).toContain('H5')
  })

  it('ogni chiamata dichiarata dice a che regola e perché', () => {
    expect(DECLARED_CALLS.length).toBeGreaterThan(0)
    for (const voce of DECLARED_CALLS) {
      expect(voce.id).toMatch(/^H\d$/)
      expect(voce.file).toMatch(/^electron\//)
      expect(voce.reason.length).toBeGreaterThan(20)
      expect(voce.call.global).toBe(true)
    }
  })
})

describe('scanRepository', () => {
  const made = []
  afterEach(() => {
    while (made.length) rmSync(made.pop(), { recursive: true, force: true })
  })

  /** Un albero finto, con i separatori di questo sistema: è quello che `join` produce davvero. */
  function tree(files) {
    const root = mkdtempSync(join(tmpdir(), 'tt-guardrails-'))
    made.push(root)
    for (const [name, text] of Object.entries(files)) {
      const full = join(root, ...name.split('/'))
      mkdirSync(dirname(full), { recursive: true })
      writeFileSync(full, text)
    }
    return root
  }

  const PROTOCOL_LECITO = [
    'export function a() { return net.fetch(pathToFileURL(file).toString()) }',
    'export function b() { return net.fetch(index) }',
    '',
  ].join('\n')

  it('riconosce src/db e src/services come casa loro, con i separatori di questo sistema', () => {
    const root = tree({
      'src/db/db.ts': "import Dexie from 'dexie'\n",
      'src/db/dbUpgrade.test.ts': "import { db } from './db'\nimport Dexie from 'dexie'\n",
      'src/services/geocoding.ts': 'export const a = () => fetch(url)\n',
      'src/features/ok.ts': 'export const ok = 1\n',
    })
    const { findings } = scanRepository(root)
    expect(findings).toEqual({ H1: [], H3: [], H4: [], H5: [], H6: [] })
  })

  it('segnala davvero le violazioni, con il percorso relativo e con `/`', () => {
    const root = tree({
      'src/features/x/Bad.tsx': "import Dexie from 'dexie'\nconst a: any = fetch(u)\n",
      'electron/main.ts': 'const a = 1\nawait fetch(u)\nclassName = "md:flex"\n',
      'electron/long.ts': 'x\n'.repeat(351),
    })
    const { findings } = scanRepository(root)
    expect(findings.H1).toEqual(['src/features/x/Bad.tsx'])
    expect(findings.H4).toEqual(['src/features/x/Bad.tsx'])
    expect(findings.H5.sort()).toEqual(['electron/main.ts', 'src/features/x/Bad.tsx'])
    expect(findings.H6).toEqual(['electron/main.ts'])
    expect(findings.H3).toEqual(['electron/long.ts (351 righe)'])
  })

  it('le due `net.fetch` dichiarate non sono violazioni, e si contano', () => {
    const root = tree({ 'electron/protocol.ts': PROTOCOL_LECITO })
    const { findings, declaredCalls } = scanRepository(root)
    expect(findings.H5).toEqual([])
    expect(declaredCalls).toHaveLength(1)
    expect(declaredCalls[0]).toMatchObject({ id: 'H5', file: 'electron/protocol.ts', count: 2 })
  })

  it('la dichiarazione non copre il file intero: un `net.fetch` verso un servizio resta rosso', () => {
    // Il buco che un'eccezione a livello di file lascerebbe: `main()` la ignorerebbe tutta.
    const root = tree({
      'electron/protocol.ts': `${PROTOCOL_LECITO}export const c = () => net.fetch('https://x.it/')\n`,
    })
    expect(scanRepository(root).findings.H5).toEqual(['electron/protocol.ts'])
  })

  it('tollera una cartella assente', () => {
    const root = tree({ 'src/a.ts': 'export const a = 1\n' })
    expect(scanRepository(root).electron).toMatchObject({ files: 0, lines: 0 })
  })

  it('i contatori della tabella del piano restano solo di src/', () => {
    const root = tree({
      'src/a.ts': 'a\nb\n',
      'src/b.tsx': 'className="tablet:flex"\n',
      'electron/big.ts': 'x\n'.repeat(100),
    })
    const report = scanRepository(root)
    expect(report.files).toBe(2)
    expect(report.lines).toBe(3)
    expect(report.longest[0].file).toBe('src/a.ts')
    expect(report.responsiveUtilities).toBe(1)
    expect(report.electron).toMatchObject({ files: 1, lines: 100 })
  })

  it('sul repository vero: zero violazioni, e le due `net.fetch` di protocol.ts dichiarate', () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), '..')
    const { findings, declaredCalls, electron } = scanRepository(root)
    expect(findings).toEqual({ H1: [], H3: [], H4: [], H5: [], H6: [] })
    expect(declaredCalls.map(({ id, file, count }) => ({ id, file, count }))).toEqual([
      { id: 'H5', file: 'electron/protocol.ts', count: 2 },
    ])
    expect(electron.files).toBeGreaterThan(0)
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
