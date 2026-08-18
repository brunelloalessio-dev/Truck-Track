#!/usr/bin/env node
// Hook PostToolUse (Edit|Write) — Truck Track.
// Analizza SOLO il testo appena scritto, mai il file intero: così il codice preesistente
// non fa scattare l'allarme a ogni modifica. Fail-open: qualsiasi errore interno esce 0.
let raw = ''
process.stdin.on('data', (c) => (raw += c))
process.stdin.on('end', () => {
  try {
    const { tool_input: t = {} } = JSON.parse(raw)
    const file = t.file_path || ''
    if (!/\/src\/.*\.tsx?$/.test(file)) process.exit(0)
    const text = t.new_string ?? t.content ?? ''

    const blocchi = []
    if (/(:\s*any\b|\bas\s+any\b|<any>)/.test(text))
      blocchi.push('H1 — `any` esplicito: tipizza, oppure usa `unknown` con narrowing.')
    if (/@ts-ignore\s*$/m.test(text))
      blocchi.push('H1 — `@ts-ignore` senza commento che ne spieghi il motivo.')
    if (!/\/src\/db\//.test(file) && /from\s+['"][^'"]*(dexie|\/db\/db)['"]/.test(text))
      blocchi.push(
        'H4 — import di Dexie fuori da src/db/: passa dai repository in src/db/repositories.ts.',
      )
    // H6 — le soglie predefinite di Tailwind sono state rimosse dal tema: una `md:` rimasta in
    // giro non genera nulla e non se ne accorge nessuno. Il confine iniziale esclude le
    // sottostringhe (`--shadow-sm:`, `icon-sm`), il seguito esclude le chiavi di oggetto, che
    // Prettier scrive sempre con uno spazio dopo i due punti (`sm: 'h-8 px-2.5'`).
    if (/(?<![\w-])(?:sm|md|lg|xl|2xl):(?=[a-z0-9[])/.test(text))
      blocchi.push(
        'H6 — soglia responsive predefinita di Tailwind: le soglie del progetto sono `tablet:`, `desktop:` e `touch:`.',
      )

    const avvisi = []
    if (!/\/src\/services\//.test(file) && /\bfetch\s*\(/.test(text))
      avvisi.push(
        'H5 — fetch fuori da src/services/: geocoding, routing e matrice passano da src/services/cache.ts.',
      )
    const moduloDiConversione = /\/src\/(lib|services)\//.test(file)
    if (!moduloDiConversione && /(\/\s*1000|\*\s*3600|\/\s*3600|\/\s*60)\b/.test(text))
      avvisi.push('S1 — conversione di unità a mano: usa gli helper di src/lib/format.ts.')

    if (blocchi.length) {
      console.error('Guardrail Truck Track — violazioni bloccanti:\n- ' + blocchi.join('\n- '))
      process.exit(2)
    }
    if (avvisi.length) console.log('Guardrail — avvisi:\n- ' + avvisi.join('\n- '))
  } catch {
    // fail-open volutamente silenzioso
  }
  process.exit(0)
})
// H2 (un componente per file) e H3 (350 righe) restano al critic: come regex danno troppi falsi positivi.
