# Riprendi qui

Punto di ripartenza per una nuova sessione. Dice **dove siamo, che cosa non rifare e che cosa fare
adesso**, e nient'altro.

**Che cosa non c'è più qui, e dove è andato.** Questo file portava la storia di sette blocchi ed era
arrivato a seicento righe. La storia sta in [storia.md](storia.md); le misure di stato nella tabella
del [README](README.md), che è l'unico posto in cui si aggiornano; i motivi delle scelte in
[00-decisioni-tecniche.md](00-decisioni-tecniche.md).

**Ultimo aggiornamento:** 9 novembre 2026 · **Blocco 11 aperto in anticipo, parte Windows fatta** (il
programma desktop e la prima alpha dell'installatore) · **un ADR nuovo, [D41](00-decisioni-tecniche.md)**
· **Step 11 a 7/24, 2 a metà** · prima, il 20 agosto: blocco 9 bis chiuso, Step 18 chiuso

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
per sviluppare), ed esiste la **prima alpha dell'installatore, 0.0.1**, provata dal committente. **Il
blocco non è chiuso**: restano macOS, firma, aggiornamento automatico e tre rifiniture del guscio, tutte
caselle dello Step 11 con la loro condizione.

- **L'installatore si costruisce solo quando il committente lo chiede** (`npm run dist:win`), non alla
  fine di ogni step; **la prossima versione è la 1.0.0**, salvo alpha esplicita. Regola in `CLAUDE.md`.
- **Non si cambiano mai** l'origine `app://truck-track` e il nome della cartella dei dati «Truck
  Track»: un cambio non dà errore, il programma riparte vuoto.
- **Da provare ancora**, perché non è stato provato dentro Electron: il salvataggio del backup fino al
  file scritto e l'importazione di un backup. Se il file esce vuoto, il primo sospetto è
  `src/db/backup.ts:34`, che revoca l'URL del blob subito dopo `click()`.
- **Su Windows `npm run verify` esce rosso, e lo era già su `main`**: il checkout ha fine riga CRLF
  (`core.autocrlf=true`, `format:check` segnala 387 file) e `scripts/guardrails.mjs` confronta percorsi
  con `/` (4 violazioni HARD che non esistono). Tipi, test e lint passano; i guardrail misurano solo
  `src/`, quindi `electron/` si controlla a mano. Si corregge insieme: vedi i debiti.

## La prossima cosa da fare

**Blocco 10 — export.** Il prompt pronto da incollare è in fondo a questo documento.

[Step 10](10-export.md) — 15 caselle, non iniziato — più l'esportazione rimasta fuori dallo
[Step 09](09-report-grafici.md). GPX, KML, CSV e PDF **scritti una volta sola**, invece che una volta
per ogni schermata che li chiede: è il criterio che ordina il piano da [D14](00-decisioni-tecniche.md),
togliere lavoro doppio. Viene adesso perché è il primo blocco che non dipende da una decisione ancora
aperta del committente: il guscio desktop (11) e il cloud (12) dipendono entrambi da
[D27](00-decisioni-tecniche.md).

## Cose da sapere prima di toccare il codice

- **Regole vincolanti:** `CLAUDE.md` alla radice. Un componente per file, massimo 350 righe, niente
  `any`, la UI non importa mai Dexie direttamente, ogni chiamata esterna passa da
  `src/services/cache.ts`, due sole soglie responsive (`tablet:`, `desktop:`) più `touch:`.
- **Prima di dichiarare finito qualcosa:** `npm run verify`. **Non piparlo in `tail`, `head` o
  `grep`**: l'esito osservato diventerebbe quello della pipe e un passo fallito passerebbe per verde.
- **Se una schermata cambia forma:** la skill `measure-screen`, che sa già dove il metodo di misura
  ha **otto** punti ciechi (lo pseudo-elemento con cui `Switch` allarga la propria area toccabile
  conta come 4 px di sbordo dipinto; un controllo disabilitato risulta sempre `0/4`).
  **Prima di chiudere un blocco:** la skill `close-block`.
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
3. **Il pannello della ripartizione non dichiara l'obiettivo che sta minimizzando.** Trovato dalla
   rilettura del blocco 6 ter: dice quali vincoli applica e quali no, ma non che il numero da
   minimizzare è il costo in euro — cioè proprio il numero che l'utente sta accettando. Step 07.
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

