# Riprendi qui

Punto di ripartenza per una nuova sessione. Dice **dove siamo, che cosa non rifare e che cosa fare
adesso**, e nient'altro.

**Che cosa non c'è più qui, e dove è andato.** Questo file portava la storia di sette blocchi ed era
arrivato a seicento righe. La storia sta in [storia.md](storia.md); le misure di stato nella tabella
del [README](README.md), che è l'unico posto in cui si aggiornano; i motivi delle scelte in
[00-decisioni-tecniche.md](00-decisioni-tecniche.md).

**Ultimo aggiornamento:** 10 novembre 2026 · **seconda ondata dei blocchi 10 e 10 bis in `main`**: export con
interfaccia ([D47](00-decisioni-tecniche.md)), schermata del vettore ([D48](00-decisioni-tecniche.md)), privacy dei file e QR ([D49](00-decisioni-tecniche.md)) · prima, la
prima ondata ([D42–D46](00-decisioni-tecniche.md)) · **il cloud è in sospeso e la 1.0.0 è locale**
([D46](00-decisioni-tecniche.md)) · installatore **0.0.5 alpha costruito** (`release/Truck Track Setup 0.0.5 alpha.exe`, non firmato), **da provare dal committente**

---

## Dove siamo

Demo funzionante e verificata nel browser. Aziende (con logo), flotta con icone per tipologia e
contrassegno di motorizzazione, cruscotto del mezzo completo (KPI, andamento carburante,
ripartizione costi, confronto consumo dichiarato/effettivo, prossimo viaggio), sedi e rubrica luoghi
gestibili in scrittura con selettore di posizione a trascinamento, pianificazione percorsi su mappa
con ricerca indirizzi e riepilogo per tratta, ripartizione automatica delle tappe fra i mezzi,
manutenzioni e scadenze, calcolo costi con prezzi storicizzati, report con filtri globali su URL e
mappa di calore geografica, **area personale con comparatore fra i propri mezzi**, backup JSON. **Si usa su telefono e su tablet senza eccezioni**,
pianificatore compreso.

**Chi apre l'applicazione la prima volta non resta davanti a un cruscotto vuoto**
([D40](00-decisioni-tecniche.md)): dopo «Parti da zero» entra in un percorso di cinque passi che
**salva a ogni conferma**, su una rotta fuori dal guscio; abbandonandolo ritrova quello che ha già
creato, e il cruscotto gli dice che cosa manca. Lo stesso percorso si riapre da «Nuova azienda» e
«Nuovo garage».

**Il garage personale è un titolare come un'azienda** ([D23](00-decisioni-tecniche.md)): si crea
scegliendo la specie, cambia il lessico di tutto il guscio — «I tuoi mezzi», «Punti di partenza» —
perde la voce Autisti, non paga costo fisso né autista, e il suo storico si separa da quello
aziendale **senza un filtro nuovo**, perché ci pensa già `companyId`.

**Il piano si conta da solo e le regole hanno un cancello.** `npm run verify` incatena tipi, test,
linter, formattatore e guardrail; `npm run guardrails` misura H1/H3/H4/H5/H6 su tutto `src/` — **zero
eccezioni dichiarate**; `npm run checkboxes` verifica che i contatori del piano tornino con le
caselle vere. **L'ambiente di test esiste**: `fake-indexeddb`, `jsdom`, Testing Library — repository,
migrazioni Dexie e funzioni di calcolo compresi. **Quanti siano i test lo dice la tabella del
[README](README.md)**, che è l'unico posto in cui quel numero si aggiorna: scriverlo anche qui è
esattamente il modo in cui quattro numeri su sei erano già divergenti il 19 agosto.

**Lo stato misurato sta nella tabella del [README](README.md)**, e solo lì.

## Il programma desktop, già fatto in anticipo

**Il blocco 11 è stato aperto prima del 10, solo per Windows**, su richiesta del committente
([D41](00-decisioni-tecniche.md), [Step 11](11-electron.md), 7/24 caselle). **Il programma desktop
funziona e tiene i dati** in `%APPDATA%\Truck Track` (`npm run electron:start`; `npm run electron:dev`
per sviluppare), ed esistono le **alpha dell'installatore** (la 0.0.5 è l'ultima, non firmata; le prime provate dal committente). **Il
blocco non è chiuso**: restano macOS, firma, aggiornamento automatico e tre rifiniture del guscio, tutte
caselle dello Step 11 con la loro condizione.

- **L'installatore si costruisce solo quando il committente lo chiede** (`npm run dist:win`), non alla
  fine di ogni step; **la prossima versione è la 1.0.0**, salvo alpha esplicita. Regola in `CLAUDE.md`.
- **Non si cambiano mai** l'origine `app://truck-track` e il nome della cartella dei dati «Truck
  Track»: un cambio non dà errore, il programma riparte vuoto.
