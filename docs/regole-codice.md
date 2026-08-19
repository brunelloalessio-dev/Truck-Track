# Regole di codice — Truck Track

Queste regole nascono da un'analisi dell'impianto di convenzioni di **Bludata.Frontend**,
un progetto React aziendale maturo, filtrato e riadattato a un progetto local-first appena
nato. Le regole puramente estetiche sono state escluse, così come tutto ciò che presuppone
un monorepo, una CI o un team.

Le regole strutturali di base (un componente per file, 350 righe, organizzazione per
feature, unità di misura, cache obbligatoria) stanno in [CLAUDE.md](../CLAUDE.md) insieme
agli ID dei guardrail. Questo documento contiene il livello operativo.

**Legenda:** i gruppi contrassegnati come _attivi_ valgono da subito. Quelli _da attivare_
sono corretti ma sproporzionati alla fase attuale: si adottano quando la condizione
indicata si verifica.

---

## Tipi e valori da una fonte sola

> Ogni tipo, vincolo e conversione numerica esiste in un solo punto del progetto, dichiarato accanto allo schema Dexie o in un modulo utility, e non viene mai riscritto a mano nei componenti.
> Stato: **attivo** · Valore: alto · Sforzo di adozione: basso

### 1. Zero any, esplicito o implicito

Non scrivere mai `any`, né esplicito né implicito né tramite `as any`. Per dati di forma non nota a priori (risposte OpenRouteService, parsing di file importati, payload di terze parti) tipizza `unknown` e restringi con un type guard esplicito prima dell'uso. La violazione è bloccante: si corregge prima di presentare il codice, non si lascia come TODO.

**Perché:** Un solo `any` disattiva il type checking su tutta la catena di chiamate che lo attraversa, proprio dove i dati entrano dall'esterno e sono meno affidabili, spostando a runtime errori che TypeScript strict avrebbe intercettato a costo zero.

### 2. Niente asserzioni forzate né tipi troppo ampi

Vietate le asserzioni non sicure (`as unknown as X`) e i tipi contenitore generici (`object`, `Function`, `{}`). Se il compilatore protesta, correggi il tipo reale invece di forzare il passaggio.

**Perché:** Le asserzioni forzate spengono il compilatore esattamente nei punti in cui il rischio è massimo, e i tipi troppo ampi rendono inutile la modalità strict già attiva nel progetto.

### 3. Tipi di dominio dichiarati una volta sola accanto allo schema Dexie

Dichiara il tipo di ogni entità di dominio (veicolo, percorso, tappa, costo) una sola volta accanto allo schema Dexie ed esportalo da lì; non creare mai interfacce locali, nemmeno in versione ridotta, per dati già tipizzati. Repository, hook e form importano lo stesso tipo.

**Perché:** Le copie locali divergono in silenzio dallo schema al primo cambio di modello, e il disallineamento si scopre solo quando il layer dati rifiuta o tronca i dati.

### 4. Vincoli dei campi come costanti esportate dallo schema

Lunghezze massime, range e precisione dei campi (targa, capacità, consumi, coordinate) vivono come costanti esportate insieme allo schema Dexie e vengono importate sia dal layer Repository sia dalla validazione dei form e dagli attributi degli input. Nessun numero magico scritto dentro un form.

**Perché:** Un limite hardcodato nel form diverge dallo schema alla prima modifica e produce salvataggi rifiutati o valori troncati che nessuno collega alla causa.

### 5. Un solo modulo per denaro, unità e date

Crea un modulo condiviso (es. `src/lib/money.ts` e `src/lib/units.ts`) con una funzione di arrotondamento per gli importi in euro e funzioni separate di formattazione per la visualizzazione; vietati `Math.round(x*100)/100` e `.toFixed(2)` sparsi nel codice. Dallo stesso modulo passano le conversioni dalle unità base del db (metri→km, secondi→ore, kg→t) e la produzione delle date in formato canonico: mai `toISOString()` quando serve la data locale.

**Perché:** Gli arrotondamenti manuali divergono sui casi limite in virgola mobile e la differenza di un centesimo si propaga nei totali dei report Recharts fino a renderli irriconciliabili; `toISOString()` converte in UTC e in Italia sposta il giorno, falsando i filtri per data.

---

## Correttezza dei componenti React

> Regole di render e di stato che eliminano le classi di bug più frequenti in React: rimontaggi involontari, stato derivato incoerente, closure stale e stato globale gonfiato.
> Stato: **attivo** · Valore: alto · Sforzo di adozione: basso

### 1. Mai definire un componente dentro un altro componente

