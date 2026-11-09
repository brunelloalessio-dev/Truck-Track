#!/usr/bin/env node
// I guardrail di Truck Track, misurati sul repository.
//
// Questo file è **l'unica implementazione** delle regole HARD di CLAUDE.md. Lo importano due
// chiamanti che finora ne avevano due copie divergenti:
//
//   - `.claude/hooks/guardrails.mjs`, che controlla il testo appena scritto mentre lo si scrive;
//   - `npm run guardrails`, che misura tutto `src/` e `electron/` e produce i numeri della tabella
//     «Stato attuale del codice, misurato» del piano di lavoro.
//
// Il motivo per cui è uno solo sta in D36: finché erano due, l'hook trattava H5 come avviso
// mentre CLAUDE.md lo dichiara bloccante, e nessuno dei due file diceva di sbagliare.
//
// Che cosa NON è qui, e perché — la scelta è misurata, non di comodo:
//   - **H2** (un componente per file) resta al `critic`. Una regex ingenua sulle dichiarazioni
//     che cominciano per maiuscola segnala **12 file su 140**, e sono tutti falsi positivi:
//     `TONES`, `ICONS`, `SIZES` sono costanti, non componenti. Un cancello che grida al lupo
//     dodici volte su dodici non viene più letto.
//   - **H1** c'è, e **blocca**, pur essendo già un errore di `oxlint` (`no-explicit-any`,
//     `ban-ts-comment`). È ridondanza voluta e non una svista: `npm run guardrails` si può lanciare
//     da solo, e l'hook gira mentre si scrive, cioè prima che il linter abbia visto qualcosa. Due
//     reti sulla stessa regola costano una regex; una rete sola lascia scoperta la finestra fra la
//     scrittura e il lint. Il `critic` ha rilevato che il commento diceva il contrario del codice —
//     è stato corretto il commento, perché il comportamento era quello giusto.
//
// **I percorsi si confrontano sempre con `/`.** Su Windows `join` e `relative` producono barre
// rovesce, e un confronto con `'/src/db/'` non riconosce niente: `npm run guardrails` segnalava
// quattro violazioni HARD che non esistevano (`src/db/db.ts`, `src/db/dbUpgrade.test.ts`,
// `src/services/geocoding.ts`, `src/services/routing.ts`) e l'hook non scattava mai. Ogni
// percorso passa da `toPosix` prima di essere confrontato.

import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

export const MAX_LINES = 350

/**
 * Le cartelle di codice che i guardrail sorvegliano. `electron/` c'è dal blocco 11: il guscio
 * desktop è TypeScript come `src/`, e fino a quel momento stava fuori da H1, H3 e H5, controllato a
 * mano. I contatori della tabella del piano («TypeScript in src/», utilità responsive, il file più
 * lungo) restano **solo di `src/`**: sono misure di quella cartella, e sommarci `electron/` le
 * avrebbe cambiate di significato senza che nessuno se ne accorgesse.
 */
export const SCOPES = ['src', 'electron']

/** Percorso con `/` come separatore, qualunque sia il sistema che lo ha prodotto. */
export const toPosix = (path) => path.replaceAll('\\', '/')

/**
 * Le righe si contano come le conta `wc -l`, cioè i ritorni a capo, perché è la convenzione con
 * cui sono scritti tutti i numeri del piano. `split('\n').length` ne darebbe **una in più** per
 * ogni file che finisce con un ritorno a capo — cioè per tutti — e il conteggio del repository
 * sballerebbe di 245 righe senza che nulla lo segnali.
 *
 * Il file **vuoto** è il caso che sfugge, e l'ha trovato il primo test scritto su questa funzione:
 * `''.split('\n')` dà `['']`, cioè lunghezza 1, e senza il caso esplicito un file vuoto varrebbe
 * una riga. Oggi in `src/` non ce ne sono, quindi non avrebbe cambiato nessun numero — ed è
 * esattamente il genere di errore che si scopre solo esercitando la funzione.
 */
export const countLines = (text) =>
  text === '' ? 0 : text.split('\n').length - (text.endsWith('\n') ? 1 : 0)

// Le eccezioni dichiarate. Ognuna cita l'ADR che la motiva e il blocco che la chiuderà: senza
// questo elenco `npm run verify` nascerebbe rosso e resterebbe rosso, e **un cancello sempre
// rosso non è un cancello**. Quando la riga sparisce da qui, lo script torna a sorvegliare.
//
// **Vuoto dal blocco 7**: l'unica eccezione mai dichiarata era H4 su `src/app/data.ts` — D15 —
// e il blocco 7 l'ha chiusa passando ogni lettura dai repository in `src/db/repositories.ts`. I
// due hook con un join a mano che D15 segnalava non esistevano più quando è stato il momento di
// farlo: il codice era già cambiato.
//
// Questo elenco esenta **un file intero** da una regola, ed è uno strumento grosso: va usato solo
// quando non c'è altra via. Per un caso preciso si usa `DECLARED_CALLS`, qui sotto.
export const DECLARED_EXCEPTIONS = []