7. **Il suggeritore di consumo anomalo non distingue «nessuna anomalia» da «niente da
   confrontare».** `fleetConsumptionAnomalies` chiama `consumptionAnomaly` sui litri che
   `computeCost` ricava dal consumo del mezzo: su un mezzo **senza** consumo misurato lo scarto è
   zero per costruzione, quindi non produrrà mai un suggerimento — e l'elenco vuoto si legge come
   «va tutto bene». La scheda del mezzo il caso lo dichiara già dal blocco 9; il suggeritore no.
   Trovato dal `critic`, blocco 9. Non è una regressione: era così anche prima, ma prima lo era per
   **tutti** i mezzi e nessuno poteva accorgersene.

8. **I nove pulsanti spenti senza spiegazione.** `disabled={!companyId}` in `TripsPage`,
   `DepotsPage`, `FleetPage`, `DriversPage` e `MaintenancePage`, più `disabled={!depotId}` nel form
   del viaggio: chi ci arriva senza titolare, senza sede o senza mezzi trova un pulsante spento e
   nessuna riga che dica perché. Il blocco 9 bis li **previene** per chi arriva dal percorso guidato —
   il riquadro del cruscotto dice esattamente che cosa manca — ma non li corregge dove stanno: sarebbe
   stato un giro su nove schermate dentro un blocco che ne apriva una nuova. Si chiude quando quelle
   schermate si riaprono per altro, con la stessa frase in un posto solo — [D40](00-decisioni-tecniche.md).
9. **L'invariante «una sola sede predefinita» vive fuori dal repository**, e da oggi gli scrittori
   sono **due**: `DepotFormDialog` e il passo 2 del percorso guidato, che la mantengono entrambi a
   mano e fuori transazione. Il commento di `DepotFormDialog` diceva che andava rivista «se un giorno
   arriva un secondo scrittore»: quel giorno è arrivato. La strada è spostarla dentro `depotRepo` con
   una `db.transaction`.
10. **I testi che dicono «browser» nel programma desktop.** Il primo avvio dice «L'archivio di questo
    browser è vuoto», le Impostazioni «I dati vivono in questo browser», la chiave «Resta su questo
    browser»: nel desktop non è vero. Il committente l'ha **rimandata ai prossimi step** il 9 novembre
    2026; è una casella dello [Step 11](11-electron.md), con le righe di codice e la condizione che la
    porta in un blocco — [D41](00-decisioni-tecniche.md).