Dichiara ogni componente a livello di modulo, mai nel corpo di un altro componente o dentro una funzione di render. Vale anche per i sottocomponenti di comodo usati una sola volta (cella di tabella, riga di lista, popup della mappa): estraili nello stesso file a livello di modulo o in un file dedicato.

**Perché:** Il componente interno ha una nuova identità di tipo a ogni render del padre: React smonta e rimonta il sottoalbero perdendo stato locale, focus e scroll, e su una mappa MapLibre o una lista percorsi questo significa reinizializzazioni e flicker visibili.

### 2. Niente stato derivato calcolato in useEffect

Non usare mai `useEffect` + setter per calcolare un valore ricavabile da props, da altro stato o dai dati già letti con `useLiveQuery`: calcolalo durante il render, con `useMemo` solo se la computazione è realmente costosa. `useEffect` resta riservato ai side effect veri: sottoscrizioni, timer, integrazioni imperative con MapLibre, I/O.

**Perché:** Lo stato derivato via effect produce un render in più con dati temporaneamente incoerenti ed è la causa classica dei loop di aggiornamento e dei valori 'in ritardo di un giro' nell'interfaccia.

### 3. Dipendenze complete negli hook

`useEffect`, `useMemo` e `useCallback` devono dichiarare tutte le dipendenze realmente usate; nessuna closure deve catturare stato ormai vecchio. Una dipendenza mancante è un bug logico, non una preferenza stilistica: non silenziarla con un commento di disabilitazione del lint.

**Perché:** Le dipendenze incomplete congelano i valori al primo render e il difetto emerge solo in sequenze di interazione specifiche, tipicamente dopo un cambio di veicolo o di filtro.

### 4. Memoizzazione mirata e render condizionale con ternario

Usa `useMemo` solo per computazioni realmente costose (ordinamenti e filtri su array grandi, calcoli geometrici sui percorsi, aggregazioni per i report) e `useCallback` solo per handler passati a componenti memoizzati; non memoizzare stringhe, numeri o espressioni banali. Per il render condizionale usa l'operatore ternario, non `&&`.

**Perché:** La memoizzazione difensiva costa più di quanto risparmia e sporca le dependency list, mentre `&&` su un valore numerico fa comparire uno `0` letterale a schermo quando la condizione è falsy ma non booleana.

### 5. Scala di collocazione dello stato

Prima di aggiungere stato a Zustand percorri la scala nell'ordine: `useState` locale, lifting al parent comune, query param dell'URL, e solo alla fine store globale. Zustand contiene esclusivamente stato di interfaccia condiviso tra feature diverse; i dati di dominio restano in Dexie e si leggono con `useLiveQuery`, mai duplicati nello store.

**Perché:** Duplicare in Zustand un dato che vive in Dexie crea due verità sullo stesso record, e promuovere a globale stato effimero (apertura di un dialog, testo di ricerca) allarga il raggio dei re-render e obbliga a ripulirlo a mano.

### 6. Handler estratti dal JSX, con naming handle/on

Gli event handler con più di 3-5 righe di logica non vanno scritti inline nel JSX: definiscili prima del `return` con nome parlante e lascia nel markup il solo riferimento. Le funzioni definite nel componente si chiamano `handleQualcosa` (`handleSaveVehicle`), le props che ricevono callback si chiamano `onQualcosa` (`onSave`, `onCancel`).

**Perché:** Gli handler inline gonfiano il markup fino a renderlo illeggibile e impediscono di testare la logica separatamente; la distinzione lessicale handle/on chiarisce a colpo d'occhio se una funzione è definita localmente o ricevuta dall'esterno.

### 7. Lazy loading dei componenti pesanti, memo sui sempre montati

Carica con `React.lazy` + `Suspense` i componenti pesanti (vista mappa, pannello report Recharts, editor di ottimizzazione) invece di includerli nel bundle iniziale. I componenti presenti nel layout permanente (sidebar, header, barra di ricerca) vanno scomposti in hook e sottocomponenti, memoizzati con `React.memo`/`useCallback` e con gli oggetti di configurazione costanti definiti fuori dal render.

**Perché:** Le librerie pesanti nel bundle iniziale allungano il time-to-interactive per tutti, e un componente montato per l'intera sessione moltiplica il costo di ogni render inutile su tutte le schermate.

### 8. Naming dei file coerente con l'artefatto che esportano

Componenti React in PascalCase (`VehicleForm.tsx`), hook in camelCase con prefisso `use` (`useRoutePlan.ts`), utility e helper in camelCase (`formatDistance.ts`), tipi e interfacce in PascalCase, costanti in UPPER_SNAKE_CASE. Il nome del file coincide con l'entità principale che esporta.

