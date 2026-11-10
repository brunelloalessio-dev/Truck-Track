---
name: close-block
description: Chiude un blocco di lavoro di Truck Track — verifica meccanica, caselle e contatori, stato globale, ADR, storia, RIPRENDI-QUI e prompt del blocco successivo. Da usare quando il lavoro di un blocco è finito, prima di considerarlo chiuso.
---

# Chiudere un blocco

**Se non stai chiudendo un blocco ma un'ondata di piste** (il blocco 10 ne ha avute due e non è chiuso),
la sequenza breve è in `run-wave` §6: questa è per quando le caselle del blocco sono davvero finite.

La stessa sequenza, **otto volte in due giorni**. Ogni volta ricostruita a memoria, e ogni volta con
qualche numero trascritto a mano.

**Che cosa è andato storto quando questa sequenza non era scritta**, perché è la ragione per cui ora
lo è:

- Per un blocco intero il piano ha creduto «108 test verdi su 4 file». Erano **54 su 2**, contati due
  volte: `vite.config.ts` non aveva un perimetro e Vitest raccoglieva anche `.claude/worktrees/`.
  Il numero era verde, quindi nessuno l'ha rimesso in dubbio.
- I contatori delle caselle sono stati corretti **tre volte**: «le caselle erano 25 e non 24»,
  «il contatore diceva 20/22, ma le caselle sono 26», «diceva 10 qui e 12 nel README, e nessuno dei
  due tornava».
- Il 19 agosto, rileggendo, **quattro numeri su sei** erano già divergenti fra `README.md` e
  `RIPRENDI-QUI.md`: test, righe, file, e un errore di lint che era stato corretto e continuava a
  comparire fra i debiti aperti.

L'aritmetica ha sbagliato ogni volta che è stata fatta a mano; il giudizio non ha sbagliato mai.
Questa skill toglie l'aritmetica di mezzo e lascia intatto il giudizio.

## 1 · La verifica meccanica

```bash
npm run verify
```

Incatena `tsc -b`, `vitest run`, `oxlint`, `prettier --check` e `npm run guardrails`, e si ferma al
primo che fallisce.

**Non pipare mai un comando di verifica in `tail`, `head` o `grep`**: l'esito osservato diventa
quello della pipe e un passo fallito passa per verde. È una regola già attiva —
`docs/regole-codice.md`, _Disciplina operativa dell'agente_ §1 — ed è un caso misurato, non teorico.

**L'ordine conta:** `guardrails` gira **dopo** la formattazione. D17 registra che Prettier da solo ha
portato `src/db/seed.ts` da 321 a 429 righe: il formattatore può violare H3, e l'hook non lo vede
perché passa da Bash e non da Edit.

## 2 · Le caselle

```bash
npm run checkboxes
```

Conta le caselle di ogni step in modo **letterale** e le confronta con l'intestazione del file e con
la riga corrispondente nello stato globale del `README.md`. Esce diverso da zero se i tre numeri non
tornano.

Lo script **non sa se un `[x]` è meritato**: quello si verifica aprendo il codice, ed è il metodo di
[D14](../../../docs/work-plan/00-decisioni-tecniche.md). Alla chiusura di un blocco si rileggono
contro il codice **le caselle che il blocco ha toccato**; la rilettura di tutte è un lavoro a sé, ed
è stato fatto due volte — il 18 agosto e nel blocco 6 ter.

Quando un verdetto **ribalta un segno**, va controverificato da qualcuno che parta dall'ipotesi
opposta. Non è cerimonia: nel blocco 6 ter la controverifica ha respinto **cinque ribaltamenti su
nove**, e uno dei cinque avrebbe fatto pagare due volte la stessa funzionalità mancante.

## 3 · Le misure

```bash
npm run guardrails
```

Dà righe, file, utility responsive e le violazioni H1/H3/H4/H5/H6, con le eccezioni dichiarate
distinte da quelle nuove.