11. **Su Windows `npm run verify` è rosso per due difetti dell'ambiente, già presenti su `main`.** Il
    checkout ha fine riga CRLF (`core.autocrlf=true`): `format:check` segnala 387 file, compresi quelli
    mai toccati. E `scripts/guardrails.mjs` (e l'hook `.claude/hooks/guardrails.mjs`) confrontano
    percorsi con `/`: su Windows non riconoscono `src/db/` e `src/services/` e segnalano quattro
    violazioni HARD che non esistono. Misurato su una copia pulita di `main`. La strada: un
    `.gitattributes` con `eol=lf` e una rilettura del checkout, e percorsi normalizzati negli script —
    insieme alla casella «i guardrail coprono `electron/`» dello [Step 11](11-electron.md). Finché non si
    fa, i controlli veri sono `npx tsc -b`, `npx vitest run`, `npx oxlint`, `npx prettier --check` sui
    file toccati e `npm run checkboxes`.

_I debiti «`src/app/data.ts` interroga Dexie direttamente» e «un errore che non passa da `showError`
in `CompanyCard.tsx`» sono chiusi e non compaiono più: il primo era l'ultima eccezione H4, il
`critic` del blocco 7 ha corretto il secondo mentre era già dentro quel file per il logo._

## Decisioni che aspettano ancora il committente

- **La domanda di [D27](00-decisioni-tecniche.md), che è la più importante di tutte:** _chi installa
  il programma e chi lo apre da un link devono vedere gli stessi dati?_ Da lì dipendono Electron,
  SQLite, la copia remota e lo Step 12. Due caselle dello Step 11 sono marcate come scommesse su
  quella risposta.
- **Step 08:** se le voci di costo si possano **sovrascrivere a consuntivo** con il valore reale, e
  con esse il confronto preventivo/consuntivo. Sono la stessa cosa vista da due lati, richiedono un
  modello del consuntivo e valgono da sole quanto un blocco.
- **Step 13:** se e quando introdurre account e aziende condivise. La raccomandazione era Supabase, e
  va **riletta contro i vincoli di D27** invece che presa com'è.
- **Step 19:** cinque decisioni sul confronto fra vettore e mezzo proprio — zona uguale a regione, un
  vettore o più, listino datato o sovrascritto, dove si apre, solo titolari aziendali. Ognuna ha
  raccomandazione e motivo nel [file dello step](19-confronto-vettore.md). **Nessuna blocca il blocco
  10**: servono prima di scrivere il blocco 10 bis, e ognuna si chiude con un ADR.
- **Step 06:** se il riordino delle tappe a trascinamento serva davvero. La domanda è tiepida: il
  riordino a frecce funziona ed è accessibile da tastiera.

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

Da incollare così com'è in una sessione nuova, in modalità multiagente (ultracode). **Lavora su più
piste in parallelo**: la prima parte è il prompt di coordinamento, la seconda il brief completo della
pista A, che è quella che c'era già.

---

Progetto Truck Track. Questa sessione è **di coordinamento**: lavori su **più piste in parallelo**,
ognuna in un worktree proprio, e tu dividi, controlli, integri. Il committente vuole vedere più step
avanzare insieme.

## Prima di cominciare

1. Leggi `CLAUDE.md`, `docs/work-plan/README.md` (stato globale) e `docs/work-plan/RIPRENDI-QUI.md`
   fino a «Prompt per la prossima sessione». La regola sul fan-out vale: **si raggruppa per file,
   dieci agenti sono già molti**, e ogni verdetto che ribalta qualcosa passa da qualcuno che parte
   dall'ipotesi opposta.
2. **Fai al committente una domanda sola, subito**, con le decisioni qui sotto che bloccano una pista.
   Le piste che non dipendono da una risposta partono **senza aspettare**.
3. **L'installatore non si costruisce se il committente non lo chiede** (la prossima versione è la
   1.0.0): nessuna pista lancia `npm run dist:win`. Per provare il programma c'è
   `npm run electron:start`.
4. Su Windows `npm run verify` è rosso per due difetti che c'erano già su `main` (debito 11). I
   controlli veri sono `npx tsc -b`, `npx vitest run`, `npx oxlint`, `npx prettier --check` sui file
   toccati e `npm run checkboxes`. **Non piparli in `tail`, `head` o `grep`.**

## Le piste, e che cosa possiede ognuna

Ogni pista parte da `main` su un branch suo e lavora in un worktree suo. **Un file ha un solo
proprietario**: se una pista ha bisogno di un file di un'altra, si ferma e lo dice al coordinatore.