**Perché:** Un naming prevedibile rende chiaro dal solo path in un diff di che tipo di artefatto si tratta, e rende il file individuabile senza aprire la ricerca dell'editor.

---

## Confini del layer dati e delle integrazioni

> Definisce chi può parlare con Dexie e con OpenRouteService, dove vivono configurazione e chiavi, e come si evita di duplicare codice o dipendenze.
> Stato: **attivo** · Valore: alto · Sforzo di adozione: medio

### 1. Accesso ai dati solo attraverso il layer Repository

Nessun componente e nessun hook di feature esegue query Dexie dirette: letture e scritture passano dai metodi del Repository. Gli update sono parziali (identificativo più i soli campi modificati), l'identificativo di un nuovo record lo genera il repository e non il form, e i form che servono sia creazione sia modifica usano un'unica funzione create-or-edit con flag `isNew`.

**Perché:** Il repository è l'unico punto dove vivono gestione errori, transazioni e invalidazione della cache: bypassarlo significa perderli caso per caso, e gli update completi sovrascrivono con valori stale i campi che l'utente non ha toccato.

### 2. Un solo registro di client verso i servizi esterni

Crea i client verso i servizi esterni (OpenRouteService, geocoding, tiles, futuri endpoint backend) con una factory unica e registrali in un modulo centrale che espone un getter per servizio, con inizializzazione lazy; nessuna feature costruisce la propria istanza né un `fetch()` ad hoc. I query parameter si passano come oggetto strutturato alla funzione di richiesta, mai concatenati nell'URL con template literal.

**Perché:** Un punto unico permette di aggiungere retry, timeout, telemetria e gestione errori una sola volta invece che in ogni call site, e la concatenazione manuale della query string salta l'encoding producendo valori malformati.

### 3. URL e credenziali solo dalla configurazione, mai nel repository

Non hardcodare URL di servizio né chiavi di accesso nei componenti: leggili dalla configurazione e forniscili al client tramite un provider invocato al momento della richiesta. La chiave OpenRouteService, i token e i file `.env` con segreti stanno nel `.gitignore` e si iniettano come variabili d'ambiente; prima di ogni commit verifica che il diff non contenga credenziali.

**Perché:** Una credenziale duplicata in un componente finisce nel bundle, che è pubblico per definizione, e una chiave finita nella history resta recuperabile anche dopo la rimozione, quindi va ruotata e non semplicemente cancellata.

### 4. Gate di bootstrap prima di qualunque accesso ai dati

Apertura del database Dexie, migrazioni di schema e seed iniziale avvengono in un unico punto di bootstrap; repository e `useLiveQuery` diventano utilizzabili solo dopo il segnale di completamento. Nessuna feature riconfigura o riapre il database per conto proprio.

**Perché:** Senza un gate esplicito l'ordine di avvio dipende dalle race del mount dei componenti, e le prime query partono su un database non ancora migrato producendo errori intermittenti impossibili da riprodurre.

### 5. Nessuna dipendenza circolare tra feature e layer

Il verso degli import va dalle feature verso i layer condivisi (`db`, repository, `lib`, componenti UI di base) e mai al contrario; due feature non possono importarsi a vicenda. Verifica periodicamente con una regola ESLint di import o un tool di analisi del grafo.

**Perché:** Gli import circolari producono moduli parzialmente inizializzati con errori a runtime difficili da diagnosticare e impediscono di estrarre o riusare una feature isolatamente, cosa che servirà al momento del packaging Electron.

### 6. Import con alias, mai catene di path relativi

Configura gli alias di path in `tsconfig` e nella config Vite (`@/features/*`, `@/db/*`, `@/lib/*`) e importa sempre tramite alias, mai con catene di `../../../`. Non lasciare in configurazione alias che puntano a cartelle inesistenti.

**Perché:** I path relativi profondi si rompono a ogni spostamento di file e rendono i diff illeggibili; gli alias disaccoppiano l'import dalla posizione fisica del modulo.

### 7. Cerca prima di creare, valuta prima di aggiungere una dipendenza

Prima di scrivere un nuovo componente, hook o utility, cerca in `src/lib`, negli hook condivisi e nei metodi del Repository se esiste già qualcosa di equivalente, e preferisci generalizzare l'esistente invece di duplicarlo. Non introdurre una nuova libreria senza aver valutato affidabilità, manutenzione attiva, compatibilità con lo stack, peso sul bundle e licenza, e senza conferma esplicita dell'utente.