/**
 * Le chiamate dichiarate: **non il file, la chiamata**. Una voce toglie dal testo i soli frammenti
 * che combaciano con `call` prima che la regola `id` li guardi, e solo nel file `file`. Ogni altra
 * occorrenza resta una violazione, anche nello stesso file: in `electron/protocol.ts` un
 * `fetch('https://…')` o un `net.fetch('https://…')` scatta lo stesso.
 *
 * Una voce nasce da un falso positivo **misurato**, e dice perché lo è. Una chiamata dichiarata
 * non si nasconde: `npm run guardrails` la stampa accanto al conteggio della regola.
 *
 * H5 vieta `fetch(` fuori da `src/services/`, perché ogni chiamata verso un servizio a quota
 * passa da `cache.ts`. In `electron/` non esiste un `services/`, quindi la regola vieta `fetch(`
 * ovunque — e `net.fetch(` in `protocol.ts` ne è il solo falso positivo: legge un file del disco
 * con un indirizzo `file://` (`pathToFileURL`), non chiama nessun servizio.
 * Vedi D41 (il guscio, e lo schema `app://`) e D44 (i guardrail su `electron/`).
 */
export const DECLARED_CALLS = [
  {
    id: 'H5',
    file: 'electron/protocol.ts',
    // Una forma sola: l'indirizzo nasce da `pathToFileURL(…)`, cioè da un percorso del disco. Non si
    // fida del nome di una variabile — `net.fetch(index)` passerebbe anche se `index` diventasse un
    // indirizzo remoto — e per questo `protocol.ts` ha un solo punto, `serveFile`, che la contiene.
    call: /\bnet\.fetch\(\s*pathToFileURL\(/g,
    reason: '`net.fetch` su un indirizzo file:// serve il file del programma, non un servizio',
  },
]

/** `file` combacia con la voce se ne è il percorso, o se ne è un suffisso dopo una `/`. */
const matchesFile = (entryFile, file) => file === entryFile || file.endsWith(`/${entryFile}`)

const isDeclared = (id, file) =>
  DECLARED_EXCEPTIONS.some((item) => item.id === id && item.file === file)

/** Il testo senza i frammenti che le chiamate dichiarate autorizzano per questa regola e questo file. */
function withoutDeclaredCalls(id, file, text) {
  return DECLARED_CALLS.filter((entry) => entry.id === id && matchesFile(entry.file, file)).reduce(
    (rest, entry) => rest.replace(entry.call, ''),
    text,
  )
}

/** Quante chiamate dichiarate ci sono in questo testo, per voce. */
function countDeclaredCalls(file, text) {
  return DECLARED_CALLS.filter((entry) => matchesFile(entry.file, file)).map((entry) => ({
    id: entry.id,
    file: entry.file,
    reason: entry.reason,
    count: (text.match(entry.call) || []).length,
  }))
}

const RULES = {
  // H1 — nessun `any` esplicito né `@ts-ignore` senza commento che ne spieghi il motivo.
  anyType: /(:\s*any\b|\bas\s+any\b|<any>)/,
  tsIgnore: /@ts-ignore\s*$/m,
  // H4 — `dexie` e l'istanza `db` non escono da src/db/. `dexie-react-hooks` è un'altra cosa ed è
  // lecita in `data.ts`: la regex non la prende perché pretende `dexie` attaccato alla virgoletta.
  // Prende `from '…'`, `import '…'` e l'`import('…')` dinamico, che le rotte pigre usano già.
  dexieImport: /(?:from\s+|import\s*\(\s*|import\s+)['"][^'"]*(dexie|\/db\/db)['"]/,
  // H5 — ogni chiamata esterna passa da src/services/cache.ts.
  fetchCall: /\bfetch\s*\(/,
  // H6 — le soglie predefinite di Tailwind sono state tolte dal tema: una `md:` rimasta in giro
  // non genera nulla e non se ne accorge nessuno. Il confine iniziale esclude le sottostringhe
  // (`--shadow-sm:`, `icon-sm`), il seguito le chiavi di oggetto, che Prettier scrive sempre con
  // uno spazio dopo i due punti.
  tailwindBreakpoint: /(?<![\w-])(?:sm|md|lg|xl|2xl):(?=[a-z0-9[])/,
  // S1 — conversione di unità scritta a mano invece che dagli helper di src/lib/format.ts.
  unitConversion: /(\/\s*1000|\*\s*3600|\/\s*3600|\/\s*60)\b/,
}

// I predicati sono ancorati con `(^|/)` e non cercano `/src/db/` con la barra davanti: valgono sia
// per un percorso relativo alla radice (`src/db/db.ts`) sia per uno assoluto o dentro un worktree
// (`C:/…/.claude/worktrees/x/src/db/db.ts`).
const inDb = (file) => /(^|\/)src\/db\//.test(file)
const inServices = (file) => /(^|\/)src\/services\//.test(file)
const inConversionModule = (file) => /(^|\/)src\/(lib|services)\//.test(file)

/** Il file è codice che i guardrail sorvegliano: TypeScript sotto `src/` o `electron/`. */
export const isGuardedFile = (file) => /(^|\/)(src|electron)\/.*\.tsx?$/.test(toPosix(file))

/** H4 su un testo: `dexie` o l'istanza `db` fuori da `src/db/`. */
const hasForbiddenDexie = (file, text) => !inDb(file) && RULES.dexieImport.test(text)

/** H5 su un testo: `fetch(` fuori da `src/services/`, tolte le chiamate dichiarate. */
const hasUndeclaredFetch = (file, text) =>
  !inServices(file) && RULES.fetchCall.test(withoutDeclaredCalls('H5', file, text))

/**
 * Controlla il testo appena scritto. È la forma che serve all'hook: guarda solo ciò che sta
 * entrando nel file, così il codice preesistente non fa scattare l'allarme a ogni modifica.
 */
export function checkText(path, text) {
  const file = toPosix(path)
  const blocking = []
  const warnings = []

  if (RULES.anyType.test(text))
    blocking.push('H1 — `any` esplicito: tipizza, oppure usa `unknown` con narrowing.')
  if (RULES.tsIgnore.test(text))
    blocking.push('H1 — `@ts-ignore` senza commento che ne spieghi il motivo.')
  if (hasForbiddenDexie(file, text))
    blocking.push('H4 — import di Dexie fuori da src/db/: passa dai repository.')
  if (hasUndeclaredFetch(file, text))
    blocking.push(
      'H5 — `fetch` fuori da src/services/: ogni chiamata esterna passa da cache.ts. ' +
        "In electron/ l'unica eccezione dichiarata è `net.fetch` su un file locale (DECLARED_CALLS).",
    )
  if (RULES.tailwindBreakpoint.test(text))
    blocking.push('H6 — soglia di Tailwind: qui esistono solo `tablet:`, `desktop:` e `touch:`.')

  if (!inConversionModule(file) && RULES.unitConversion.test(text))
    warnings.push('S1 — conversione di unità a mano: usa gli helper di src/lib/format.ts.')

  return { blocking, warnings }
}

/**
 * H3, contato sul file a disco e non sul frammento appena scritto. È esatto, non euristico, e
 * l'hook può farlo perché gira **dopo** la scrittura: il file che legge è quello definitivo.
 * Ne segue il limite da conoscere, ed è scritto nel messaggio: la scrittura è già avvenuta, e
 * quello che l'hook può fare è dire che ora il file va spezzato.
 *
 * Vuole il percorso **com'è** (quello con cui si apre il file), non uno normalizzato né uno
 * relativo: un percorso relativo dipenderebbe dalla cartella da cui parte il processo.
 */
export function checkFileLength(file) {
  let lines
  try {
    lines = countLines(readFileSync(file, 'utf8'))
  } catch {
    return null
  }
  if (lines <= MAX_LINES) return null
  return `H3 — ${lines} righe, il massimo è ${MAX_LINES}. Il file è già a disco: va spezzato in sottocomponenti, hook o moduli di utilità.`
}

const SOURCE = /\.tsx?$/

function walk(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) walk(full, out)
    else if (SOURCE.test(name)) out.push(full)
  }
  return out
}

/** Le misure di una cartella: file, righe, e i tre più lunghi. Il percorso è relativo e con `/`. */
function measure(root, scope) {
  const entries = walk(join(root, scope)).map((full) => {
    const text = readFileSync(full, 'utf8')
    return { full, file: toPosix(relative(root, full)), text, lines: countLines(text) }
  })
  return {
    entries,
    files: entries.length,
    lines: entries.reduce((total, entry) => total + entry.lines, 0),
    longest: [...entries]
      .sort((a, b) => b.lines - a.lines)
      .slice(0, 3)
      .map(({ file, lines }) => ({ file, lines })),
  }
}

/**
 * Misura `src/` e `electron/`: è la forma che serve alla riga di comando e alla tabella del piano.
 * I risultati delle regole sono il **totale** dei due perimetri, con il percorso nel messaggio;
 * file, righe, utilità responsive e file più lungo sono solo di `src/`, come la tabella li dichiara.
 */
export function scanRepository(root) {
  const perScope = Object.fromEntries(SCOPES.map((scope) => [scope, measure(root, scope)]))
  const findings = { H1: [], H3: [], H4: [], H5: [], H6: [] }
  const declaredCalls = []

  for (const { entries } of Object.values(perScope)) {
    for (const { file, text, lines } of entries) {
      if (RULES.anyType.test(text) || RULES.tsIgnore.test(text)) findings.H1.push(file)
      if (lines > MAX_LINES) findings.H3.push(`${file} (${lines} righe)`)
      if (hasForbiddenDexie(file, text)) findings.H4.push(file)
      if (hasUndeclaredFetch(file, text)) findings.H5.push(file)
      if (RULES.tailwindBreakpoint.test(text)) findings.H6.push(file)
      declaredCalls.push(...countDeclaredCalls(file, text).filter((item) => item.count > 0))
    }
  }

  const src = perScope.src
  const responsive = src.entries
    .map(({ text }) => text.match(/(?<![\w-])(tablet|desktop|touch):/g) || [])
    .filter((hits) => hits.length > 0)

  return {
    files: src.files,
    lines: src.lines,
    findings,
    declaredCalls,
    responsiveFiles: responsive.length,
    responsiveUtilities: responsive.reduce((total, hits) => total + hits.length, 0),
    longest: src.longest,
    electron: {
      files: perScope.electron.files,
      lines: perScope.electron.lines,
      longest: perScope.electron.longest,
    },
  }
}

function main() {
  const root = process.cwd()
  const report = scanRepository(root)
  const undeclared = []

  console.log(`TypeScript in src/       ${report.lines} righe su ${report.files} file`)
  console.log(
    `Utility responsive       ${report.responsiveUtilities} su ${report.responsiveFiles} file dei ${report.files}`,
  )
  console.log(
    `Il file più lungo        ${report.longest[0].file} (${report.longest[0].lines} righe, il massimo è ${MAX_LINES})`,
  )
  if (report.electron.files > 0) {
    console.log(
      `TypeScript in electron/  ${report.electron.lines} righe su ${report.electron.files} file ` +
        `(il più lungo: ${report.electron.longest[0].file}, ${report.electron.longest[0].lines} righe)`,
    )
  }
  console.log('')

  for (const [id, hits] of Object.entries(report.findings)) {
    const open = hits.filter((hit) => !isDeclared(id, hit.split(' ')[0]))
    undeclared.push(...open.map((hit) => `${id} — ${hit}`))
    const declared = hits.length - open.length
    const fileWide = declared ? ` (${declared} dichiarata in DECLARED_EXCEPTIONS)` : ''
    const calls = report.declaredCalls.filter((item) => item.id === id)
    // Una chiamata dichiarata non si nasconde: si conta e si dice perché è lecita.
    const callsNote = calls.length
      ? ` (${calls.reduce((total, item) => total + item.count, 0)} chiamate dichiarate in DECLARED_CALLS)`
      : ''
    console.log(`${id}  ${hits.length === 0 ? '0' : hits.length}${fileWide}${callsNote}`)
    for (const hit of open) console.log(`    ${hit}`)
    for (const item of calls)
      console.log(`    dichiarata: ${item.file} ×${item.count} — ${item.reason}`)
  }

  console.log('')
  console.log('H2 (un componente per file) non si misura qui: resta al `critic`. Il perché sta in')
  console.log('testa a questo file, con il numero — 12 falsi positivi su 140 file.')

  if (undeclared.length) {
    console.error('')
    console.error(`Violazioni HARD non dichiarate: ${undeclared.length}`)
    process.exit(1)
  }
}

/**
 * «Sono io il programma che gira?» Si confrontano i percorsi **risolti**: `process.argv[1]` è quello
 * scritto da chi ha lanciato il comando, `import.meta.url` quello già risolto da Node. Con una
 * giunzione, un `subst` o una lettera di unità di altra maiuscola i due differiscono, e un confronto
 * diretto farebbe uscire 0 senza stampare niente — un falso verde.
 */
function isMain() {
  try {
    return (
      realpathSync.native(process.argv[1]) === realpathSync.native(fileURLToPath(import.meta.url))
    )
  } catch {
    return false
  }
}

if (isMain()) main()
