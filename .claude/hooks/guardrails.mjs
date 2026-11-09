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
// **Su Windows il hook non ha mai funzionato**, per due difetti che si coprivano a vicenda — misurato
// con un test che lo lancia davvero (`scripts/guardrailsHook.test.mjs`):
//   1. il percorso arriva con le barre rovesce (`C:\…\src\features\X.tsx`) e la guardia cercava
//      `/src/`, quindi non scattava mai. `isGuardedFile` e `checkText` normalizzano da sé, e la
//      guardia copre `src/` e `electron/`. Il file a disco si apre invece col percorso **com'è**;
//   2. `import()` di un percorso di sistema fallisce su Windows (`ERR_UNSUPPORTED_ESM_URL_SCHEME`),
//      e il fail-open qui sotto lo trasformava in un'uscita 0 senza una parola.
//
// Fail-open dichiarato: qualsiasi errore interno esce 0. Un hook che rompe il lavoro perché ha
// sbagliato a leggere il proprio input è peggio di un hook assente.
let raw = ''
process.stdin.on('data', (chunk) => (raw += chunk))
process.stdin.on('end', async () => {
  try {
    const { tool_input: input = {} } = JSON.parse(raw)
    const file = input.file_path || ''

    // `import()` vuole un URL, non un percorso di sistema: su Windows `C:\…` è letto come uno
    // schema `c:` e fallisce con ERR_UNSUPPORTED_ESM_URL_SCHEME — il secondo difetto del hook su
    // Windows, e il fail-open lo nascondeva allo stesso modo del primo.
    const rules = await import(new URL('../../scripts/guardrails.mjs', import.meta.url).href)
    if (!rules.isGuardedFile(file)) process.exit(0)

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