**Perché:** La duplicazione di utility genera versioni divergenti dello stesso comportamento che si correggono solo a metà, e ogni dipendenza è debito permanente su bundle e aggiornamenti, particolarmente rilevante per un'app destinata anche al packaging desktop.

### 8. Logica di dominio in funzioni pure, fuori dai componenti

Calcoli e regole di dominio — costi carburante, conversioni di unità, ottimizzazione VRP, ripartizioni per percorso, regole di validazione — vivono in funzioni pure in moduli separati, coperte da unit test. Il componente orchestra e mostra, non calcola.

**Perché:** La logica sepolta dentro un componente è testabile solo montando l'albero React, quindi in pratica non viene testata mai; estratta, si verifica sui casi limite in millisecondi, che è l'unico modo per fidarsi dei numeri mostrati nei report.

---

## Asincronia, errori e feedback

> Tutto ciò che riguarda operazioni che possono fallire, arrivare fuori ordine o far attendere l'utente: cancellazione, cleanup, messaggi di errore, loader e politiche di cache.
> Stato: **attivo** · Valore: alto · Sforzo di adozione: medio

### 1. Ogni operazione asincrona superabile è cancellabile

Passa un `AbortController` a ogni chiamata che l'utente può superare con un'azione successiva (ricerca con digitazione, cambio filtri, ricalcolo percorso, geocoding, chiamata a OpenRouteService) e annulla la precedente; scarta i risultati delle richieste superate invece di applicarli allo stato. L'abort va eseguito nel cleanup dell'effetto che ha avviato la chiamata e l'errore di cancellazione va riconosciuto nel `catch` e ignorato, non mostrato all'utente. I salvataggi non si annullano, e le letture Dexie con `useLiveQuery` sono già cancellabili da sé: la regola vale per il layer Repository, il layer di cache e i worker.

**Perché:** Senza cancellazione due risposte fuori ordine lasciano a schermo dati obsoleti e un aggiornamento su componente smontato produce warning e lavoro inutile; con un servizio a quota come ORS si spreca anche credito per risultati che nessuno userà.

### 2. Rilascio delle risorse sempre nel finally

Ogni acquisizione di una risorsa (transazione Dexie, sottoscrizione, listener MapLibre, timer, worker di ottimizzazione, flag di operazione in corso) deve avere il rilascio corrispondente in un blocco `finally`, non solo sul percorso di successo. Verifica anche l'esito dell'acquisizione prima di procedere.

**Perché:** Se il rilascio sta solo dopo il codice felice, la prima eccezione lascia lo spinner acceso, il listener appeso o il worker vivo, e l'utente deve ricaricare l'applicazione per uscirne.

### 3. Nessun errore silenzioso, messaggi da un modulo unico

Vietati i `catch` vuoti e il `console.error` come unica reazione: ogni fallimento visibile all'utente produce un messaggio comprensibile in italiano. Costruisci un modulo unico che esponga uno `showError` capace di normalizzare gli errori di Dexie, di OpenRouteService e del solver VRP, e una `confirmDialog` asincrona basata sui componenti shadcn: niente `window.alert`/`window.confirm` e niente dialog di conferma reimplementate ogni volta.

**Perché:** Un errore ingoiato lascia l'utente davanti a una schermata che non cambia, senza sapere se l'operazione è riuscita, e lo porta a ripetere l'azione generando doppie scritture.

### 4. Loader esplicito su ogni attesa bloccante

Ogni volta che l'utente deve attendere un risultato per proseguire (salvataggio, calcolo percorso, ottimizzazione VRP, import) mostra un indicatore di caricamento esplicito con il componente loader proprio: disabilitare i bottoni non basta. Sono esenti le operazioni silenziose in background (auto-save, prefetch). Spegni invece l'indicatore mentre attendi una scelta dell'utente in una dialog, altrimenti il suo overlay copre la dialog rendendola visibile ma non cliccabile.

**Perché:** Senza feedback l'utente crede che il click non sia stato registrato e ripete l'azione; con il loader lasciato acceso durante una conferma, l'overlay intercetta i click e blocca il flusso senza che nulla appaia rotto.

### 5. Chiavi di cache gerarchiche e invalidazione per prefisso

Il layer di cache espone costruttori di chiave tipizzati per entità e parametri (es. `['route', routeId, 'legs']`, mai `'data'` o stringhe improvvisate) e definisce TTL e politiche di freschezza in un modulo unico, non con valori sparsi nei call site. Chi scrive o modifica dati invalida le chiavi collegate per prefisso mirato, mai svuotando l'intera cache.