- **Da provare ancora**, perché non è stato provato dentro Electron: il salvataggio del backup fino al
  file scritto e l'importazione di un backup. Se il file esce vuoto, il primo sospetto è
  `src/db/backup.ts:34`, che revoca l'URL del blob subito dopo `click()`.
- **Su Windows `npm run verify` è verde, `format:check` compreso**: `.gitattributes` con `eol=lf` è in `main`, il
  checkout è stato riletto il 10 novembre ([D44](00-decisioni-tecniche.md)) e i guardrail misurano anche `electron/`.
  Se un giorno `format:check` torna rosso su tutti i file, il sintomo è `git ls-files --eol` che dice `w/crlf`.

## La prossima cosa da fare

**Il blocco «tenuta dei dati locale»** (terzo dell'ordine di [D46](00-decisioni-tecniche.md)), poi consuntivo, mappa,
itinerario, ottimizzazione, chiusura e **1.0.0**. Il prompt pronto da incollare è in fondo a questo documento.

- **Importare i clienti in rubrica in modo comodo** — esigenza nuova del committente (10 novembre): da **CSV o righe
  incollate da Excel**, con mappatura delle colonne, anteprima con gli **indirizzi ambigui da correggere** e
  riconoscimento dei **doppioni**. «Salva in rubrica» da una tappa del pianificatore **non esiste** (verificato: zero
  riferimenti in `src/features/trips`); la rubrica si riempie solo da `PlacesPage` e `PlaceFormDialog`. **Chiedere al
  committente un file di esempio, anche con dati finti.** Il geocoding di molti indirizzi passa da
  `src/services/cache.ts` e costa **quota** ([R02](rischi-e-note.md)): l'anteprima deve dirlo prima di partire.
- **Importazione del backup con anteprima e conferma**, tipi/Zod/enum, error boundary (Step 02, 01).
- **Residui dello Step 10**: l'**importazione del JSON del viaggio** (`parseTripExport` esiste, nessuna interfaccia lo
  chiama), il PDF con mappa statica, e la **prova di ogni file in un programma reale** — QR compreso, con uno scanner vero.

## Cose da sapere prima di toccare il codice

- **Regole vincolanti:** `CLAUDE.md` alla radice. Un componente per file, massimo 350 righe, niente
  `any`, la UI non importa mai Dexie direttamente, ogni chiamata esterna passa da
  `src/services/cache.ts`, due sole soglie responsive (`tablet:`, `desktop:`) più `touch:`.
- **Prima di dichiarare finito qualcosa:** `npm run verify`. **Non piparlo in `tail`, `head` o
  `grep`**: l'esito osservato diventerebbe quello della pipe e un passo fallito passerebbe per verde.
