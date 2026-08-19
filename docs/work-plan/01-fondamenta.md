# Step 01 — Impalcatura del progetto

> Stato: **[~] In corso — 21/26 fatti, 3 a metà, 2 rientrate** · Taglia: **M** · Dipende da: Step 00
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** Fase A · accessibilità chiusa con il blocco 2 bis, le due caselle di verifica con il blocco 6 ter, l'ambiente di test con il **blocco 7**; il residuo — `errorElement`, icona applicazione, Tooltip e Table — non ha ancora un blocco.

## Obiettivo

Avere un'applicazione React che parte, con tema grafico, navigazione, traduzioni e
strumenti di qualità già a posto. Nessuna funzionalità di dominio: solo le fondamenta su
cui tutto il resto si appoggia.

## Task

### Progetto e build

- [x] Inizializzare Vite + React 19 + TypeScript in modalità `strict`
- [x] Configurare gli alias di import (`@/` verso `src/`) in `tsconfig` e `vite.config`
- [x] Creare la struttura di cartelle definita in [D09](00-decisioni-tecniche.md#d09--struttura-delle-cartelle)
- [x] Verificare che `npm run build` produca un bundle senza errori né warning TypeScript

### Grafica

- [x] Installare e configurare Tailwind CSS v4
- [x] Definire i design token come variabili CSS: superfici, testo, bordi, accento, stati semantici
- [x] Implementare tema chiaro e scuro con interruttore e memorizzazione della preferenza
- [~] Componenti base in `src/components/ui/`: Button, Card, Input, Select, Badge, Dialog, Tooltip, Table.
  Non in stile shadcn/ui ma su Radix dentro i wrapper esistenti — vedi [D11](00-decisioni-tecniche.md).
  Fatti tutti tranne **Tooltip** e **Table**, che non esistono
- [~] Logo e identità visiva (SVG scalabile, favicon, icona applicazione). Manca l'icona
  applicazione: `public/` contiene solo `logo-mark.svg`, non c'è manifest né apple-touch-icon

### Navigazione e layout

- [x] Configurare React Router con le rotte principali
- [x] Layout applicativo: barra laterale di navigazione, intestazione con selettore company, area contenuto
- [x] Selettore di company persistente nell'intestazione (tutta l'app è filtrata dalla company attiva)
- [~] Pagina 404 e schermata di errore per le eccezioni non gestite. Il blocco 2 bis ha coperto il
  caso peggiore — un avvio che fallisce ora mostra una schermata leggibile invece della pagina
  bianca, e le promesse rifiutate arrivano a `showError` — ma resta scoperto ciò che questa casella
  chiede: nessun `errorElement` sulle rotte e nessun error boundary, quindi un'eccezione **durante
  il rendering** lascia ancora la pagina bianca
- [x] Stati vuoti e di caricamento riutilizzabili

### Internazionalizzazione

- [-] Configurare i18next con rilevamento lingua e fallback su italiano — **non si fa**
- [-] File di traduzione `it.json` con le chiavi di navigazione e dei componenti comuni — **non si fa**
- [x] Helper di formattazione localizzata: valuta, distanza, durata, data, numero

Le due caselle non sono lavoro arretrato: sono una decisione rovesciata. [D06](00-decisioni-tecniche.md)
ha sostituito i18next con un vocabolario di dominio centralizzato e ha rimosso la dipendenza. Lasciarle
come `[ ]` teneva il contatore permanentemente sotto il totale per un lavoro che nessuno intende fare.

### Qualità

- [x] Linter e formattatore con script `lint`, `lint:fix`, `format`, `format:check`. Il linter
      è **oxlint**, non ESLint: typescript-eslint rifiuta TypeScript 7 e non c'è modo pulito di
      affiancargli la 6 — la verifica completa è in [D17](00-decisioni-tecniche.md)
- [x] Vitest + Testing Library configurati, con un test di esempio che passa. **Chiuso dal blocco
      7**: `@testing-library/react`, `@testing-library/jest-dom` e `jsdom` sono installati,
      `vite.config.ts` dichiara `environment: 'jsdom'` e `setupFiles: ['./src/test-setup.ts']`, e
      `src/components/ui/Badge.test.tsx` è il primo test di componente del progetto. Il numero corrente
      sta nella tabella delle misure del [README](README.md), che è l'unico posto dove si aggiorna
- [x] `.gitignore`, `README.md`, `.env.example`
- [x] Primo commit e collegamento al repository remoto
- [x] **Un cancello unico: `npm run verify`**, che incatena `typecheck`, `test`, `lint`,
      `format:check` e `guardrails` e si ferma al primo che fallisce. _Fatto nel blocco 6 ter._
      La regola era già attiva e disattesa — `docs/regole-codice.md`, _Disciplina operativa
      dell'agente_ §1: «Prevedi uno script di avvio che esegua lint e type-check e si fermi in caso
      di errori» — e in quel §1 sta anche il divieto che vale più dello script: **non pipare mai un
      comando di verifica in `tail`, `head` o `grep`**, o l'esito osservato diventa quello della
      pipe. L'ordine non è casuale: `guardrails` sta in fondo perché H3 va rimisurato **dopo** la
      formattazione ([D17](00-decisioni-tecniche.md)) — [D36](00-decisioni-tecniche.md)
