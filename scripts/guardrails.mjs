#!/usr/bin/env node
// I guardrail di Truck Track, misurati sul repository.
//
// Questo file è **l'unica implementazione** delle regole HARD di CLAUDE.md. Lo importano due
// chiamanti che finora ne avevano due copie divergenti:
//
//   - `.claude/hooks/guardrails.mjs`, che controlla il testo appena scritto mentre lo si scrive;
//   - `npm run guardrails`, che misura tutto `src/` e produce i numeri della tabella «Stato
//     attuale del codice, misurato» del piano di lavoro.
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

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const MAX_LINES = 350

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
export const DECLARED_EXCEPTIONS = []

const isDeclared = (id, file) =>
  DECLARED_EXCEPTIONS.some((item) => item.id === id && item.file === file)

const RULES = {
  // H1 — nessun `any` esplicito né `@ts-ignore` senza commento che ne spieghi il motivo.
  anyType: /(:\s*any\b|\bas\s+any\b|<any>)/,
  tsIgnore: /@ts-ignore\s*$/m,
  // H4 — `dexie` e l'istanza `db` non escono da src/db/. `dexie-react-hooks` è un'altra cosa ed è
  // lecita in `data.ts`: la regex non la prende perché pretende `dexie` attaccato alla virgoletta.
  dexieImport: /from\s+['"][^'"]*(dexie|\/db\/db)['"]/,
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

const inDb = (file) => file.includes('/src/db/')
const inServices = (file) => file.includes('/src/services/')
const inConversionModule = (file) => /\/src\/(lib|services)\//.test(file)

/**
 * Controlla il testo appena scritto. È la forma che serve all'hook: guarda solo ciò che sta
 * entrando nel file, così il codice preesistente non fa scattare l'allarme a ogni modifica.
 */
export function checkText(file, text) {
  const blocking = []
  const warnings = []

  if (RULES.anyType.test(text))
    blocking.push('H1 — `any` esplicito: tipizza, oppure usa `unknown` con narrowing.')
  if (RULES.tsIgnore.test(text))
    blocking.push('H1 — `@ts-ignore` senza commento che ne spieghi il motivo.')
  if (!inDb(file) && RULES.dexieImport.test(text))
    blocking.push('H4 — import di Dexie fuori da src/db/: passa dai repository.')
  if (!inServices(file) && RULES.fetchCall.test(text))
    blocking.push('H5 — `fetch` fuori da src/services/: ogni chiamata esterna passa da cache.ts.')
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
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) walk(full, out)
    else if (SOURCE.test(name)) out.push(full)
  }
  return out
}

/** Misura tutto `src/`: è la forma che serve alla riga di comando e alla tabella del piano. */
export function scanRepository(root) {
  const files = walk(join(root, 'src'))
  const findings = { H1: [], H3: [], H4: [], H5: [], H6: [] }
  let lines = 0

  for (const full of files) {
    const file = relative(root, full).split(sep).join('/')
    const text = readFileSync(full, 'utf8')
    const count = countLines(text)
    lines += count

    if (RULES.anyType.test(text) || RULES.tsIgnore.test(text)) findings.H1.push(file)
    if (count > MAX_LINES) findings.H3.push(`${file} (${count} righe)`)
    if (!inDb(full) && RULES.dexieImport.test(text)) findings.H4.push(file)
    if (!inServices(full) && RULES.fetchCall.test(text)) findings.H5.push(file)
    if (RULES.tailwindBreakpoint.test(text)) findings.H6.push(file)
  }

  const responsive = files
    .map((full) => readFileSync(full, 'utf8').match(/(?<![\w-])(tablet|desktop|touch):/g) || [])
    .filter((hits) => hits.length > 0)

  return {
    files: files.length,
    lines,
    findings,
    responsiveFiles: responsive.length,
    responsiveUtilities: responsive.reduce((total, hits) => total + hits.length, 0),
    longest: files
      .map((full) => ({
        file: relative(root, full).split(sep).join('/'),
        lines: countLines(readFileSync(full, 'utf8')),
      }))
      .sort((a, b) => b.lines - a.lines)
      .slice(0, 3),
  }
}

function main() {
  const root = process.cwd()
  const report = scanRepository(root)
  const undeclared = []

  console.log(`TypeScript in src/   ${report.lines} righe su ${report.files} file`)
  console.log(
    `Utility responsive   ${report.responsiveUtilities} su ${report.responsiveFiles} file dei ${report.files}`,
  )
  console.log(
    `Il file più lungo    ${report.longest[0].file} (${report.longest[0].lines} righe, il massimo è ${MAX_LINES})`,
  )
  console.log('')

  for (const [id, hits] of Object.entries(report.findings)) {
    const open = hits.filter((hit) => !isDeclared(id, hit.split(' ')[0]))
    undeclared.push(...open.map((hit) => `${id} — ${hit}`))
    const declared = hits.length - open.length
    const suffix = declared ? ` (${declared} dichiarata in DECLARED_EXCEPTIONS)` : ''
    console.log(`${id}  ${hits.length === 0 ? '0' : hits.length}${suffix}`)
    for (const hit of open) console.log(`    ${hit}`)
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

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