- **Se una schermata cambia forma:** la skill `measure-screen`, che sa già dove il metodo di misura
  ha **otto** punti ciechi (lo pseudo-elemento con cui `Switch` allarga la propria area toccabile
  conta come 4 px di sbordo dipinto; un controllo disabilitato risulta sempre `0/4`).
  **Prima di chiudere un blocco:** la skill `close-block`. **Per un'ondata di piste in parallelo:** `run-wave`
  (budget d'uso misurato, brief, integrazione, pulizia sicura). **Per l'installatore:** `release-installer`, solo su richiesta.
- **Niente memoria dell'agente su questo progetto.** Tutto ciò che deve sopravvivere alla sessione va
  scritto in un file Markdown nel repository. E ogni cosa vive **in un posto solo**: la tabella di
  `CLAUDE.md` dice quale.
- **Il fan-out multiagente si divide anche senza aspettare, dove due fasi non condividono un file.**
  Regola nuova in `CLAUDE.md`, dal blocco 7: l'ordine di un blocco vincola solo ciò che dipende
  davvero da un'interfaccia non ancora scritta, non tutto ciò che è elencato vicino nel piano.

### Le regole nate dai blocchi precedenti, che restano vive

- **`await app.whenReady()` non si scrive mai al livello più alto di un entry ESM**: Electron emette
  `ready` dopo aver caricato il modulo, e l'attesa non finisce. Si scrive `.then(start).catch(…)` — non
  il secondo argomento di `.then`, che non vede le eccezioni di `start` — [D41](00-decisioni-tecniche.md).
- **electron-vite non costruisce il renderer di produzione**: forza `base: './'` e con il router a
  percorsi lo script non si carica. Il renderer è la build Vite (`dist/`), servita da `app://`.
- **Posizione e misura della finestra si ricordano solo se l'utente le ha cambiate, e per lato**:
  riscriverle sempre le faceva crescere a ogni avvio (arrotondamento di Electron con lo schermo al 110%).
- **Le finestre di sistema non si automatizzano con i tasti.** Nel blocco 11 uno script ha mandato una
  sequenza di tasti a una finestra non verificata. Si guardano con `PrintWindow` sulla propria finestra,
  o si lasciano provare a chi le usa.

- **Un campo che deve valere su ogni riga vuole una migrazione, anche se non è indicizzato.** Il
  criterio non è «il campo è in `stores()`?» ma «esiste una riga in archivio che senza questa
  migrazione risponderebbe male?». `Company.kind` è nella famiglia di `driverId` (v2) e `powertrain`
  (v3), non in quella dei quattro campi opzionali del blocco 3 — [D39](00-decisioni-tecniche.md).
  E una `version(n)` **senza `stores()`** migra comunque: gli indici e le righe sono due cose diverse.
- **Uno zero su `driverCostPerHour` non azzera il costo dell'autista.** `computeCost` fa
  `vehicle.driverCostPerHour || rates.defaultDriverCostPerHour`: con `||`, lo zero ripiega sulla
  tariffa dell'azienda. A spegnere davvero una voce è `activeItems`, e a dedurlo dalla specie è
  `activeCostItems` — **un posto solo**.
- **Il consumo che entra nei costi è quello misurato quando c'è**, e la scelta si prende **solo** in
  `energyUse` di `src/services/costs.ts`. Chi legge `vehicle.consumptionKmPerL` altrove mostra un
  numero che non concorda con i costi: è già successo con l'autonomia a carburante della scheda mezzo.
- **Il consumo misurato non è storicizzato**, quindi correggerlo **rivalorizza all'indietro** i
  viaggi già registrati di quel mezzo. È lo stesso genere di difetto che D33 esiste per impedire, e
  qui è dichiarato invece che chiuso: il form scrive accanto al campo quanti viaggi cambieranno.
- **Il comparatore riceve l'itinerario, non lo chiede.** La chiave di cache di `calculateRoute`
  contiene `restrictionsOf(vehicle)` **anche sul profilo `driving-car`, dove quei valori non vengono
  spediti a ORS**: chiamarlo per mezzo brucia N quote per N risposte identiche.
- **Un garage non può ripartire un viaggio fra più mezzi, e la condizione lo dice per costruzione.**
  `RunContext` non porta `activeItems`: se quella strada si aprisse, il garage si vedrebbe attribuire
  un costo autista che non paga. Il divieto sta in `TripPlannerHeader`, il perché in `assignmentRun.ts`.
- **L'interfaccia di lettura va adattata insieme a quella di scrittura.** Il blocco 9 aveva nascosto
  con cura ogni campo non pertinente nel **form** del mezzo, e la **scheda** continuava a stamparne i
  valori — che per un mezzo di garage sono i predefiniti della tipologia, mai chiesti né confermati.
  Trovato dal `critic`: quando un form impara una condizione, la cercano anche le viste.
- **Il metodo di misura ha otto trappole, e le ultime due si somigliano.** Lo pseudo-elemento con cui
  `Switch` allarga la propria area toccabile conta come 4 px di sbordo dipinto su ogni schermata che
  contenga un interruttore; e un controllo **disabilitato** risulta sempre `0/4` bersagli raggiunti,
  perché `Button` porta `disabled:pointer-events-none`. Nel secondo caso il rilievo si legge dal
  `box`: se le due misure superano già il minimo, è la trappola. Entrambe sono scritte nella skill.

- **Il percorso guidato modifica solo ciò che ha creato lui.** Un passo obbligatorio già soddisfatto
  da una riga che non è nata in quella esecuzione non si attraversa, né avanti né indietro: senza,
  chi archivia l'unica sede di un'azienda che ha già dei mezzi si ritrova al passo 3 con un **mezzo
  vero** precompilato sotto il titolo «Il primo mezzo» — un aggiornamento dove tutto dice creazione.
  Trovato dal `critic`, blocco 9 bis.
- **`useLiveQuery` restituisce l'elenco precedente finché la query nuova non ha risposto.** Cambiando
  `companyId` a metà di una schermata, le righe che si stanno guardando sono ancora quelle dell'altro
  titolare: chi le scrive aggiorna la riga sbagliata. Il rimedio è filtrare su `companyId` **anche**
  dopo aver chiesto la query giusta — costa una riga e chiude la classe intera.
- **`createBrowserRouter` fotografa `window.location` quando lo si costruisce.** Costruirlo al
  caricamento del modulo vuol dire deciderlo prima che l'utente abbia scelto qualsiasi cosa: per
  questo `appRouter()` lo costruisce alla prima volta che serve, cioè quando `AppRoot` disegna la
  fase `'ready'`. Un `router.navigate` su un router non ancora inizializzato non porta da nessuna
  parte.
- **Un avanzamento si deduce dall'archivio, non si scrive.** Non in `Settings`, che è una riga sola
  per tutti i titolari; non in `localValue`, che sopravvivrebbe a uno sfratto del browser
  **nascondendolo** — il difetto che D28 esiste per togliere. E l'hook che risponde deve poter dire
  «non lo so ancora»: gli altri ripiegano su `[]`, che è indistinguibile da «non ce n'è nessuno».
- **Un periodo mostrato in due punti della stessa schermata deve venire dalla stessa fonte.**
  `useReportData.ts` calcolava il periodo del grafico mensile (`range`) e i confini per filtrare i
  viaggi (`summaries`) con due logiche indipendenti: con un solo campo data compilato — il caso più
  comune — i KPI vedevano una finestra e il grafico un'altra. Trovato dal `critic`, blocco 8. Quando
  due pannelli mostrano «lo stesso» intervallo, calcolalo una volta e derivane tutto il resto.
- **Una cache per i dati locali si tiene per identità di riferimento, non per hash di contenuto —
  quando il volume di dati resta nell'ordine delle centinaia.** `src/services/reportCache.ts` (blocco
  8): `useLiveQuery` restituisce lo stesso oggetto finché i dati non cambiano davvero, e quella
  garanzia basta da sola. Il beneficio vero non è dove sembra a prima vista: verificalo tracciando
  la catena di chiamate, non assumendolo dal nome della casella — corretto dopo la revisione del
  `critic` nello stesso blocco.