**Perché:** Senza chiavi normalizzate l'invalidazione non può essere selettiva: o si butta via tutta la cache a ogni scrittura, scartando percorsi ORS e geocoding costosi da riottenere, o si mostrano dati stantii senza accorgersene.

### 6. Una sola richiesta in volo per chiave, con timeout e fallback

Quando più chiamanti possono innescare contemporaneamente la stessa operazione costosa (stesso percorso, stesso geocoding, stessa matrice di distanze) condividi una sola Promise tramite un lock per chiave invece di lanciarne N. Ogni attesa ha un timeout esplicito con comportamento di fallback definito, ad esempio il dato in cache anche se scaduto.

**Perché:** Senza deduplica un singolo evento (apertura di una vista, ricalcolo) scatena una raffica di richieste identiche verso un servizio a consumo, e senza timeout una dipendenza lenta blocca l'intera interfaccia a tempo indefinito.

### 7. Storage separati per scopo, con policy di ciclo di vita dichiarata

Distingui i dati di dominio in Dexie dalle preferenze di interfaccia (filtri, ultima vista mappa, colonne visibili) e assegna a ciascuno lo storage adatto alla sua durata. Per ogni chiave persistita documenta esplicitamente, evento per evento (reset dei dati, reimport, futura sincronizzazione multi-tenant), se va mantenuta o cancellata.

**Perché:** Senza questa distinzione una pulizia dei dati cancella preferenze che l'utente si aspetta di ritrovare, e la perdita è intermittente e difficile da diagnosticare; deciderlo ora costa poco, deciderlo dopo il multi-tenant costa una migrazione.

---

## Disciplina operativa dell'agente

> Come l'agente verifica il proprio lavoro, quando si ferma a chiedere e come tocca la history git: poche regole che impediscono di dichiarare finito un lavoro rotto.
> Stato: **attivo** · Valore: alto · Sforzo di adozione: basso

### 1. Verifica meccanica reale prima di dichiarare concluso

Prima di considerare finito un lavoro esegui `tsc --noEmit` e il lint sul perimetro toccato, anche se la modifica sembra piccola, e non fidarti del fatto che il dev server parta. Non pipare mai i comandi di verifica in `tail`, `head` o `grep`: l'exit code osservato diventerebbe quello della pipe e un target fallito passerebbe per verde. Redirigi su file di log e leggi sia `$?` sia il testo, oppure imposta `set -o pipefail`. Prevedi uno script di avvio che esegua lint e type-check e si fermi in caso di errori.

**Perché:** È un caso misurato: con la pipe un type-check che esce 1 viene riportato come 0, quindi il task viene dichiarato chiuso su codice rotto, ed è il tipo di errore che nessuna review successiva intercetta.

**Lo script esiste, dal 19 agosto 2026: `npm run verify`.** Incatena `typecheck`, `test`, `lint`, `format:check` e `guardrails`, e si ferma al primo che fallisce. Fino a quel giorno questa regola era attiva e disattesa, e la casella che la reclamava stava nello Step 01 — vedi [D36](work-plan/00-decisioni-tecniche.md). L'ordine dei passi non è casuale: `guardrails` viene dopo `format:check`, perché il formattatore può violare da solo il limite di 350 righe.

### 2. Self-review contro i guardrail prima di consegnare

Dopo aver generato codice, prima di presentarlo, ripercorri in silenzio la lista dei guardrail del progetto e correggi le violazioni senza esporre la checklist all'utente. Per interventi che toccano più di un file o superano circa 40 righe, ripassa esplicitamente sicurezza, stile, bug logici, performance, tipizzazione e aderenza ai requisiti.

**Perché:** La maggior parte delle violazioni meccaniche è individuabile da chi ha appena scritto il codice: intercettarle prima della consegna evita cicli di review che costano molto più della verifica.

### 3. Review indipendente sopra soglia, su file letti per intero

Lancia una review di codice indipendente e read-only quando la modifica supera le 3 file o le 80 righe, e sempre quando tocca le aree critiche di Truck Track: layer Repository e schema Dexie, calcolo dei costi carburante, ottimizzazione VRP, chiamate a OpenRouteService. Chi rivede ricava l'elenco dei file come unione tra quelli dichiarati e `git diff --name-only`, li legge per intero (dichiarando eventuali letture parziali come `file X: righe A-B`) e cita sempre file e riga. Esegui la review nello stesso batch parallelo di typecheck e lint, non in sequenza. Massimo 2 cicli di correzione: oltre, escala all'utente con il report invece di continuare a iterare.

**Perché:** Le violazioni strutturali (limite di righe, componenti annidati, import orfani) sono invisibili guardando solo gli hunk del diff, e senza un tetto ai cicli la correzione entra in loop; la review in parallelo alla verifica meccanica non costa tempo aggiuntivo.