| Pista                                | Lavoro                                                                                                                                                                                                                                                                                                                                                                                        | Possiede                                                                                                                                                                                                                                                                  | Parte                                                 | Branch                        |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------- |
| **A — export, parte pura**           | [Step 10](10-export.md): generatori GPX, KML, GeoJSON; CSV di tappe, rendiconto e serie dei grafici (**un modulo solo**, tre chiamanti); JSON di un viaggio reimportabile; collegamenti Google Maps e Waze, copia degli indirizzi. **Senza interfaccia e senza PDF**: sono la seconda ondata                                                                                                  | `src/services/export/**` e un helper di download nuovo in `src/lib/` — **non** `src/db/backup.ts`                                                                                                                                                                         | subito                                                | `blocco10/export-puro`        |
| **B — vettore, modello**             | [Step 19](19-confronto-vettore.md), solo il modello: `Carrier` e listino per zona, parametri accessori, `version(n)` di Dexie e passo di backup (`BACKUP_SCHEMA_VERSION` 5 → 6, Dexie 4 → 5, [D31](00-decisioni-tecniche.md)), repository e hook, `carrierCost` pura con l'avviso di soglia e i test sui valori della fattura, regione del geocoder come campo opzionale. **Senza schermata** | `src/entities/carrier*`, **tutto `src/db/`**, `src/services/carrierCost*`, l'hook in `src/app/data.ts`                                                                                                                                                                    | **dopo la risposta alle cinque decisioni dello step** | `blocco10bis/vettore-modello` |
| **C — desktop e strumenti**          | Le rifiniture dello [Step 11](11-electron.md): menu contestuale, indurimento della finestra (**misura prima** che negare i permessi non rompa `navigator.storage.persist()`), e il debito 11: `.gitattributes` con `eol=lf`, percorsi normalizzati in `scripts/guardrails.mjs` e nel suo hook, guardrail estesi a `electron/` (con il falso positivo di H5 su `net.fetch` dichiarato)         | `electron/**`, `scripts/**`, `.claude/hooks/**`, `.gitattributes`, `electron.vite.config.ts`                                                                                                                                                                              | subito                                                | `desktop/rifiniture`          |
| **D — interfaccia e debiti piccoli** | I testi che dicono «browser» nel desktop (casella dello Step 11: righe citate nel file) con un lessico che dipende da dove gira il programma, e il debito 8 (nove pulsanti spenti senza spiegazione, **la stessa frase in un posto solo**)                                                                                                                                                    | `src/app/startup/FirstRunScreen.tsx`, `src/features/settings/{ArchiveCard,DataManagementCard,BackupAgeNote,RoutingServiceCard}.tsx`, `src/features/onboarding/ApiKeyStep.tsx`, `TripsPage`, `DepotsPage`, `FleetPage`, `DriversPage`, `MaintenancePage`, `TripFormDialog` | subito                                                | `ui/testi-desktop-e-pulsanti` |

**Seconda ondata, dopo il merge della prima** — dipende da file e interfacce che la prima scrive:

- **A2 — export, interfaccia e PDF:** il menu «Esporta» nel pianificatore e nei report, il foglio di
  viaggio, il PDF con la mappa, il riepilogo costi, la stampa del cruscotto. Dopo la conferma della
  libreria PDF e del codice QR, e dopo D (tocca le stesse pagine).
- **B2 — vettore, schermata** (riusa CSV e PDF di A), e il debito 9 — l'invariante «una sola sede
  predefinita» dentro `depotRepo` con una `db.transaction` — che tocca `src/db/` e quindi aspetta B.

## Le regole del lavoro in parallelo

- **I documenti condivisi li scrive solo il coordinatore**, a fine ondata: `README.md` del piano,
  `00-decisioni-tecniche.md`, `storia.md`, `RIPRENDI-QUI.md`. Ogni pista aggiorna **soltanto il proprio
  file di step** (caselle e intestazione) e consegna una **nota per l'ADR**: la scelta e il motivo, i
  difetti trovati misurando con il numero, i limiti. Numeri riservati: **D42 (A), D43 (B), D44 (C),
  D45 (D)**.
- **Solo la pista A può aggiungere dipendenze** (`package.json`), e **dopo la conferma esplicita del
  committente**: peso sul bundle, licenza, manutenzione. Prima la stampa del browser, poi una libreria.
- Ogni pista: il `supervisor` sul piano se tocca più di 3 file, cambia lo schema o porta un layer nuovo;
  il `critic` a fine lavoro, **sempre** per B (tocca `src/db/` e un calcolo di costi). Lancialo sul
  codice già scritto e **leggi il rapporto prima di dichiarare finito**.
- Una schermata toccata si misura con la skill `measure-screen` alle cinque larghezze.
- **Non si automatizzano le finestre di sistema con i tasti** (salvataggio, installatore): il salvataggio
  del backup fino al file e l'importazione di un backup dentro Electron li prova il committente.
- **Integrazione, in quest'ordine:** C, D, A, B — prima gli strumenti che sistemano i controlli su
  Windows, poi la pista che tocca più pagine, poi quelle che si appoggiano su `src/db/`. Merge
  `--no-ff` in `main`, tipi, test, lint e `checkboxes` rilanciati **su `main`**, i documenti scritti con
  la skill `close-block`, e **push di `main`**, come sempre.

## Le decisioni da chiedere subito