- [x] **`vitest` non raccoglie più i file fuori da `src/`.** _Fatto nel blocco 6 ter:_
      `test.include` in `vite.config.ts`, e `defineConfig` arriva da `vitest/config` per poterlo
      dichiarare. Per tutto il blocco 2 la tabella di stato ha riportato «108 test su 4 file»: erano
      i 54 di sempre contati due volte, perché un worktree Git sotto `.claude/worktrees/` ne
      conteneva una copia. Il numero sbagliato è stato creduto per un blocco intero.
      **Il limite, dichiarato:** oggi la riga cambia il conteggio di **zero** — quella cartella è
      vuota e non c'è un file di test fuori da `src/`. Viene adesso perché `verify` incatena
      `vitest run`, e un cancello che scandisce un checkout fuori dal repository può andare rosso, o
      verde, su codice che non è del progetto

### Accessibilità · blocco 2 bis

> **Chiusa il 19 agosto 2026.** Tre caselle su tre, misurate. Le scelte e i numeri stanno in
> [D29](00-decisioni-tecniche.md).

Tre voci che ogni schermata nuova eredita gratis se stanno qui, e che vanno recuperate una per una se
arrivano dopo. Per questo precedono il blocco 4, che è fatto quasi per intero di pastiglie di stato e
introduce una rotta con i filtri scritti nell'indirizzo.

- [x] **I token di stato raggiungono il contrasto minimo nel contesto in cui vengono usati.**
      Misurati sul fondo su cui finiscono davvero — testo di 13-15 px sopra la pastiglia `bg-X/12` —
      in entrambi i temi: **22 misure su 60 stavano sotto il 4,5:1 di WCAG AA, tutte nel tema
      chiaro**, fra 3,17 e 3,97:1. `--success`, `--warn` e `--danger` sono scesi di luminosità a
      tinta e saturazione invariate, fino a un caso peggiore di 4,56:1; il tema scuro passava già
      ovunque e non è stato toccato. La misura si rifà leggendo i token dal foglio di stile, così non
      nasce un secondo elenco di colori da tenere allineato a mano
- [x] **`prefers-reduced-motion` rispettato**, e durate dei grafici dentro la scala delle _Regole
      grafiche_. Sotto quella preferenza resta la comparsa e sparisce lo spostamento: le transizioni
      si riducono **per proprietà** — restano colore, opacità e ombra, sparisce `transform` — e le
      animazioni non si spengono del tutto, perché Radix aspetta la fine dell'animazione prima di
      smontare un elemento. I tre grafici ereditavano il valore predefinito di Recharts, **1500 ms**,
      sei volte il massimo ammesso: ora è impostato a 220 ms e si spegne con quella preferenza
- [x] **Salto al contenuto, e gestione del focus al cambio di pagina.** Il collegamento «Vai al
      contenuto» è il primo anello del percorso di tabulazione; al cambio di rotta il focus si sposta
      sul contenuto, ma non al primo disegno, o il collegamento resterebbe fuori dal percorso.
      La forma canonica `sr-only focus:not-sr-only` non è stata usata, e il perché — la verificabilità,
      non un difetto di Tailwind — sta in [D29](00-decisioni-tecniche.md)

## Definizione di completato

L'applicazione parte con `npm run dev`, mostra il layout completo con navigazione
funzionante tra pagine ancora vuote, il tema si alterna tra chiaro e scuro, `npm run build`
e `npm run lint` passano puliti.

Dal blocco 6 ter la si verifica con un comando solo, `npm run verify`. **I numeri correnti stanno
nella tabella «Stato attuale del codice, misurato» del [README](README.md)**, e solo lì: quando la
stessa misura viveva in tre documenti, quattro numeri su sei erano già divergenti
([D36](00-decisioni-tecniche.md)).

Restano fuori dalla DoD l'`errorElement` per le eccezioni di rendering, l'icona applicazione, e
Tooltip e Table.

## Note

La nota originale di questo step imponeva che nessun testo stesse dentro i componenti e che tutto
passasse dai file di traduzione. **La regola è decaduta con [D06](00-decisioni-tecniche.md)** e il
codice non la rispetta (per esempio `src/app/layout/navItems.ts`). Quello che resta valido è il
principio ridotto: il vocabolario ricorrente — etichette di tipologie, stati, carburanti,
formattazioni — sta in moduli condivisi, i testi di pagina no. È questa parte che rende meccanico un
eventuale ritorno a i18next.

La sezione **Qualità** era l'unica quasi interamente scoperta, ed era il motivo per cui la
Definizione di completato non era verificabile: `package.json` dichiarava lo script
`"lint": "eslint ."` ma ESLint non era installato, quindi `npm run lint` falliva. **Chiuso nel
blocco 1**, il 18 agosto 2026, con un linter diverso da quello previsto e per un motivo che vale
la pena conoscere prima di riprovarci — vedi [D17](00-decisioni-tecniche.md).

**Chiuso dal blocco 7**: Testing Library e l'ambiente DOM esistono, insieme a `fake-indexeddb` per i
test dei repository dello [Step 02](02-modello-dati.md).