### 4. Conferma umana prima delle decisioni non locali

Chiedi conferma PRIMA di procedere su: cambio architetturale o nuovo pattern, introduzione di una libreria, scelta tra alternative con trade-off diversi, riscrittura o cancellazione di oltre ~50 righe di codice funzionante, modifiche al layer Repository, allo schema Dexie (migrazioni comprese) o ai componenti UI di base condivisi tra feature, e operazioni irreversibili. Per modifiche locali e routinarie procedi direttamente, senza chiedere.

**Perché:** Queste decisioni hanno un costo di rollback alto e dipendono da conoscenza di prodotto che l'agente non possiede, mentre chiedere conferma su ogni modifica locale renderebbe il flusso inutilizzabile.

### 5. Chiedere invece di assumere

Quando manca un'informazione necessaria (struttura di una tabella, formula di calcolo di un costo, comportamento atteso di un caso limite, unità di misura attesa da un servizio esterno) fermati e chiedila, invece di dedurla da casi simili. Un piano o un'implementazione che contiene assunzioni non risolte non va portata avanti.

**Perché:** Le assunzioni implicite producono lavoro che sembra corretto e va rifatto per intero, ed è il tipo di errore più costoso perché si scopre solo a valle.

### 6. Catena di fallback e correzione della causa radice

Davanti a un errore non ripetere mai lo stesso tentativo: approccio primario, poi approccio alternativo, poi semplificazione dello scope, poi STOP con escalation all'utente dichiarando cosa è stato tentato e perché è fallito. Prima di applicare qualunque fix percorri le quattro fasi riproduci, isola, individua la causa radice, correggi in modo mirato: mai mascherare il sintomo con un workaround.

**Perché:** Impedisce i cicli di tentativi identici e i fix cosmetici che spostano il bug più avanti; l'escalation con il registro dei tentativi è ciò che rende il problema sbloccabile da un umano.

### 7. Disciplina di branch e commit

Mai commit diretti su `main`: lavora su un branch dedicato con nome `<motivo>/<descrizione>`. L'agente non committa e non pusha di propria iniziativa: propone un messaggio nel formato `<type>(<scope>): <descrizione imperativa>` con scope derivato dalla feature toccata e body di massimo tre righe che spiega il perché, e lo esegue solo su richiesta esplicita dopo approvazione del testo. Nessun trailer di co-autore nei messaggi. Mai `git push --force`, mai push o apertura di PR senza conferma, mai avviare operazioni con working tree sporco; sui conflitti fermati e chiedi come procedere. Non lanciare un formattatore sull'intero file per sistemare le righe toccate.

**Perché:** Sono le operazioni con perdita di dati non recuperabile o con effetti visibili a terzi, e la history serve a ricostruire il perché delle modifiche mesi dopo, quando il diff da solo non basta più; la riformattazione di massa annega la modifica funzionale nel rumore.

---

## Navigazione, URL e form

> Rende l'URL la fonte di verità di ciò che l'utente sta guardando e stabilisce un unico modo di costruire i form, con i guard che evitano loop e perdita di dati.
> Stato: _da attivare più avanti_ · Valore: medio · Sforzo di adozione: medio

### 1. Rotte in un albero costante tipizzato

Definisci tutti i path in un unico oggetto costante tipizzato, con struttura annidata che rispecchia le sezioni, e riferisci sempre quell'oggetto nei componenti: mai stringhe di path scritte a mano. Naviga con un helper che preserva i query param esistenti invece di ricostruire l'URL da zero. In vista del packaging Electron scegli un router compatibile con `file://` (hash routing).

**Perché:** I path hardcodati si desincronizzano in silenzio quando una rotta cambia e ogni refuso diventa una rotta morta scoperta solo a runtime; una navigazione che ricostruisce l'URL azzera filtri e selezioni.

### 2. L'URL è la fonte di verità per selezione e filtri

Metti nei query param ciò che identifica cosa l'utente sta guardando — veicolo selezionato, percorso, tab attiva, intervallo del report, stato di vista della mappa — e leggilo dal router; lo stato in memoria è una copia derivata, non l'originale. Ogni azione utente aggiorna l'URL.

**Perché:** L'URL come sorgente rende le viste condivisibili e resistenti al refresh, fa funzionare avanti/indietro del browser e permette di aprire un percorso specifico da un link esterno.

### 3. Guard obbligatori nella sincronizzazione URL → stato