- **Il `fitKey` di `MapView` vuole l'identità di ciò che si mostra, non il suo conteggio.** Due
  filtri diversi possono lasciare lo stesso numero di punti ma in un'altra zona: `DeliveryHeatmap`
  usava `points.length`, e la mappa non riguadrava. Ogni chiamante di `fitKey` nel progetto usa
  l'identità dei dati — blocco 8.
- **Un componente montato dentro una pagina già filtrata riceve lo stesso sottoinsieme di dati delle
  altre schede, non rilegge la tabella intera per conto proprio.** `OptimizationSuggestions` leggeva
  tutta la storia dell'azienda mentre il resto di `/reports` era già ristretto dai filtri — due parti
  scritte in parallelo, composte senza allineare i dati in ingresso. Verificalo esplicitamente quando
  un fan-out produce pezzi che finiscono sulla stessa schermata.
- **`new Date().toISOString()` non è «oggi»: usa `todayIso()`.** `toISOString()` converte in UTC e
  sbaglia il giorno nelle ore serali italiane — trovato **due volte nello stesso blocco** (7) dal
  `critic`, in due file diversi che facevano lo stesso confronto. Ogni «oggi»/«questo mese» nel
  codice deve passare dall'helper condiviso, mai da una conversione a mano.
- **Un confronto fra una data e un giorno vuole la stessa forma su entrambi i lati.** `trip.date` è
  un istante ISO completo (`"…T00:00:00.000Z"`), non un giorno (`"2026-08-19"`): confrontarli con
  `===` non collima mai, in silenzio. Normalizza con `isoDay()` prima di confrontare.
- **Un componente disegnato da una libreria che nasce sotto misura si corregge in `src/index.css`
  dentro `@variant touch`, e si verifica a schermo prima di credere che non rompa nulla intorno.**
  È il pattern che ha portato i collegamenti di attribuzione di MapLibre da 12 a 44 px senza
  diventare una nuova eccezione dichiarata — a differenza del segnaposto (D19), qui crescere non
  spingeva contro nulla.
- **Misurare un dialogo aperto vuole lo scoping a `[role="dialog"]`**, non il documento intero: senza,
  i controlli della pagina sotto il backdrop risultano «irraggiungibili» per colpa dell'overlay, non
  per la propria misura — falso positivo, non un difetto.
- **Un `<tspan>`/`<text>` dentro `<svg>` non ha uno sbordo che significhi qualcosa**: l'SVG non
  impagina a blocco. `scripts/measure-screen.js` esclude `instanceof SVGElement` dallo sbordo
  dipinto — se un giorno serve includerlo per un caso reale, va deciso apposta, non per default.
- **Un ripiego con più cause possibili non porta lo stesso rimedio per tutte.** Prima di collegare un
  messaggio d'errore a un'azione («inserisci la chiave», «riprova»), verifica che l'azione risolva
  **quella** causa — non tutte le cause finiscono nello stesso avviso generico.
- **Un controllo con un `min-width` esplicito non si stringe da solo: vuole `shrink-0`.**
  `touch:min-w-11` sostituisce il `min-width: auto`, quindi dentro una riga piena il pulsante si
  schiaccia a 44 px e la sua etichetta viene dipinta sopra i vicini. `Button` porta `shrink-0`; chi
  scrive un controllo che non passa da `Button` ci pensi, e dove il gruppo non ci sta **si va a capo**
  — [D35](00-decisioni-tecniche.md).
