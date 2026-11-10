---
name: run-wave
description: Coordina un'ondata di piste parallele di Truck Track, in worktree separati — budget d'uso, brief, integrazione, pulizia. Da usare quando si lanciano due o più agenti che scrivono codice, o quando il committente dice «ondata», «piste» o «lavoriamo in parallelo».
---

# Coordinare un'ondata di piste

La sequenza di D46 e delle due ondate del blocco 10. Prima stava solo come prompt in
`RIPRENDI-QUI.md` ed è stata ricostruita a memoria ogni volta. **Quello che non si ricostruisce a
memoria sono i numeri e le trappole**, e stanno qui.

## 1 · Il budget, prima di lanciare

Rileggi l'uso con `get_usage` **a ogni rapporto**. Soglie: **85% se ne parla, 95% si ferma tutto**.
Misurato nel blocco 10 (piano Pro, finestra da 5 ore):

| Pista                                      | Token dell'agente | Punti della finestra |
| ------------------------------------------ | ----------------- | -------------------- |
| A2 e B2 insieme, con supervisor e `critic` | 323.000 + 410.000 | circa **38**         |
| A3, due lavori stretti con i file elencati | 188.000           | circa 10             |
| D1, sostituzione di testi, effort basso    | 104.000           | circa 4              |

**Il costo lo decide quanto è stretto il brief**, non quanto è grande il risultato. Con 20 punti
liberi si lancia una pista stretta, non due larghe. Un agente Haiku su un lavoro meccanico costa circa
2 punti.

## 2 · Prima di scrivere un brief

1. `npm run verify` verde su `main`, **senza pipe**: redirigi su un file nello scratchpad e leggi l'esito.
   Se `format:check` è rosso su tutti i file, il checkout è CRLF: `git ls-files --eol` dice `w/crlf`, e la
   cura è `git rm --cached -r -q . && git reset --hard` **a albero pulito**, che lancia il committente
   o autorizza per iscritto.
2. **Il `supervisor` valida il piano**, con i file citati, **prima** di far partire qualunque pista. Nella
   seconda ondata ha trovato il buco più grosso di B2 (nessuna casella creava un vettore: la schermata sarebbe
   nata vuota) e ha deciso chi possiede quali file.
3. **Un file lo tocca una pista sola.** Il `supervisor` assegna file per file; l'altra pista aspetta il merge.
4. **Le decisioni che il `supervisor` lascia aperte le chiudi tu nel brief**, e le scrivi lì. Un agente che
   le trova aperte le chiude a caso.

## 3 · Il brief di una pista

Deve contenere, e le trappole sono tutte già costate un giro:

- **Da quale commit partire**: `git merge --ff-only main` come primo comando. Un worktree può nascere da un
  commit vecchio — A3 partiva da `2572772`, senza il codice che doveva modificare.
- **Un nome di branch** e che **non si fa push né merge né installatore**.
- **`npm ci` nel worktree. Mai una junction su `node_modules`**: un `npm install` dentro il collegamento
  modificherebbe l'installazione del checkout principale, e tre cartelle residue erano proprio collegamenti.
- **I file posseduti e quelli vietati**, per nome. I documenti condivisi (`README.md` del piano, `storia.md`,
  `RIPRENDI-QUI.md`, `00-decisioni-tecniche.md`, `CLAUDE.md`) **li scrive solo il coordinatore**; la pista
  aggiorna le caselle del proprio step e **propone nel rapporto** il testo dell'ADR, col numero riservato.
- **Commit a ogni blocco coerente**, anche `WIP:`: un agente fermato non perde i file.
- **Le prove nel browser**: `preview_start` serve il checkout principale, non il worktree; la pista avvia un
  proprio Vite su un'altra porta e **lo ferma a fine lavoro**, controllando la riga di comando del processo.
