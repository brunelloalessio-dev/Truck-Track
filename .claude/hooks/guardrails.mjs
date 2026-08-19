#!/usr/bin/env node
// Hook PostToolUse (Edit|Write) — Truck Track.
//
// **Le regole non stanno qui.** Stanno in `scripts/guardrails.mjs`, che è anche ciò che gira con
// `npm run guardrails`. Finché ce n'erano due copie divergevano senza dirlo: l'hook trattava H5
// come avviso mentre `CLAUDE.md` lo dichiara bloccante, e nessuno dei due file sapeva di sbagliare.
// Il perché sta in D36.
//
// Due controlli, e sono due perché guardano cose diverse:
//   - sul **testo appena scritto**, così il codice preesistente non fa scattare l'allarme a ogni
//     modifica di un file che è già in quello stato;
//   - sul **file a disco**, per H3, che è un conteggio di righe e non una regola ambigua. L'hook
//     gira dopo la scrittura, quindi il file che legge è quello definitivo: il conteggio è esatto.
//
// Fail-open dichiarato: qualsiasi errore interno esce 0. Un hook che rompe il lavoro perché ha
// sbagliato a leggere il proprio input è peggio di un hook assente.
import { fileURLToPath } from 'node:url'

let raw = ''
process.stdin.on('data', (chunk) => (raw += chunk))
process.stdin.on('end', async () => {
  try {
    const { tool_input: input = {} } = JSON.parse(raw)
    const file = input.file_path || ''
    if (!/\/src\/.*\.tsx?$/.test(file)) process.exit(0)

    const rules = await import(
      fileURLToPath(new URL('../../scripts/guardrails.mjs', import.meta.url))
    )

    const { blocking, warnings } = rules.checkText(file, input.new_string ?? input.content ?? '')

    // H3 si misura sul file intero, sempre. Oggi i file oltre le 350 righe sono **zero** — il più
    // lungo ne ha 349 — quindi ogni scatto è una violazione nuova e non un rimprovero al passato.
    // Il messaggio esce comunque **dopo** la scrittura: non la annulla, dice che ora va spezzata.
    const tooLong = rules.checkFileLength(file)
    if (tooLong) blocking.push(tooLong)

    if (blocking.length) {
      console.error('Guardrail Truck Track — violazioni bloccanti:\n- ' + blocking.join('\n- '))
      process.exit(2)
    }
    if (warnings.length) console.log('Guardrail — avvisi:\n- ' + warnings.join('\n- '))
  } catch {
    // fail-open volutamente silenzioso
  }
  process.exit(0)
})
// H2 (un componente per file) resta al `critic`, e il numero che lo giustifica sta in testa a
// `scripts/guardrails.mjs`: 12 falsi positivi su 140 file con la regex ingenua.
//
// Quello che l'hook **non** può vedere, e va saputo: `prettier --write` passa da Bash, non da
// Edit o Write. D17 registra che il formattatore ha portato `seed.ts` da 321 a 429 righe da solo,
// quindi H3 va rimisurato dopo la formattazione — è un passo di `npm run verify`.