Nella sincronizzazione dei query param verso lo stato applica sempre: guard anti-loop (scrivi solo se il valore è davvero cambiato), guard di caricamento (non sincronizzare finché la lista non è pronta), auto-selezione del primo elemento se il param manca, fallback al primo elemento se il param punta a un record inesistente, reset dei param derivati quando cambia quello padre. Nelle funzioni async aggiorna i param con la forma a callback (`setSearchParams(prev => ...)`), mai con il valore catturato in closure.

**Perché:** Senza questi guard la sincronizzazione bidirezionale genera loop di render, selezioni azzerate durante il caricamento, schermate vuote su id non più esistenti e sovrascritture da stale closure.

### 4. Form da tre campi in su con un unico gestore

Dai tre campi in su, un form ha un unico gestore che centralizza valori, validazione, valori di default e submit, con campi controllati collegati a quel gestore: niente `useState` per campo né validazione sparsa negli handler. Scegli la libreria una volta sola per tutta l'app (react-hook-form con resolver Zod è la scelta coerente con lo stack) previa conferma dell'utente; per form da uno o due campi resta ammesso lo stato locale.

**Perché:** La gestione sparsa dei campi rende impossibile validare in modo coerente, resettare il form o sapere se è dirty, e i bug di sincronizzazione si moltiplicano con il numero di campi.

### 5. Campi custom collegati tramite adapter controllato

Collega i componenti di campo custom in stile shadcn (select, input numerici, date picker, selettore di punto sulla mappa) al gestore del form tramite un wrapper controllato che riceve `value`, `onChange`, `onBlur` e `ref`, invece di registrare direttamente gli input nativi. Errori e messaggi di validazione vanno passati esplicitamente al campo.

**Perché:** I componenti custom non espongono l'API degli input HTML nativi: il binding diretto perde valori, non propaga il blur e rompe la validazione; l'adapter uniforma il contratto per qualsiasi tipo di campo.

### 6. Dirty-guard sulle modifiche non salvate

Ogni sezione con form di modifica registra uno stato di editing attivo che blocca navigazione da menu, navigazione programmatica e tasto indietro, mostrando un dialog di conferma. Azzera lo stato sia al salvataggio sia all'annullamento.

**Perché:** Senza dirty-guard un click distratto sul menu cancella minuti di inserimento dati; dimenticare di azzerare il flag lascia invece l'applicazione bloccata in modalità modifica.

---

## Da attivare quando il progetto cresce

> Pianificazione formale, analisi d'impatto e convenzioni di test: pratiche che pagano su una codebase già ampia o con più persone, non su un progetto appena nato.
> Stato: _da attivare più avanti_ · Valore: basso · Sforzo di adozione: alto

### 1. Piano validato prima di implementare

Quando il task tocca più di 3 file, introduce un cambio architetturale o modifica codice condiviso (`src/lib`, layer Repository, schema Dexie), produci prima un piano compatto — tabella dei file con azione CREAZIONE o MODIFICA, step numerati da una riga, decisioni architetturali — e fallo validare prima di scrivere codice. Chi valida giudica solo il piano ricevuto, senza esplorare il codice.

**Perché:** Correggere un'impostazione sbagliata sul piano costa una riga di testo, correggerla a implementazione fatta costa l'intero task; il formato compatto evita che la validazione diventi una seconda esplorazione del codebase.

### 2. Il piano non delega verifiche a chi implementa

Il piano non deve contenere frasi che rimandano verifiche ('da verificare', 'controllare se', 'assumendo che'), step con premesse condizionali non risolte, TODO o 'da definire': ogni interfaccia, file e API citati devono essere già stati verificati da chi pianifica. Rifiuta inoltre i piani che introducono dipendenze circolari, che creano stato globale dove basterebbe stato locale, che modificano codice condiviso senza reale necessità o che aggiungono funzionalità non richieste.

**Perché:** Chi implementa con un piano ambiguo risolve le ambiguità indovinando e ogni ipotesi sbagliata si propaga su tutti gli step successivi; stato globale non necessario e cicli di import sono decisioni quasi irreversibili una volta scritte.

### 3. Analisi d'impatto prima di toccare un modulo condiviso

Prima di modificare un modulo condiviso conta con grep i file che lo importano davvero, senza stimare a occhio, classifica il rischio in base al numero di dipendenti e dichiara esplicitamente i breaking change (firma cambiata, tipo di ritorno cambiato, export rimosso, props obbligatorie modificate). Sopra la soglia di rischio alto chiedi conferma esplicita e verifica con `tsc --noEmit`, build Vite e suite di test completa prima di procedere.

