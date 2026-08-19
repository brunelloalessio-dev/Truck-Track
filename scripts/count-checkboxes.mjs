#!/usr/bin/env node
// Conta le caselle del piano di lavoro, e confronta il conteggio con quello che i documenti
// dichiarano — l'intestazione di ogni step e la riga corrispondente nello stato globale del
// `README.md`.
//
// **Che cosa fa e che cosa non fa.** Non sa se un `[x]` è meritato: quello si verifica aprendo il
// codice, ed è il metodo di D14 che nessuno script sostituisce. Sa dire se i tre numeri tornano
// fra loro, che è l'errore che il piano ha davvero commesso — tre volte in sette blocchi:
// «le caselle erano 25 e non 24, ricontate», «il contatore diceva 20/22, ma le caselle sono 26»,
// «il contatore diceva 10 qui e 12 nel README, e nessuno dei due tornava».
//
// L'aritmetica è meccanica e ha sbagliato tre volte; il giudizio è umano e non ha sbagliato mai.
// Questo script prende la prima metà e lascia stare la seconda.

import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PLAN = 'docs/work-plan'
const CHECKBOX = /^\s*-\s\[([ x~-])\]/
const STEP_FILE = /^\d\d-.*\.md$/

/** Conta in modo **letterale**: ogni riga che comincia con `- [`, comprese quelle annidate. */
export function countCheckboxes(text) {
  const counts = { done: 0, half: 0, open: 0, withdrawn: 0 }
  for (const line of text.split('\n')) {
    const match = CHECKBOX.exec(line)
    if (!match) continue
    if (match[1] === 'x') counts.done++
    else if (match[1] === '~') counts.half++
    else if (match[1] === '-') counts.withdrawn++
    else counts.open++
  }
  counts.total = counts.done + counts.half + counts.open + counts.withdrawn
  return counts
}

/**
 * Legge i numeri da una riga di stato, in una qualunque delle forme che il piano usa davvero:
 * «18/26 fatti, 4 a metà, 2 rientrati», «15/25, 3 a metà», «34/34», «0/15», «23/24 chiuse, 1
 * rientrata». Se non c'è nessun `N/M` la riga non dichiara contatori, e non c'è niente da
 * confrontare.
 */
export function parseClaim(line) {
  const ratio = /(\d+)\s*\/\s*(\d+)/.exec(line)
  if (!ratio) return null
  const half = /(\d+)\s*a metà/.exec(line)
  const withdrawn = /(\d+)\s*rientrat/.exec(line)
  return {
    done: Number(ratio[1]),
    total: Number(ratio[2]),
    half: half ? Number(half[1]) : 0,
    withdrawn: withdrawn ? Number(withdrawn[1]) : 0,
  }
}

const compare = (claim, counts) =>
  claim.total === counts.total &&
  claim.done === counts.done &&
  claim.half === counts.half &&
  claim.withdrawn === counts.withdrawn

const describe = (n) =>
  `${n.done}/${n.total}${n.half ? `, ${n.half} a metà` : ''}${n.withdrawn ? `, ${n.withdrawn} rientrat${n.withdrawn === 1 ? 'a' : 'e'}` : ''}`

function main() {
  const root = process.cwd()
  const dir = join(root, PLAN)
  const files = readdirSync(dir)
    .filter((name) => STEP_FILE.test(name))
    .sort()
  const readme = readFileSync(join(dir, 'README.md'), 'utf8').split('\n')
  const problems = []
  const totals = { done: 0, half: 0, open: 0, withdrawn: 0, total: 0 }

  for (const name of files) {
    const text = readFileSync(join(dir, name), 'utf8')
    const counts = countCheckboxes(text)

    // L'intestazione dello step: la prima riga di citazione che comincia con «> Stato:».
    const header = text.split('\n').find((line) => line.startsWith('> Stato:'))
    const headerClaim = header ? parseClaim(header) : null

    // La riga dello stato globale che rimanda a questo file.
    const globalLine = readme.find((line) => line.includes(`(${name})`) && CHECKBOX.test(line))
    const globalClaim = globalLine ? parseClaim(globalLine) : null

    /*
     * **Un file a zero caselle si salta solo se non dichiara niente**, e il distinguo l'ha trovato
     * il `critic`: saltare per «zero caselle» sembrava innocuo perché l'unico file senza caselle è
     * l'ADR, che non ha nemmeno un contatore. Ma il giorno in cui le caselle di uno step vero
     * sparissero — un merge, una riformattazione — l'intestazione continuerebbe a dichiarare
     * «18/26» e questo script uscirebbe **verde**. È il falso verde che esiste per escludere.
     */
    if (counts.total === 0 && !headerClaim && !globalClaim) continue
    for (const key of Object.keys(totals)) totals[key] += counts[key]

    const real = describe(counts)
    const ok = []
    if (headerClaim && !compare(headerClaim, counts))
      problems.push(`${name}  intestazione dice «${describe(headerClaim)}», contate ${real}`)
    else if (headerClaim) ok.push('intestazione')
    if (!headerClaim) problems.push(`${name}  l'intestazione non dichiara nessun contatore`)

    if (globalClaim && !compare(globalClaim, counts))
      problems.push(`${name}  README dice «${describe(globalClaim)}», contate ${real}`)
    else if (globalClaim) ok.push('README')
    if (!globalClaim && globalLine) problems.push(`${name}  la riga del README non porta contatori`)
    if (!globalLine) problems.push(`${name}  nessuna riga nello stato globale del README`)

    console.log(`${name.padEnd(30)} ${real.padEnd(34)} ${ok.length === 2 ? '' : '← da correggere'}`)
  }

  console.log('')
  console.log(
    `Totale  ${totals.total} caselle: ${totals.done} fatte, ${totals.half} a metà, ${totals.open} aperte, ${totals.withdrawn} rientrate`,
  )

  if (problems.length) {
    console.error('')
    for (const problem of problems) console.error(problem)
    console.error(`\n${problems.length} disallineamenti fra le caselle e i numeri dichiarati.`)
    process.exit(1)
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
