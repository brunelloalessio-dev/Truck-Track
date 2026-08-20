# Riprendi qui

Punto di ripartenza per una nuova sessione. Dice **dove siamo, che cosa non rifare e che cosa fare
adesso**, e nient'altro.

**Che cosa non c'è più qui, e dove è andato.** Questo file portava la storia di sette blocchi ed era
arrivato a seicento righe. La storia sta in [storia.md](storia.md); le misure di stato nella tabella
del [README](README.md), che è l'unico posto in cui si aggiornano; i motivi delle scelte in
[00-decisioni-tecniche.md](00-decisioni-tecniche.md).

**Ultimo aggiornamento:** 20 agosto 2026 · **Blocco 9 chiuso** (area personale) · **un ADR nuovo,
[D39](00-decisioni-tecniche.md)** · **uno step nuovo, il 18**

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

## La prossima cosa da fare

**Blocco 9 bis — primo avvio guidato.** Il prompt pronto da incollare è in fondo a questo documento.

[Step 18](18-primo-avvio-guidato.md) — 14 caselle, step nuovo chiesto dal committente il 20 agosto:
chi apre l'applicazione e sceglie «Parti da zero» viene lasciato davanti a un'applicazione vuota. Il
minimo per pianificare un viaggio sono tre cose in un ordine obbligato — titolare, punto di partenza,
mezzo — e nessuna schermata lo dice. Viene adesso perché il suo primo passo chiede «azienda o garage
personale», e quella scelta esiste solo dal blocco 9.

## Cose da sapere prima di toccare il codice

- **Regole vincolanti:** `CLAUDE.md` alla radice. Un componente per file, massimo 350 righe, niente
  `any`, la UI non importa mai Dexie direttamente, ogni chiamata esterna passa da
  `src/services/cache.ts`, due sole soglie responsive (`tablet:`, `desktop:`) più `touch:`.
- **Prima di dichiarare finito qualcosa:** `npm run verify`. **Non piparlo in `tail`, `head` o
  `grep`**: l'esito osservato diventerebbe quello della pipe e un passo fallito passerebbe per verde.
- **Se una schermata cambia forma:** la skill `measure-screen`, che sa già dove il metodo di misura
  ha **sette** punti ciechi (l'ultimo dal blocco 9: lo pseudo-elemento con cui `Switch` allarga la
  propria area toccabile conta come 4 px di sbordo dipinto, su ogni schermata che ne contenga uno).
  **Prima di chiudere un blocco:** la skill `close-block`.
- **Niente memoria dell'agente su questo progetto.** Tutto ciò che deve sopravvivere alla sessione va
  scritto in un file Markdown nel repository. E ogni cosa vive **in un posto solo**: la tabella di
  `CLAUDE.md` dice quale.
- **Il fan-out multiagente si divide anche senza aspettare, dove due fasi non condividono un file.**
  Regola nuova in `CLAUDE.md`, dal blocco 7: l'ordine di un blocco vincola solo ciò che dipende
  davvero da un'interfaccia non ancora scritta, non tutto ciò che è elencato vicino nel piano.

### Le regole nate dai blocchi precedenti, che restano vive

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
- **Il metodo di misura ha una settima trappola.** Lo pseudo-elemento con cui `Switch` allarga la
  propria area toccabile conta come 4 px di sbordo dipinto su ogni schermata che contenga un
  interruttore. Se `measure-screen` dice «da guardare» e l'unico rilievo è un `button.relative` da
  4 px, **è quello** — la skill lo scrive.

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
   effetto all'apertura, e il linter lo segnala su tutti (17 avvisi oggi, contando anche i tre
   dialoghi nuovi del blocco 7 con lo stesso schema). Non è otto difetti diversi, è uno schema solo e
   coerente; se un giorno si cambia, si cambia in blocco — la strada è rimontare il dialogo con `key`
   invece di riempirlo.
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

Da incollare così com'è in una sessione nuova.

---

Progetto Truck Track. Oggi si fa il **blocco 9 bis — primo avvio guidato**, e solo quello.

## Leggi prima

`CLAUDE.md` alla radice e `docs/work-plan/README.md`, che è lo stato globale. Poi
[18-primo-avvio-guidato.md](18-primo-avvio-guidato.md) per intero: le quattro decisioni le ha già
prese il committente il 20 agosto 2026 e sono scritte lì con il loro esito, quindi **non c'è niente
da chiedere prima di cominciare**.

Di `00-decisioni-tecniche.md` servono **D28** (perché la schermata di primo avvio non dice
«benvenuto», ed è il vincolo più stretto di questo blocco), **D12** (l'identità è monocromatica: le
illustrazioni grandi non fanno eccezione, ed è una decisione già presa) e **D39** (il contrassegno di
specie, che il primo passo del percorso deve chiedere).

## Perché questo blocco viene adesso

Il passo 1 chiede **azienda o garage personale**, e quella scelta esiste solo dal blocco 9: il
contrassegno di specie su `Company` nasce lì. Anche il passo 3 ne dipende — le tipologie di mezzo
proposte cambiano con la specie del titolare, e in un garage sono le tre da patente B.