Se il blocco ha toccato l'interfaccia, invoca la skill **`measure-screen`** sulle schermate toccate.

**I numeri di stato si scrivono in un posto solo**: la tabella «Stato attuale del codice, misurato»
di `docs/work-plan/README.md`. Ogni altro documento rimanda lì. Il motivo sta in
[D36](../../../docs/work-plan/00-decisioni-tecniche.md), e sono i quattro numeri divergenti di sopra.

## 4 · I documenti, in quest'ordine

1. **I file di step**: spunta le caselle e correggi l'intestazione. Rilancia `npm run checkboxes`.
2. **`docs/work-plan/README.md`**: la riga dello step nello stato globale, la tabella delle misure,
   la sezione «Prossima cosa da fare», e la tabella della sequenza se il blocco ha spostato qualcosa.
3. **`docs/work-plan/00-decisioni-tecniche.md`**: l'ADR del blocco. Il taglio è quello degli altri —
   **la scelta e il motivo**, non solo la scelta — e ci vanno due cose che altrove non stanno:
   - i **limiti dichiarati**, cioè quello che la scelta non chiude;
   - i **difetti trovati misurando e non leggendo**, con il numero. Sono la parte che si dimentica
     per prima ed è quella che vale di più: in sette blocchi, ogni blocco ne ha prodotto almeno uno.
     Aggiungi la riga al **changelog** in fondo.
   - **Se il blocco ha aggiunto un'eccezione** (grafica, di bersaglio, di guardrail), la regola in `CLAUDE.md`
     chiede di registrarla **nell'ADR e nella sezione della regola**: due posti, e il secondo si dimentica.
     D49 l'ha fatto per il QR (la terza eccezione grafica) e nell'elenco di `CLAUDE.md` è passato da «due» a «tre».
4. **`docs/work-plan/storia.md`**: la sezione del blocco appena chiuso, in cima.
5. **`docs/work-plan/RIPRENDI-QUI.md`**: aggiorna dove siamo, le regole nuove che restano vive, i
   debiti, e **cancella dai debiti quelli che il blocco ha chiuso** — è l'errore già commesso.
   La storia **non ci va**: va in `storia.md`.
6. **Il prompt del blocco successivo**, in fondo a `RIPRENDI-QUI.md`.

```bash
npx prettier --write <i file Markdown toccati>
```

Non lanciare una riformattazione globale: le impostazioni sono misurate sul codice esistente e non
si cambiano senza rileggere [D17](../../../docs/work-plan/00-decisioni-tecniche.md).

## 5 · Il prompt del blocco successivo

Deve contenere, e in quest'ordine:

- **che cosa si fa oggi**, e che si fa solo quello;
- **che cosa leggere prima**, con i file citati per nome;
- **perché quel blocco viene adesso** — il criterio è togliere lavoro doppio, e la risposta va detta;
- **che cosa comprende**, casella per casella;
- **che cosa NON comprende, ed è deliberato**;
- **le cose già verificate che risparmiano un giro**, con i numeri: lo stato del lint, i numeri già
  misurati che il blocco userà, le trappole note;
- **la disciplina**: `supervisor` sul piano sopra le 3 file, `critic` a fine lavoro;
- **cosa NON rifare**: i blocchi chiusi, per nome.

## 6 · La revisione

Invoca il subagent `critic` sui file toccati — `/review` lo fa da solo. È obbligatorio se il blocco
ha toccato `src/db/`, `src/services/cache.ts`, il calcolo dei costi o l'ottimizzazione, **a
prescindere dalla dimensione**.

Il `critic` va letto sapendo due cose, misurate in sette blocchi:

- **le sue misure geometriche lette dal markup sbagliano** — una riga «sotto i 44 px» ne misurava
  55 — quindi una sua affermazione su un pixel si verifica misurando, non si crede;
- **tre volte su sette la correzione giusta è stata cambiare la regola, non il codice** (D19, D24,
  D30). Prima di correggere, controlla se l'ADR ha già dichiarato quel caso come eccezione.