- **Un contenitore a cui una libreria aggiunge classi non può ricevere una `className` che varia**:
  React riscrive l'attributo `class` e cancella ciò che la libreria ci aveva messo. È costato il
  canvas della mappa disegnato sopra l'intestazione.
- **Sotto `desktop` il pianificatore mostra un pannello per volta**, e i due pannelli restano
  **montati**: smontare `MapView` distruggerebbe l'istanza di MapLibre a ogni scambio.
- **Chi sceglie fra due mezzi guarda il €/km; chi decide se aprire un giro guarda il costo intero.**
  `costPerKm` lascia fuori costo fisso e autista, che si pagano una volta per mezzo impiegato: la
  ripartizione confronta il costo del giro **con** e **senza** la tappa —
  [D34](00-decisioni-tecniche.md).
- **Un'assegnazione non si invalida, si riverifica.** `checkAssignment` ricalcola i vincoli contro le
  tappe di adesso, e chi aggiunge un vincolo lo aggiunge in `assignmentConstraints.ts`.
- **`Stop.assignedVehicleId` assente vuol dire due cose diverse**, e la regola sta solo in
  `effectiveVehicleId`: con **un** mezzo significa quel mezzo, con **più** mezzi «non assegnata».
- **Il costo di un viaggio si calcola alla data del viaggio.** `computeCost` riceve `date`, e il
  prezzo lo sceglie `priceAt`. Il **ripiego** è la parte che si sbaglia: un viaggio più vecchio di
  tutto lo storico prende il prezzo **più vecchio conosciuto**, non quello di oggi e non zero —
  [D33](00-decisioni-tecniche.md).
- **I tempi di sosta si sommano con `sumServiceMinutes` di `src/services/vehicleCosts.ts`**, non con
  una riduzione scritta a mano: è la funzione unica dopo che il blocco 7 ne ha trovate sei copie più
  un'omissione, con 413 € di divergenza fra due schermate.
- **Se cambiando azienda la risposta cambia, non va in `Settings`.** Lì restano `currency`, `theme` e
  `activeCompanyId`; i costi stanno in `companySettings` e `fuelPrices`.
- **«Ibrido» non è un carburante.** `FuelType` è ciò che si compra e ha un prezzo; come il mezzo si
  muove lo dice `Powertrain`. `fuelLiters` sono **solo litri**, i kWh stanno in `energyKwh`.
- **Un campo numerico facoltativo passa da `blankableNumber`**: `Number(null)` vale zero, e un campo
  mai toccato arriva a `setValueAs` come `null`.
- **Si filtra dove una cosa si sceglie, non dove si conta.** Al valore predefinito, archiviare un
  mezzo toglieva 4.585 € da otto mesi di consuntivo — [D32](00-decisioni-tecniche.md). E **un menu di
  scelta tiene dentro il valore già selezionato anche se archiviato**, o cade sul vuoto e lo scrive
  in archivio al primo salvataggio: la regola è `src/lib/archivable.ts` — `selectableOptions()`.
- **Le decisioni di una migrazione stanno in funzioni pure**, condivise fra l'`upgrade()` di Dexie e
  il passo del backup. Due copie divergono al primo campo, e a scoprirlo è chi reimporta un backup.
- **La versione del file di backup e quella di Dexie sono due numeri diversi**, oggi 4 e 3, e
  **restano così anche dopo il blocco 7**: sei campi nuovi nel modello, tutti opzionali e non
  indicizzati, zero migrazioni — [D31](00-decisioni-tecniche.md).
- **Per cancellare un campo si passa `undefined` esplicito** a `Table.update`, non si omette la
  chiave. In **creazione** invece `undefined` non cancella niente: lascia una chiave ambigua.
- **Ciò che non deve finire nel backup non sta nelle tabelle Dexie**, ma dietro
  `src/lib/localValue.ts` — [D28](00-decisioni-tecniche.md).
- **Un errore che l'utente deve vedere passa da `showError`**, e le scritture che partono senza essere
  attese si chiudono con `.catch(reportFailure('…'))`: esiste un gestore di `unhandledrejection`.
- **Un campo o un pulsante non dichiara la propria altezza:** la prende da `CONTROL_CLASS` o da
  `Button`. Le righe di elenco e di navigazione stanno a `h-9` e non sono controlli —
  [D30](00-decisioni-tecniche.md).
- **Si scrive prima il telefono.** La classe senza prefisso è il caso stretto; `tablet:` e `desktop:`
  allargano.
- **La chiave OpenRouteService è opzionale** e **non vive in `Settings`**: si legge con
  `useOrsApiKey()`. Senza chiave l'applicazione stima le distanze in linea d'aria e usa Nominatim.