1. **Le cinque dell'[Step 19](19-confronto-vettore.md)** — zona uguale a regione, un vettore o più, listino
   datato o sovrascritto, dove si apre, solo titolari aziendali. Ognuna ha una raccomandazione e il
   motivo: se il committente risponde «le raccomandazioni», sono prese, e si scrive un ADR. **B non parte
   senza.**
2. **PDF e codice QR:** si parte dalla stampa del browser? Se serve una libreria, quale, con peso,
   licenza e manutenzione. **A2 non parte senza.**

## Che cosa NON rifare

I blocchi chiusi (1–9 bis) e **il programma desktop per Windows**: l'origine `app://truck-track` e il
nome della cartella dei dati non si cambiano mai, il renderer di produzione è la build Vite, e l'unica
cosa aperta dello [Step 11](11-electron.md) è nelle sue caselle. Ogni pista, prima di scrivere, legge
il proprio step per intero e la sezione «Che cosa NON comprende» che lo riguarda.

---

**Il brief completo della pista A** — il blocco 10 — è quello che c'era già, e segue. Le altre piste
hanno il loro nel file dello step.

### Pista A — il blocco 10, export

## Leggi prima

`CLAUDE.md` alla radice e `docs/work-plan/README.md`, che è lo stato globale. Poi
[10-export.md](10-export.md) per intero: sono 15 caselle, e tre di loro — l'esportazione dei grafici,
la stampa del cruscotto, il riepilogo costi — arrivano dallo [Step 09](09-report-grafici.md) e sono
lì proprio per non scrivere due volte lo stesso codice ([D14](00-decisioni-tecniche.md)).

Di `00-decisioni-tecniche.md` servono **D12** (monocromatico: un PDF stampato in bianco e nero è il
caso normale, non l'eccezione), **D25** (i dati personali restano nel backup e l'esportazione lo
dichiara — vale anche per un foglio di viaggio con il nome dell'autista) e **D31** (l'esportazione
JSON di un viaggio è **un'altra cosa** dal file di backup: non confondere i due formati né le loro
versioni).

## Perché questo blocco viene adesso

È il primo blocco **in sequenza** che non dipende da una decisione ancora aperta del committente: il
cloud (12) dipende dalla risposta a [D27](00-decisioni-tecniche.md), che non c'è. (Il guscio desktop per
Windows l'ha già fatto il committente in anticipo, e non dipendeva da D27: vedi «Il programma
desktop» in cima.) E arriva dopo il 9 bis perché ora esiste davvero un percorso completo da
esportare — un titolare, una sede, un mezzo e un viaggio si creano senza indovinare nulla.

**Verifica prima di scrivere codice, non assumere.** I dati da esportare esistono già tutti e non
vanno ricalcolati: `useTripSummaries` e `summarizeTrip` per i costi, `VehicleRoute.legs` per la
geometria, `useReportData` per i report. Leggi come sono fatti prima di decidere il formato.

## Che cosa comprende

**I formati geografici** — GPX, KML/KMZ, GeoJSON — dalla geometria dell'itinerario già calcolato.
**I formati tabellari** — CSV delle tappe, CSV del rendiconto, JSON di un viaggio reimportabile.
**I documenti PDF** — foglio di viaggio, mappa statica, riepilogo costi. **La condivisione rapida** —
collegamento Google Maps con le tappe in sequenza, Waze per la tappa successiva.
**Le tre caselle arrivate dai report**: CSV di ogni grafico e stampa del cruscotto.

**Una libreria PDF è una dipendenza nuova**, quindi va **proposta e confermata** prima di aggiungerla
(regole-codice, _Confini del layer dati_ §7): peso sul bundle, licenza, manutenzione attiva. La
stampa del browser è l'alternativa da valutare per prima, e per la mappa statica va verificato che
cosa MapLibre sa già esportare.

## Che cosa NON comprende, ed è deliberato

**Il file di backup non si tocca.** `exportAll()` e la catena di `backupUpgrades.ts` sono un'altra
cosa: un backup è l'archivio intero e ha una propria versione, un export è un viaggio o un report.
Confonderli vuol dire alzare `BACKUP_SCHEMA_VERSION` per un formato che non c'entra — D31.

**Niente invio per email né condivisione remota**: sono Step 12 e 13, e dipendono da D27.