**Perché:** Il raggio d'azione di una modifica condivisa non si vede dal file che si sta editando: il conteggio reale dei dipendenti è l'unico dato che distingue un fix locale da un breaking change diffuso.

### 4. Migrazioni e refactor senza residui

Dopo un refactor o una migrazione di pattern, cerca con grep i pattern legacy in tutti i file toccati e verifica che non coesistano import vecchi e nuovi dello stesso modulo nello stesso file. Confronta i file previsti dal piano con quelli realmente modificati e ripulisci i danni collaterali: import e variabili inutilizzate, tipi referenziati ma non importati, JSX rimasto malformato.

**Perché:** Le migrazioni parziali sono la principale fonte di debito: due pattern che convivono nello stesso file rendono il comportamento imprevedibile e il refactor successivo molto più costoso.

### 5. Convenzioni per i test end-to-end

Quando introdurrai i test E2E: importa tutto da un modulo di fixture condiviso invece che dal runner, e centralizza lì la preparazione del contesto, che in Truck Track significa pulizia e seed deterministico del database Dexie al posto del login. Usa selettori stabili (`data-testid`) e attese esplicite su condizioni osservabili — scomparsa del loader, settle di `useLiveQuery`, completamento della chiamata ORS — mai sleep arbitrari o attese su rete inattiva. Organizza i file una cartella per area funzionale con naming `{feature}.spec.ts`, dichiara seriali i flussi CRUD dipendenti e metti il cleanup dei dati creati in `try/catch` nell'ultimo test. Un test che resta rosso dopo i cicli di fix previsti va marcato `test.fixme()` con un commento sul comportamento osservato, mai cancellato né lasciato fallire in silenzio.

**Perché:** Setup ripetuto, attese a tempo e dati orfani sono le tre cause di suite intermittenti che finiscono per essere ignorate, e i selettori legati al markup si rompono a ogni ritocco della UI.

### 6. Copertura minima di un piano di test

Un piano di test copre happy path, casi limite e gestione degli errori, con step abbastanza specifici da essere seguiti da chiunque e criteri espliciti di successo e fallimento. Ogni scenario parte da uno stato iniziale pulito, è indipendente dagli altri ed eseguibile in qualsiasi ordine.

**Perché:** Testare solo il percorso felice dà una copertura che non trova regressioni reali, e gli scenari dipendenti dall'ordine falliscono in modo casuale facendo perdere fiducia nell'intera suite.

---

## Regole valutate e scartate

Registrate perché la scelta resti tracciabile e non venga rimessa in discussione a caso.

| Regola                                                                       | Motivo dello scarto                                                                                                                                                                                                                                         |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Review grafica dell'interfaccia (agente estetico dedicato)                   | È una review puramente estetica, esplicitamente esclusa già dalla fonte: Truck Track non ha un design di riferimento con cui confrontare gli screenshot, quindi produrrebbe solo opinioni. Della coppia di review resta solo quella di codice.              |
| Non disabilitare la cache degli strumenti di build                           | Riferita alla cache di Nx nel monorepo di origine. Truck Track usa Vite senza Nx: la regola non ha oggetto. Resta invece il divieto di mascherare l'exit code con una pipe, che è la parte trasferibile.                                                    |
| Hook deterministici fail-open per bloccare commit e push sui branch protetti | Infrastruttura di enforcement pensata per un team con tre branch di integrazione. Con un solo sviluppatore e un solo `main` il costo di manutenzione degli hook supera il beneficio: il divieto di commit diretti su main resta come regola nel gruppo git. |
| Propagazione downstream dei fix lungo la catena alpha/beta/main              | Non applicabile: Truck Track ha un solo branch di integrazione, quindi non esiste una catena su cui propagare. Del blocco git resta il naming `<motivo>/<descrizione>` e il commit su richiesta esplicita.                                                  |
| Fonte di verità unica della documentazione e divieto di tabelle-indice       | Coincide con la regola già in vigore (niente memoria dell'agente, tutta la documentazione in file markdown nel repository) e non aggiunge un vincolo verificabile sul codice.                                                                               |
| Fixture di autenticazione nei test E2E e attesa del loader di login          | Non applicabile: il progetto è local-first e non ha login né sessione. La parte trasferibile — fixture condivisa che prepara e ripulisce il database — è già confluita nella regola sulle convenzioni E2E.                                                  |
| Interfacce e lunghezze campo importate dai package condivisi del monorepo    | Duplica, con riferimenti a package inesistenti qui (`@bludata/common-interfaces`, `{Tabella}_table_lengths`), le regole già riformulate su tipi di dominio e vincoli esportati dallo schema Dexie.                                                          |