- **MapLibre è bloccato alla 5.24**, non aggiornare alla 6 — [D10](00-decisioni-tecniche.md).
- **Se qualcosa sembra non muoversi o non reagire nel browser automatico**, leggi
  [D13](00-decisioni-tecniche.md) prima di sospettare il codice: a scheda considerata nascosta non
  avanzano fotogrammi né transizioni, non arriva nessuna notifica di ridimensionamento, `:focus` non
  corrisponde a nulla, e **il menu di un `<select>` nativo non si apre**.
- **La porta del server di sviluppo si può imporre con `PORT`**, e `.claude/launch.json` ha
  `autoPort`. Serve quando due sessioni girano insieme sulla stessa cartella.
- **Prettier è configurato sui numeri del progetto**, non sui valori predefiniti. Non rilanciare la
  riformattazione globale e non cambiare le impostazioni senza rileggere
  [D17](00-decisioni-tecniche.md).

## Debiti tecnici aperti, in ordine di urgenza

1. **Chi inserisce la chiave di OpenRouteService non riottiene i percorsi già stimati**, quindi lo
   storico resta in linea d'aria e con lui ogni costo che ci poggia sopra. Step 06, **fuori
   sequenza**: costa quota, e la condizione che lo apre è scritta nel [README](README.md).
2. **La ripartizione non conosce finestre orarie né durata del turno**, e la schermata lo dichiara. È
   il motivo per cui una ripartizione può concentrare tutto su un mezzo solo. Step 07, **fuori
   sequenza**, insieme ai propri parametri dello Step 08.
3. **Chiuso il 10 novembre.** Il pannello della ripartizione dichiara l'obiettivo che minimizza (il costo totale in
   euro dei giri) sopra i vincoli; visto a schermo, senza un test automatico del testo.
4. **Il `set-state-in-effect` dei dialoghi**: componenti che riempiono lo stato del form dentro un
   effetto all'apertura, e il linter lo segnala su tutti. Non è un difetto per ogni riga, è **uno
   schema solo e coerente** — quanti avvisi siano oggi lo dice la tabella del [README](README.md); se
   un giorno si cambia, si cambia in blocco, e la strada è rimontare il dialogo con `key` invece di
   riempirlo.
5. **La mappa nasce dentro un `display: none`** da quando il pianificatore alterna i pannelli. In
   Chromium è misurato che funziona; **su WebKit non è verificato**, e va provato su un iPhone vero —
   [D35](00-decisioni-tecniche.md).
6. **Il contrassegno di motorizzazione non compare nel pianificatore né nei report.** Chiuso su
   griglia flotta e scheda del mezzo dal blocco 7; le altre due schermate restano senza — un confine
   di perimetro dichiarato, non una svista, ma resta da fare quando quelle schermate si riaprono.

7. **Chiuso il 10 novembre.** Il pannello dei suggerimenti nomina i mezzi senza consumo reale («non verificabile per
   …: manca il consumo reale»), sempre visibile, anche quando l'elenco è vuoto: per quei mezzi lo scarto è zero
   per costruzione e il silenzio non vuol dire «va tutto bene». `vehiclesWithoutMeasuredConsumption`, con i suoi test.

8. **Chiuso dalla pista D, blocco 10.** I siti spenti erano **dieci**, non nove, e nessuno si spegneva per
   mancanza di mezzi; ora ognuno ha la sua riga di spiegazione, con le parole del cruscotto
   ([D45](00-decisioni-tecniche.md)). Restano due copie di quelle parole, tenute allineate da un test.
9. **Chiuso da B2, blocco 10 bis.** L'invariante «una sola sede predefinita» sta dentro `depotRepo`, in una transazione
   ([D48](00-decisioni-tecniche.md)); i due scrittori a mano sono spariti.
10. **I testi «browser» nel desktop: chiuso nel codice, da leggere nel programma.** Il lessico si decide da dove gira
    il programma ([D45](00-decisioni-tecniche.md)); il committente ha confermato «questo computer» il 10 novembre, e
    i messaggi d'errore (7), di `imageResize` (1) e d'avvio (3) sono passati dallo stesso lessico. Nel browser le 13 frasi
    sono identiche (verificato). **Non letto dentro il programma desktop vero, e sono nell'installatore 0.0.5**, la prima a contenerli.
11. **Windows: chiuso.** Percorsi dei guardrail, `.gitattributes` e rilettura del checkout sono fatti
    ([D44](00-decisioni-tecniche.md)).
12. **Il caso del foglio del vettore è provato con ingressi ricostruiti**, non con quelli veri (km, ore, consumo, listino):
    il documento dello step non li riporta. Va rifatto con i dati del committente ([D48](00-decisioni-tecniche.md)).
13. **Il link «CARTO» dell'attribuzione della mappa misura 35×44 px e raggiunge 2 punti su 4**, su `/reports` a 375 px
    (misurato il 10 novembre). È il pattern di D19 e del blocco 7 (i collegamenti di MapLibre portati a 44 px in
    `src/index.css`, dentro `@variant touch`): su questa schermata un vicino lo restringe. Non dipende dal lavoro del
    giorno; non verificato se compare anche sulle altre mappe.