**Un file esportato esce da un collegamento `<a download>`, e nel programma desktop lo prende
`electron/downloads.ts`**: apre la finestra di salvataggio di Windows con titolo e cartella Documenti.
Ne segue che **un PDF aperto con `window.open(blob:…)` il desktop lo nega in silenzio**
(`setWindowOpenHandler` in `electron/window.ts`, documentato in `navigationPolicy.ts`): per i documenti
si scarica, non si apre. La casella «Stampa nativa» dello [Step 11](11-electron.md) aspetta il foglio di
viaggio di questo blocco.

I nove pulsanti spenti senza spiegazione (debito 8) e l'invariante della sede predefinita (debito 9)
restano dove sono, a meno che tu non riapra proprio quelle schermate per altro.

## Le cose già verificate che ti risparmiano un giro

1. **`npm run verify` esce verde su Linux e macOS, e rosso su Windows per due difetti
   dell'ambiente già presenti su `main`** (debito 11): se lavori su Windows, i controlli veri sono
   `npx tsc -b`, `npx vitest run`, `npx oxlint`, `npx prettier --check <i file toccati>` e
   `npm run checkboxes`. I numeri stanno nella tabella del README, che è l'unico posto in cui si
   aggiornano. **Non piparlo in `tail`, `head` o `grep`**: è successo, e l'esito osservato diventa
   quello della pipe.
2. **`npm run checkboxes` esce verde.** Rilancialo dopo aver spuntato.
3. **`npm run guardrails` ha zero eccezioni dichiarate**, e il file più lungo è
   `useAssignmentDraft.ts` a **349 righe su 350**: se lo tocchi, va spezzato prima. Conta le righe
   **prima** di scrivere, non dopo.
4. **La formattazione dei numeri e delle date ha un modulo solo**, `src/lib/format.ts`, e «oggi» si
   chiede a `todayIso()` di `src/lib/day.ts` — mai a `new Date().toISOString()`, che in Italia di
   sera sbaglia giorno. Un CSV con le date sbagliate non se ne accorge nessuno.
5. **Il costo di un viaggio si calcola alla sua data**, e le voci attive dipendono dalla specie del
   titolare: `computeCost` vuole `date` e `activeItems` — D33 e D39. Un rendiconto esportato che
   li dimentica mostra numeri diversi dalla schermata da cui è uscito.
6. **Se tocchi una schermata, misurala con la skill `measure-screen`**: sa già di **otto** trappole,
   l'ultima dal blocco 9 bis — un controllo **disabilitato** risulta sempre `0/4`, e non è un
   bersaglio sotto misura.

## Disciplina

Il `supervisor` sul piano prima di scrivere: quindici caselle toccano più di 3 file e con ogni
probabilità introducono un layer nuovo, quindi è sopra soglia. Il `critic` a fine lavoro se tocchi
`src/db/`, il calcolo dei costi, o più di 80 righe.

**Una cosa che il blocco 9 bis ha imparato e vale qui:** un dato letto con `useLiveQuery` mentre
cambia il titolare è ancora quello di prima. Chi esporta legge molte tabelle insieme — verifica che
appartengano tutte al titolare che l'utente sta guardando, invece di fidarti dell'ordine delle
risposte.

## Cosa NON rifare

I blocchi **1, 2, 2 bis, 3, 4, 5, 6, 6 bis, 6 ter, 7, 8, 9 e 9 bis** sono chiusi. In particolare: le
anagrafiche, il modello dei costi, la ripartizione, i report, l'area personale e il primo avvio
guidato non si riaprono. Se ti sembra che manchi qualcosa in uno di quelli, la risposta è quasi
sempre in [storia.md](storia.md) o nell'ADR — vai a leggere prima di riscrivere.

**Il programma desktop per Windows (blocco 11, parte fatta) non si riscrive**: l'origine
`app://truck-track` e il nome della cartella dei dati non si cambiano, il renderer di produzione è la
build Vite e non lo costruisce electron-vite, e **l'installatore non si costruisce se il committente
non lo chiede** (la prossima versione è la 1.0.0). Se ti sembra che manchi qualcosa, guarda lo
[Step 11](11-electron.md): ogni cosa aperta è una casella con la sua condizione.