- **`critic` obbligatorio** se tocca `src/db/`, `src/services/cache.ts`, un calcolo di costi o
  l'ottimizzazione; **H2 (un componente per file) si controlla solo lì**, nessuno strumento la misura.
- **Il rapporto**: commit, file, caselle e contatori nuovi, esito di `verify`, **che cosa non è verificato**,
  difetti, testo proposto per l'ADR. Lunghezza massima dichiarata.
- La riga finale dei commit: `Co-Authored-By: …` come da attribuzione della sessione.

## 4 · Integrare: una pista per volta

- **Prima la pista che tocca `src/db/`**, poi quella che tocca più pagine. `git merge --no-ff`.
- **Dopo ogni merge**: `npx tsc -b`, `npx vitest run`, `npx oxlint`, `npm run guardrails`, `npm run checkboxes`.
  I difetti veri emergono dalla composizione, non dentro una pista (D44).
- **Se il merge porta una dipendenza nuova, `node_modules` di `main` non la ha**: `npm install` prima dei
  controlli, o i test falliscono per un modulo mancante.
- **Un rapporto non è una prova.** D1 ha scritto «le frasi del browser sono identiche» dichiarando di non averle
  confrontate: l'ho verificato con uno script che estrae le stringhe dal commit vecchio e le cerca nel nuovo
  (13 su 13). Ogni affermazione «invariato» o «identico» si controlla contro `main`.
- **Il disallineamento `checkboxes` dopo un merge è atteso**: il README del piano è del coordinatore.

## 5 · Pulire, e solo dopo

Per ogni branch e worktree, **in quest'ordine, e se un controllo fallisce non si cancella**:

1. `git rev-list --count main..<branch>` deve dare **0**, e `git -C <worktree> status --porcelain` nessuna riga.
2. **Nessun processo tiene la cartella**: `Get-CimInstance Win32_Process` con `CommandLine -like '*<nome>*'`. Un
   `vite` lasciato acceso blocca i `.node` nativi e `Remove-Item` fallisce. Si ferma solo dopo aver letto la
   riga di comando e controllato che sia quello della pista.
3. **`node_modules` non deve essere una junction** (`(Get-Item …\node_modules -Force).LinkType`). Se lo è si
   toglie **come collegamento** (`cmd /c rmdir <percorso>`), mai `Remove-Item -Recurse`: seguirebbe il collegamento
   e cancellerebbe l'installazione di `main`. Dopo, `Test-Path node_modules\.bin` in `main`.
4. `git worktree unlock` (i worktree degli agenti nascono bloccati), `git worktree remove --force`, poi
   `git branch -d` — **`-d`, non `-D`**: rifiuta un branch non integrato, ed è la rete di sicurezza.
   I branch `worktree-agent-<id>` sono quelli che l'harness crea: spariscono insieme.
5. Una cartella residua in `.claude/worktrees/` **non registrata in git** è un avanzo: ricontrolla i punti 2 e 3
   prima di cancellarla.
6. **Il remoto**: si cancella solo un branch con `git rev-list --count origin/main..origin/<branch>` uguale a 0,
   **dopo** il push di `main`, e solo se il committente l'ha chiesto. `git push origin main` è pubblicare:
   anche quello si fa solo su richiesta.

## 6 · Chiudere l'ondata

Non è un blocco chiuso, quindi non si lancia `close-block` per intero. Il coordinatore scrive, in
quest'ordine: gli ADR proposti dalle piste (numeri riservati nel prompt), la riga di **changelog**, la sezione
in cima a `storia.md` — con **i difetti trovati misurando**, e il costo in token — le righe del README
(step, misure, «cosa manca», «prossima cosa») con **i numeri riletti da `verify` e `checkboxes`, non trascritti**,
e `RIPRENDI-QUI.md`: debiti chiusi cancellati, decisioni aperte, e **il prompt della prossima ondata** con i
numeri di ADR già riservati. Poi `npx prettier --write` sui soli file toccati e `npm run verify` finale.