14. **`buildExportBase` ripete la composizione di `useTripPlanner`** ([D47](00-decisioni-tecniche.md)): se una cambia,
    cambia anche l'altra. La strada è una `buildParts` condivisa, in file della pista del pianificatore.

15. **La zona preferita nella ricerca ([D50](00-decisioni-tecniche.md)) vale solo nel pianificatore.** `PlacesPage` e
    `LocationPicker` cercano ancora su tutta Italia; per il selettore la zona naturale è il centro della mappa. E il
    `focus.point` di OpenRouteService **non è provato con una chiave vera**: Nominatim sì.

_I debiti «`src/app/data.ts` interroga Dexie direttamente» e «un errore che non passa da `showError`
in `CompanyCard.tsx`» sono chiusi e non compaiono più: il primo era l'ultima eccezione H4, il
`critic` del blocco 7 ha corretto il secondo mentre era già dentro quel file per il logo._

## Decisioni che aspettano ancora il committente

- **Che cosa resta nel JSON del viaggio**: `Trip.notes`, le note dei mezzi e delle sedi ci sono ancora; la decisione di
  [D49](00-decisioni-tecniche.md) nomina solo le note delle tappe e l'autista. Togliere anche quelli o no?
- **Prova nel programma 0.0.5**: la ricerca con preferenza di zona (D50), stampa vera, backup salvato e reimportato, file aperti in applicazioni reali, QR con
  uno scanner, dialogo del confronto con dati veri.
- **Step 08, la forma del consuntivo**: quali voci si sovrascrivono e dove si registra il confronto
  preventivo/consuntivo (serve al blocco 4 dell'ordine, [D46](00-decisioni-tecniche.md)).
- **Il tetto di tappe di un collegamento Google Maps**, non verificato online ([D42](00-decisioni-tecniche.md)).
- **L'avviso di soglia non continua**, finestra di 0,29 € in Toscana: da confermare con chi conosce il vettore
  ([D43](00-decisioni-tecniche.md)).
- **Il provider di ricerca indirizzi** non cambia (la ricerca ora preferisce la zona della sede, [D50](00-decisioni-tecniche.md)): la valutazione di Google Maps (scartato) e i candidati HERE e
  TomTom stanno in [R08](rischi-e-note.md). Serve prima **una ventina di ricerche reali che falliscono**, dal
  committente.

**Già decise**: la domanda di D27 (i dati restano locali e separati; il cloud, Step 12 e 13, è in sospeso);
le cinque dello Step 19 (le raccomandate); il PDF dalla stampa del browser; la 1.0.0 locale per Windows non
firmato, con firma, macOS e aggiornamento automatico insieme al cloud.

## C'è un documento di proposte non ancora valutate

[proposte-da-valutare.md](proposte-da-valutare.md) contiene **cinquanta voci** prodotte da
un'analisi multiagente il 19 agosto, verificate contro il codice, con l'evidenza `file:riga` per
ciascuna. **Non sono piano**: sono materiale da cui il committente sceglie. Il blocco 2 bis ne ha
chiuse sei — 1, 8, 9, 10, 32, 33 — e metà della 31; il **blocco 3** ne ha chiuse altre tre — la 3, la
4 e la 5; il **blocco 4** le voci **6 e 7**; il **blocco 6 ter** ha chiuso quasi per intero la
**2** — di lei restano fuori solo `engines`/`.nvmrc` e il flusso di integrazione continua, scartati
con il numero in [D36](00-decisioni-tecniche.md); il **blocco 7** ha chiuso **in parte la 14** — la
distinzione delle cause del ripiego e l'avviso nel pianificatore sono fatti, ma «la provenienza
altrove» (elenco viaggi, utilizzo mezzi, report) resta scoperta, quindi la voce **non** è segnata
chiusa. Restano segnate «chiusa» in elenco invece di sparire, perché il numero è l'identificativo con
cui le sezioni si citano a vicenda.

Chi apre una sessione nuova non deve leggerlo tutto: serve quando ci si chiede «questa cosa l'ha già
notata qualcuno?».

---

---

## Prompt per la prossima sessione

Da incollare così com'è in una sessione nuova, in modalità multiagente. **È una sessione di coordinamento**: più
piste in parallelo, ognuna in un worktree proprio.

---

Progetto Truck Track. Leggi `CLAUDE.md`, `docs/work-plan/README.md`, `docs/work-plan/RIPRENDI-QUI.md` fino a
«Prompt per la prossima sessione», e gli ADR D42–D48 in `docs/work-plan/00-decisioni-tecniche.md`. Poi il blocco
«tenuta dei dati locale» di D46: **import del backup con anteprima e conferma, tipi/Zod/enum, error boundary, e
l'importazione dei clienti in rubrica** (CSV o righe incollate da Excel, mappatura colonne, anteprima con indirizzi
ambigui da correggere, doppioni). Residuo dello Step 10: importazione del JSON del viaggio.