Non dipende invece dall'esportazione (blocco 10), dal guscio desktop (11) né dal cloud (12), e per
questo non aspetta: serve a **ogni utente nuovo da domani**.

**Verifica prima di scrivere codice, non assumere.** Leggi `src/app/startup/FirstRunScreen.tsx`,
`AppRoot.tsx` e `startupState.ts` così come sono oggi, e `src/features/companies/CompanyFormDialog.tsx`
con il suo `CompanyKindPicker` — il blocco 9 li ha appena toccati, e la scelta di specie è già scritta
lì: il percorso guidato la **riusa**, non la riscrive.

## Che cosa comprende

**Il percorso**, cinque passi più la schermata finale: chi sei (azienda o garage, con il nome), il
punto di partenza, il primo mezzo, i prezzi alla pompa, la chiave OpenRouteService. Gli ultimi due
sono **saltabili**; i primi tre no, perché sono il minimo che rende l'applicazione utilizzabile —
senza sede il pianificatore non calcola nulla, e oggi «Crea e pianifica» resta spento senza dire
perché.

**Ogni passo salva alla conferma**, non alla fine: chi abbandona al secondo passo ritrova la propria
azienda già creata, e il cruscotto gli dice che cosa manca ancora.

**Lo stesso percorso si riapre** da «Nuova azienda» e «Nuovo garage», senza il cappello di benvenuto.

**Le illustrazioni grandi sono monocromatiche**, nella famiglia delle icone dei mezzi: tratto 1,6 px,
`currentColor`, nessun riempimento. Nessuna eccezione a D12.

## Che cosa NON comprende, ed è deliberato

**La schermata di primo avvio non si tocca.** Non dice «benvenuto» per una ragione registrata in
D28: compare anche a chi i dati li **aveva** e li ha persi per uno sfratto del browser, ed è
l'ultimo momento in cui quella perdita si rimedia importando un backup. Il percorso comincia **dopo**
«Parti da zero».

**Nessun dato inventato**: chi vuole provare ha già la terza strada del primo avvio.

**Nessun passo per gli autisti**: vale solo per il titolare azienda, e la rubrica non serve a
pianificare il primo viaggio.

L'**esportazione** resta allo [Step 10](10-export.md), il **registro dei pieni** resta fuori
sequenza, e il **contrassegno di motorizzazione** nel pianificatore e nei report resta il debito 6.

## Le cose già verificate che ti risparmiano un giro

1. **`npm run verify` esce verde.** I numeri stanno nella tabella del README, che è l'unico posto in
   cui si aggiornano. Se diventa rosso, l'hai rotto tu. **Non piparlo in `tail`, `head` o `grep`**:
   è successo, e l'esito osservato diventa quello della pipe.
2. **`npm run checkboxes` esce verde**, e conosce già lo Step 18. Rilancialo dopo aver spuntato.
3. **`npm run guardrails` ha zero eccezioni dichiarate.** Attenzione: il blocco 9 ha dovuto
   **estrarre quattro moduli prima di scrivere** perché sei file erano fra zero e otto righe dal
   limite H3. Conta le righe **prima**, non dopo.
4. **La scelta di specie esiste già**: `CompanyKindPicker` è un gruppo Radix a scelta singola, e
   `CompanyFormDialog` sa già cambiare etichette, campi e testi secondo la specie. Il passo 1 del
   percorso è quel componente, non uno nuovo.
5. **Il selettore di posizione esiste già**: `LocationPicker`, riusato da sedi e luoghi — ricerca
   indirizzo, clic sulla mappa, trascinamento del marcatore. Il passo 2 è quello.
6. **Le icone dei mezzi sono la famiglia grafica da imitare** per le illustrazioni grandi:
   `viewBox 0 0 24 24`, `stroke: currentColor`, `strokeWidth 1.6`, nessun `fill`. Guarda
   `src/entities/vehicle-icons/CarIcon.tsx` prima di disegnare.
7. **Se tocchi una schermata, misurala con la skill `measure-screen`**: sa già di **sette** trappole,
   l'ultima dal blocco 9 — lo pseudo-elemento di `Switch` conta come 4 px di sbordo dipinto, e non è
   un difetto.

## Disciplina

Il `supervisor` sul piano prima di scrivere: il percorso tocca più di 3 file e introduce un
meccanismo nuovo — uno stepper che scrive in archivio a ogni passo — quindi è sopra soglia. Il
`critic` a fine lavoro se tocchi `src/db/` o più di 80 righe.

**Una cosa che il blocco 9 ha imparato e vale qui più che altrove:** quando un form impara una
condizione, **la cercano anche le viste**. Il percorso guidato scrive dati che poi qualcun altro
mostra — verifica che chi li mostra sappia della specie, invece di scoprirlo dal `critic`.

## Cosa NON rifare

I blocchi **1, 2, 2 bis, 3, 4, 5, 6, 6 bis, 6 ter, 7, 8 e 9** sono chiusi. In particolare: le
anagrafiche, il modello dei costi, la ripartizione, i report e l'area personale non si riaprono. Se
ti sembra che manchi qualcosa in uno di quelli, la risposta è quasi sempre in
[storia.md](storia.md) o nell'ADR — vai a leggere prima di riscrivere.