## Prima di cominciare

1. **Controlla il limite d'uso** (`get_usage`) e dillo al committente: due piste con il loro `critic` hanno portato
   la finestra da 5 ore da circa il 19% al 57–59% in mezz'ora; una pista stretta (A3) è costata molto meno. Soglia 85% per parlarne, 95% per fermare tutto;
   rileggi l'uso a ogni rapporto.
2. **Una domanda sola, subito**: il **file di esempio dei clienti** (anche con dati finti) — **ancora da portare** — e
   le decisioni che aspettano il committente (vedi sopra). Le piste che non dipendono da una risposta partono senza.
3. **L'installatore non si costruisce se il committente non lo chiede.** La 1.0.0 resta per il rilascio vero.
4. Controlla che `npm run verify` sia verde su `main` prima di far partire le piste.

## Le piste

Il `supervisor` valida il piano **prima** che parta qualunque pista (ha trovato un buco vero nella seconda ondata):
chiedigli esplicitamente chi possiede quali file. Proposta di partenza, da verificare:

| Pista                       | Lavoro                                                                                                                | Possiede                                                    |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| **C1 — backup e tipi**      | Importazione del backup con anteprima e conferma, tipi/Zod/enum a metà (Step 02), error boundary `errorElement` (01)  | `src/db/**`, `src/entities/**`, `src/app/**`                |
| **C2 — clienti in rubrica** | Lettore CSV/righe incollate, mappatura colonne, anteprima, indirizzi ambigui, doppioni, geocoding con avviso di quota | `src/features/places/**`, un nuovo `src/services/import/**` |

C1 e C2 possono toccare lo stesso file (`PlacesPage`, `repositories.ts`): **una sola lo tocca**, l'altra aspetta il merge.

## Come si lavora

- **Usa la skill `run-wave`**: ha il budget d'uso misurato, il modello del brief e la pulizia dei worktree.
- **Le piste committano a ogni blocco coerente**, anche in modo provvisorio (`WIP`). Un agente fermato si riprende con
  `SendMessage`. **Ogni brief dichiara i file che la pista possiede e quelli che non deve toccare.**
- **Si integra una pista per volta, con i controlli su `main` dopo ogni merge** (`npx tsc -b`, `npx vitest run`,
  `npx oxlint`, `npm run guardrails`, `npm run checkboxes`). Prima la pista che tocca `src/db/`.
- **Il `critic` si lancia sempre** per le piste che toccano `src/db/` o un calcolo, e **H2 si controlla solo lì**: nessuno
  strumento la misura, e nella seconda ondata il `critic` ha trovato due violazioni.
- **`preview_start` serve il checkout principale, non il worktree**: una pista che vuole provare la propria schermata
  avvia un Vite su un'altra porta e **lo ferma a fine lavoro** (verificando la riga di comando del processo).
- **I documenti condivisi** (README del piano, ADR, storia, questo file) li scrive solo il coordinatore a fine ondata.
  Numeri riservati: **D50, D51**. **Dì a ogni pista da quale commit partire** (`main` aggiornato), o parte da un checkout vecchio.
- Si misura ogni schermata toccata con la skill `measure-screen`, alle cinque larghezze. **Le finestre di sistema non
  si automatizzano con i tasti.** Su un `reset --hard` o un `rm` di massa la modalità automatica si ferma: lo lancia il
  committente, o lo autorizza per iscritto.
- A fine ondata: merge in `main`, pulizia dei worktree e dei branch **già mergiati** (controllando con
  `git rev-list --count main..<branch>` che siano a zero e che il worktree sia pulito).

## Dopo il blocco, l'ordine di D46

4. **Consuntivo** (Step 08) e registrazione del confronto (Step 19). 5. **Mappa** (Step 05). 6. **Itinerario e viaggi**
   (Step 06, Tooltip e Table). 7. **Ottimizzazione** (Step 07, parametri dello Step 08, **matrice costruita ma spenta di
   default**). 8. **Chiusura** del desktop Windows e **1.0.0**.

## Che cosa NON rifare

I blocchi chiusi (1–9 bis) e **le due ondate dei blocchi 10 e 10 bis** (export con QR e privacy dei file, modello e schermata del vettore,
rifiniture del desktop, testi e pulsanti): sono in `main` e verificati. L'origine `app://truck-track` e il nome della
cartella dei dati «Truck Track» non si cambiano mai. Il cloud (Step 12 e 13) è in sospeso: non si apre senza il
committente.
