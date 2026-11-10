# Storia dei blocchi

Che cosa ha chiuso ogni blocco, dal più recente al primo. **Le decisioni e i loro motivi stanno in
[00-decisioni-tecniche.md](00-decisioni-tecniche.md)**; qui c'è il senso di ciascun blocco e i
difetti che ha trovato — che sono la parte che si dimentica per prima.

Questo file è nato con il blocco 6 ter, prendendo la storia da `RIPRENDI-QUI.md`, che era cresciuto
a seicento righe portandosela dietro tutta. Il motivo sta in [D36](00-decisioni-tecniche.md): chi
riapre una sessione ha bisogno di sapere **dove siamo e cosa non rifare**, non di rileggere sette
blocchi. Chi invece si chiede _perché una cosa è come è_ viene qui, e da qui va all'ADR.

I numeri di stato — test, righe, violazioni, misure nel browser — **non stanno qui**: vivono nella
tabella «Stato attuale del codice, misurato» di [README.md](README.md), che è l'unico posto in cui
si aggiornano. Le misure citate qui sotto sono quelle **del giorno del blocco**, e restano com'erano.

---

## Blocchi 10 e 10 bis — La seconda ondata in parallelo · 10 novembre 2026

**Ancora non un blocco chiuso**: due piste, due worktree, un proprietario per file, integrate una per volta con i
controlli su `main` dopo ogni merge. Le scelte sono in [D47](00-decisioni-tecniche.md) e
[D48](00-decisioni-tecniche.md).

- **Prima di partire** il checkout era ancora CRLF (`i/lf w/crlf`) e `format:check` segnalava ogni file: il
  `git rm --cached -r -q . && git reset --hard` su albero pulito, lanciato dal coordinatore con
  l'autorizzazione esplicita del committente, ha chiuso il debito 11. **`npm run verify` è verde su Windows.**
- **A2 — export, interfaccia** ([Step 10](10-export.md), 0/15 → 5/15): menu «Esporta» nel pianificatore e nei
  report, foglio di viaggio e riepilogo costi dalla stampa del browser, stampa del cruscotto, copia degli
  indirizzi, `downloadBackup` sull'helper. Nessun QR, nessuna libreria.
- **B2 — vettore, schermata** ([Step 19](19-confronto-vettore.md), 6/21 → 16/21): il dialogo del confronto, la
  gestione di vettori e listino, la regione salvata e scelta a mano, il limite di ore, `money.ts`, il debito 9,
  `types.ts` spezzato.

**I difetti trovati**, che è la parte che si dimentica per prima:

- **Il `supervisor` ha trovato il buco più grosso del piano di B2 prima che si scrivesse codice**: nessuna
  casella creava un vettore o un listino, quindi la schermata sarebbe nata vuota. Il pedaggio inserito non
  esisteva in `computeCost`, e `blockerFor` voleva una `Stop` mentre la schermata ha un peso digitato.
- **Il `critic` di A2**: due violazioni H2 che nessuno strumento misura. **Il `critic` di B2**: un vincitore con
  l'autista a zero che diceva «Costano uguale», negativi non limitati, un vettore archiviato a dialogo aperto.
- **Il browser automatico non apre il menu Radix con il clic** (si apre da tastiera): limite dello strumento,
  non provato nel mondo reale.
- **`preview_start` serviva il checkout principale e non il worktree**: A2 e B2 hanno avviato un Vite proprio su
  un'altra porta, e quello di A2 è rimasto acceso dopo il lavoro (fermato dal coordinatore, dopo aver letto la
  riga di comando del processo).
- **Costo**: due piste con il loro `critic` hanno portato la finestra da 5 ore da circa il 19% al 57–59% in
  circa mezz'ora; A2 ha usato circa 323.000 token e B2 circa 410.000, con 187 e 246 chiamate di strumento.

- **A3 — privacy dei file e QR** (terza pista, [D49](00-decisioni-tecniche.md)): note delle tappe e autista fuori da
  sette formati di file, dentro il foglio stampato; codice QR con `uqr` misurato sul pacchetto. Il `critic` ha
  approvato senza rilievi bloccanti. **La pista è costata circa 188.000 token** — meno della metà di una delle due
  precedenti — con il compito stretto e i file elencati.
- **Il worktree dell'ultima pista era un checkout vecchio**: partiva da `2572772`, senza `src/features/export`, e ha
  dovuto fare un fast-forward a `main`. **Chi lancia una pista dopo un merge deve dirle da quale commit partire.**
- **Una dipendenza nuova entra in `main` col merge, ma non in `node_modules`**: serve un `npm install` sul
  checkout principale prima di ogni controllo.

**Dopo i merge**: `npm run verify` verde su `main`, 1.003 test su 95 file, H1–H6 a 0; l'installatore è la 0.0.4 alpha.

---

## Blocchi 10, 10 bis e 11 — La prima ondata in parallelo · 9 novembre 2026

**Non è un blocco chiuso: è la prima ondata di una sessione di coordinamento** che ha lavorato su quattro
piste insieme, ciascuna in un worktree proprio, con un solo proprietario per file. Il racconto delle
scelte sta in [D42](00-decisioni-tecniche.md), [D43](00-decisioni-tecniche.md),
[D44](00-decisioni-tecniche.md), [D45](00-decisioni-tecniche.md) e [D46](00-decisioni-tecniche.md).

**Che cosa è entrato in `main`** (quattro merge `--no-ff`, ciascuno con i controlli rilanciati):

- **A — export, parte pura** ([Step 10](10-export.md)): un modulo CSV con tre chiamanti, GPX, KML, KMZ senza
  dipendenze, GeoJSON, JSON del viaggio con versione propria, link Google Maps e Waze, helper di download.
  **Nove caselle `[~]`, nessuna `[x]`**: nessun utente ancora ottiene un file.
- **B — vettore, modello** ([Step 19](19-confronto-vettore.md)): `Carrier` e listino per zona, `carrierCost`,
  Dexie 4→5, backup 5→6, regione dal geocoder. 6 caselle su 21, senza schermata.
- **C — desktop e strumenti** ([Step 11](11-electron.md)): `.gitattributes` con `eol=lf`, guardrail verdi su
  Windows e estesi a `electron/`, menu contestuale, indurimento della finestra. **Scritto, non provato in
  esecuzione.**
- **D — testi e pulsanti**: il lessico del desktop si decide da dove gira il programma, e i pulsanti spenti
  dicono perché. Debito 8 chiuso.

**Cosa è successo, e che cosa si è trovato**

- **I difetti veri sono emersi all'integrazione, non dentro le piste.** Due test della CSP sono diventati
  rossi dopo i merge: per un URL scritto in un **commento** di una pista, e per **cinque host** di link e di
  namespace XML di un'altra. Ogni pista, da sola, era verde.
- **Il lavoro è stato fermato due volte dal limite d'uso di cinque ore**, con i quattro agenti in corso. I
  file sono rimasti nei worktree e gli agenti si sono ripresi con il contesto intatto; i commit provvisori
  `WIP` hanno salvato 32 file. Una prova con un agente Haiku su un lavoro meccanico è costata circa due
  punti: per i controlli e i commit basta, per le scelte no.
- **Debito 8: i pulsanti spenti erano dieci**, non nove, e nessuno si spegne per mancanza di mezzi. In
  `FleetPage` c'era un pulsante che non faceva niente. **Il modello del vettore** ha trovato che `resetDatabase`
  lasciava 2 tabelle su 15.
- **Il committente ha deciso il cloud in sospeso e la 1.0.0 locale** ([D46](00-decisioni-tecniche.md)).

**Quanto è provato.** Su `main`: tipi verdi, 895 test su 78 file, lint a 0 errori, guardrail verdi.
**Non provato**: tutto ciò che sta dentro il programma desktop (menu, indurimento, `storage.persist()` con i
permessi negati, la mappa con la CSP), l'apertura di un file esportato in un'applicazione vera, il testo
del desktop letto da una persona.

---

## Blocco 11, parte Windows — Electron, aperto in anticipo · 9 novembre 2026

Step 11 (7/24, 2 a metà): il blocco **non è chiuso**, e questa sezione racconta solo la parte fatta.
Il committente ha chiesto Electron prima del blocco 10 e solo per Windows, per tenere i dati in una
cartella del computer e non in un browser finché non si fanno il 10 e il 12. Le scelte stanno in
[D41](00-decisioni-tecniche.md); qui il senso, e i difetti.

- **Un guscio basta, e lo strato dati non si tocca.** IndexedDB persiste fra gli avvii con lo schema
  `app://truck-track`, e `navigator.storage.persisted()` vale `true` al primo avvio: lo sfratto del
  browser, che D27 descriveva, qui non esiste. Zero righe di `src/db/` e di `src/`.
- **Due nomi non si cambiano mai**: l'origine `app://truck-track` e la cartella dei dati «Truck Track»,
  che Electron legge da `productName` di `package.json` e **non** dalla configurazione dell'installer.
  Un cambio non dà errore: il programma riparte vuoto. Un test li fissa.
- **Difetti trovati misurando e non leggendo:**
  - electron-vite forza `base: './'` nel renderer di produzione, e con un router a percorsi lo script
    non si carica su `/fleet/abc`: il renderer resta la build Vite, electron-vite costruisce solo il
    processo principale.
  - `await app.whenReady()` al livello più alto di un entry ESM non finisce mai.
  - Una finestra fuori schermo più grande dello schermo viene ridotta in silenzio: le prime immagini
    dell'installer uscivano ritagliate e stirate.
  - **La finestra cresceva a ogni avvio**: 6-7 px passando le misure al costruttore, 1-2 px
    impostandole dopo, per l'arrotondamento di Electron con lo schermo al 110%. La revisione ha poi
    trovato che «solo se cambiata» non bastava: se l'utente ne spostava una, si salvavano anche i
    lati rimasti fermi. Ora si tiene, per lato, il valore già nel file.
  - Il download dal collegamento `<a download>` apriva la finestra di salvataggio intitolata con
    `blob:app://…`.
- **La revisione del `critic` non ha trovato rischi per i dati**, ma otto difetti nel percorso di errore
  e nei casi limite, tutti corretti: tra i più sottili, un avvio fallito a metà che lasciava il processo
  vivo e il blocco di istanza singola preso — il programma «non partiva» più — e il tema nativo che
  lampeggiava a ogni avvio per chi usa il chiaro.
- **Un incidente di metodo, da non ripetere.** Per provare il salvataggio del backup un mio script ha
  mandato una sequenza di tasti a una finestra che non aveva verificato essere quella giusta, e una
  cattura dello schermo ha ripreso per sbaglio un'altra applicazione. Si è fermata ogni automazione
  dell'interfaccia di sistema: la cattura sbagliata è stata cancellata, e le finestre di Windows si
  guardano con `PrintWindow` sulla propria finestra e, se non basta, si lasciano provare a chi le usa.
- **Su Windows `npm run verify` esce rosso per due difetti che c'erano già su `main`**: le fine riga CRLF
  del checkout e i percorsi con `/` di `guardrails.mjs`. Misurato su una copia pulita.
- **Prima alpha dell'installatore, 0.0.1**: 122 MB, `app.asar` 2,6 MB. Installazione silenziosa, avvio e
  disinstallazione provati (i dati restano intatti); le pagine visive le ha provate il committente.
  Regola nata qui: l'installatore si costruisce solo quando lo chiede, e la prossima versione è la 1.0.0.

---

## Blocco 9 bis — Primo avvio guidato · 20 agosto 2026

Step 18 (14/14), lo step nato il giorno prima. Chi apriva l'applicazione e sceglieva «Parti da zero»
veniva lasciato davanti a un cruscotto vuoto con dieci voci di menu: il minimo per pianificare un
viaggio sono tre cose in un ordine obbligato — un titolare, un punto di partenza, un mezzo — e
nessuna schermata lo diceva. Le scelte stanno in [D40](00-decisioni-tecniche.md); qui il senso, e i
difetti.

- **Il percorso è una rotta fuori dal guscio, ed è la prima del progetto.** Fino a ieri ogni rotta era
  figlia di `AppLayout`. Mostrare le dieci voci di menu intorno a chi si sta spiegando quale aprire
  per prima era la contraddizione più diretta possibile — e il selettore in alto avrebbe detto
  «Nessun titolare». Il costo è dichiarato: là fuori non c'è `ConfirmProvider`, e per questo il passo
  dei prezzi **non** riusa `FuelPricesCard`, che da lì chiederebbe una conferma.
- **Ogni passo salva alla conferma, e non alla fine.** Chi abbandona al secondo passo ritrova la
  propria azienda già creata e un cruscotto che gli dice che cosa manca. È la seconda metà della
  promessa: senza il riquadro, «salva alla conferma» sarebbe stato solo un dettaglio implementativo.
- **L'avanzamento non si scrive da nessuna parte.** Non in `Settings`, che è una riga sola per tutti i
  titolari; non in `localStorage`, che sopravvivrebbe a uno sfratto del browser **nascondendolo** —
  il difetto che [D28](00-decisioni-tecniche.md) esiste per togliere. Si deduce dall'archivio, e una
  risposta dedotta non può mentire su un titolare cancellato a mano.
- **La schermata di primo avvio non è stata toccata di una parola.** Cambia solo la funzione passata
  a `choose('empty', …)`. Il cappello «Cominciamo» sta **dopo** la scelta, dove non può più far
  sembrare un primo avvio uguale a una perdita di dati.

### I tre difetti trovati misurando, e non leggendo

- **Il percorso partiva e non si vedeva.** La prima versione riscriveva l'indirizzo con
  `history.replaceState` e basta: a schermo comparivano `/inizia` nella barra degli indirizzi e **il
  cruscotto vuoto sotto**. `createBrowserRouter` fotografa `window.location` quando lo si costruisce,
  e quell'istante era l'`import` di `AppRoot` — l'avvio dell'applicazione, prima che qualcuno
  scegliesse alcunché. Il router ora si costruisce alla prima volta che serve.
- **La seconda azienda mostrava la sede della prima**, già compilata, e alla conferma l'avrebbe
  aggiornata invece di crearne una. `useLiveQuery` restituisce l'elenco precedente finché la query
  nuova non ha risposto, e `companyId` era appena cambiato. Un filtro su `companyId` chiude la classe
  intera, e costa una riga.
- **Un passo poteva aggiornare un mezzo vero credendo di crearne uno.** Trovato dal `critic`: chi
  archivia l'unica sede di un'azienda che ha già dei mezzi torna al passo 2, lo conferma, e arriva al
  passo 3 con un mezzo esistente precompilato sotto il titolo «Il primo mezzo». Il rimedio non è
  un'etichetta più onesta: il percorso modifica **solo ciò che ha creato lui**, e i passi già
  soddisfatti da righe altrui non si attraversano affatto.

### Due cose imparate che valgono oltre il blocco

- **L'ottava trappola del metodo di misura**, e non è un difetto del codice: un controllo
  **disabilitato** risulta sempre `0/4` bersagli raggiunti, perché `Button` porta
  `disabled:pointer-events-none`. Il pulsante «Verifica» della chiave, che nasce spento, compariva a
  tutte e cinque le larghezze come bersaglio sotto misura pur essendo 84×44 — il doppio del minimo.
  Si legge dal `box`. Registrata nella skill e nel frammento, e vale identica su `/settings`.
- **La famiglia grafica è il tratto che si vede, non il numero scritto nel file.** Le illustrazioni
  grandi usano una griglia 96 invece di 24 proprio per **restare** a 1,6 px di tratto: con la griglia
  delle icone, ingrandite a 96 px avrebbero avuto un tratto da 6,4.

### Il costo del blocco, misurato

Sei agenti di esplorazione raggruppati per area — avvio, titolare, sede, mezzo, prezzi, libreria —
per **0,82 M di token**, contro i 2,2 M che il blocco 6 ter aveva speso con venti agenti su
diciassette file. La regola del fan-out dimensionato sui file da aprire ha retto alla seconda prova.
Il `supervisor` ha approvato il piano verificando le cifre a campione e non ha trovato citazioni
false; il `critic` ha trovato i due difetti veri che nessuna verifica meccanica avrebbe visto.

---

## Blocco 9 — Area personale · 20 agosto 2026

Step 15 (16/17, 1 rientrata). Il garage personale è un titolare come un'azienda, e da quella sola
scelta — presa dal committente il 18 agosto e registrata in [D23](00-decisioni-tecniche.md) — discende
quasi tutto il blocco. Le scelte e i loro motivi stanno in [D39](00-decisioni-tecniche.md); qui il
senso, e i difetti.

- **Il contrassegno di specie nasce obbligatorio**, con una `version(4)` di Dexie e il passo `4→5`
  della catena del backup. L'alternativa più economica — un campo facoltativo letto da un accessore
  unico — è stata scartata con il motivo: il predefinito sarebbe vissuto **nel lettore**, e il primo
  lettore che se ne fosse dimenticato avrebbe visto un garage come un'azienda. Il compilatore ha
  ripagato la scelta subito: alzando l'obbligatorietà ha segnalato in una passata **tutti e tre** i
  punti in cui una `Company` nasce — il form, il seme, l'importazione di un backup — più due fixture.
- **«Il garage non entra nelle somme aziendali» è una verifica, e questo è ciò che ha trovato.**
  Nessuna schermata del progetto somma su più titolari: ogni totale in euro scende da un `companyId`
  singolo. La sola falla era **una riga** — `useActiveCompanyId` ripiegava su `companies[0]`, e
  l'elenco è ordinato per **nome**. Un garage chiamato «Auto di casa» sarebbe diventato il titolare
  attivo al primo avvio, e da lì non sarebbe entrato in una somma: sarebbe **diventato** la somma, su
  ogni schermata, in silenzio.
- **Le voci di costo si spengono con un parametro**, e il motivo per cui uno zero non bastava è
  misurato: `hourlyRate = vehicle.driverCostPerHour || rates.defaultDriverCostPerHour` — con `||`,
  azzerare il campo sul mezzo **non azzera niente**, ripiega sulla tariffa dell'azienda. Un viaggio
  personale «senza autista» avrebbe mostrato 30 € di autista. C'è un test che lo dimostra invece di
  un commento che lo afferma.
- **Il confronto dichiarato/effettivo della scheda del mezzo era tautologico, e nessuno lo vedeva.**
  I litri «effettivi» venivano da `computeCost`, che li calcolava dividendo i chilometri per il
  consumo **dichiarato**: lo scarto era **sempre zero** su ogni mezzo termico, e uno zero lì si legge
  come una conferma. Con il consumo misurato in mezzo quel numero comincia a significare qualcosa —
  **anche sui mezzi aziendali**, dove il difetto c'era da sempre. Non era una casella di questo
  blocco: è uscito guardando.
- **Il comparatore riceve l'itinerario invece di chiederne uno per mezzo**, ed è la forma obbligata.
  La chiave di cache di `calculateRoute` contiene gli ingombri del veicolo **anche sul profilo
  `driving-car`, dove a OpenRouteService non vengono nemmeno spediti**: tre automobili di misure
  diverse sullo stesso itinerario avrebbero prodotto tre richieste con corpo identico e tre risposte
  uguali, bruciando tre volte la quota per un confronto solo.
- **Due decisioni del committente hanno tolto lavoro invece di aggiungerne.** I motocicli sono
  cancellati — e con loro cade la domanda sul profilo di percorso, che non ha più un soggetto — e il
  registro dei pieni esce dal blocco con un argomento che regge da solo: fra elettrico, plug-in, GPL
  e metano **un «pieno» non è un'unità sola**, ed è la stessa ambiguità che D33 aveva già dovuto
  separare fra litri e kilowattora.
- **Quattro estrazioni decise prima di scrivere, non scoperte dopo.** `repositories.ts` era a **350
  righe esatte**, `types.ts` e `schemas.ts` a 346, `data.ts` a 342: sei file che il blocco doveva
  toccare avevano fra zero e otto righe di margine su H3. `companyRepo`, gli hook della manutenzione,
  `Company`/`Settings` e i loro schemi sono usciti in moduli propri **prima** che il primo campo
  venisse scritto. La stima della ricognizione diceva 37 file da toccare per l'estrazione: la misura
  ne ha contati **14**, e il `supervisor` aveva ragione a pretenderla invece di accettare la stima.
- **Il `critic` ha trovato un tema, non tre sviste**: l'interfaccia di **scrittura** sapeva della
  specie — il form del mezzo nasconde con cura assi, massa, portata, ADR, costo fisso e autista — e
  quella di **lettura** no. La scheda del mezzo e la tessera della flotta stampavano quegli stessi
  numeri, che per un mezzo di garage sono i **predefiniti della tipologia**: valori mai chiesti né
  confermati, presentati come dati del mezzo. Ha anche trovato una strada per scrivere una partita
  IVA nella riga di un garage — compilarla mentre il selettore è ancora su «Azienda», e cambiarlo
  dopo.
- **La settima trappola del metodo di misura.** Lo pseudo-elemento con cui `Switch` allarga la
  propria area toccabile conta come 4 px di sbordo dipinto su **ogni** schermata che contenga un
  interruttore — `/settings` e `/fleet` comprese, che il blocco non ha toccato. Il sospetto è andato
  prima alla misura e poi al codice, come D22 insegna, e questa volta la misura aveva torto:
  registrata nella skill e nel frammento, non chiusa, perché distinguere uno pseudo-elemento voluto
  da uno sbordo vero vorrebbe dire sapere **perché** un elemento sborda.
- **E un difetto di genere, visto a schermo e non in un file:** creando il garage, la notifica diceva
  «Auto di casa creat**a**» — il femminile di «azienda». Una frase che sgrammatica il proprio soggetto
  è il segnale che l'interfaccia è stata adattata a metà, ed è l'ultima cosa che si legge dopo aver
  creato un garage.

**Fuori dal blocco, su richiesta del committente:** nasce lo [Step 18](18-primo-avvio-guidato.md),
primo avvio guidato, collocato come blocco 9 bis — il suo primo passo chiede «azienda o garage», e
quella scelta esiste solo da qui.

---

## Blocco 8 — Report · 19 agosto 2026

Step 09 (16/18, 2 rientrate) più la sezione 17B dello Step 17 (5/5). Tre parti indipendenti — filtri
e infrastruttura, suggerimenti di ottimizzazione, report di manutenzione — sviluppate in parallelo
perché non condividevano un file, composte in `ReportsPage.tsx` a fine lavoro. Le scelte non ovvie
stanno in [D38](00-decisioni-tecniche.md); qui il senso.

- **I filtri esistono, e su URL.** Intervallo di date e mezzi selezionati, stesso pattern già in uso
  in `useMaintenanceFilters`. Nessun filtro per azienda: senza il contrassegno di specie di
  [D23](00-decisioni-tecniche.md), che nasce nel blocco 9, non c'è un secondo titolare da scegliere —
  esattamente come la casella prevedeva. Un viaggio con più mezzi entra per intero se coinvolge
  almeno uno di quelli scelti: il filtro non spacca il costo di un viaggio condiviso.
- **La cache dei risultati aggregati esiste**, `src/services/reportCache.ts`, e memorizza per
  identità di riferimento — non per hash di contenuto, che su un dato senza `updatedAt` come `Stop`
  costerebbe quanto il calcolo diretto. Il beneficio reale, corretto dopo la revisione del `critic`,
  non è il cambio di filtro (che agisce a valle su dati già calcolati) ma l'aggiunta di un viaggio: un
  nuovo viaggio non ricalcola i riepiloghi di quelli già visti.
- **Il confronto tra mezzi guadagna il consumo reale**, riusando `consumptionAnomaly` del blocco 7
  invece di riscriverla — stesso principio per il €/km di manutenzione, che riusa `actualCostPerKm`.
- **La mappa di calore esiste**, layer `heatmap` nativo di MapLibre esteso in `MapView`/`mapLayers.ts`
  in modo additivo, come `draggableMarkerId` (D37): nessun chiamante esistente cambia comportamento.
  Rampa monocromatica, mai l'arcobaleno predefinito della libreria (D12).
- **Quattro suggerimenti di ottimizzazione, non cinque su cinque non implementabili come il 18
  agosto.** Il blocco 6/7 aveva già aggiunto `Stop.demandPallets`/`Vehicle.capacityPallets` (D24) e
  `consumptionAnomaly`: bastava riusarli. Il limite sul confronto consumo dichiarato/effettivo resta
  — su un mezzo a combustione il "reale" coincide sempre col dichiarato, perché `computeCost` calcola
  i litri proprio a partire dal consumo dichiarato — e va letto come tale, non come un difetto nuovo.
- **17B chiuso**: spesa di manutenzione per mezzo/tipo/mese, la spesa senza mezzo (persone e azienda)
  tenuta separata per decisione presa prima del codice, €/km di manutenzione per mezzo, confronto
  previsto/speso con gli esclusi contati invece di trattati come zero.

**Un bug reale trovato dal `critic`, non dalla lettura.** In `useReportData.ts` il periodo mostrato
dai grafici mensili (`range`) e i confini usati per filtrare i viaggi (`summaries`) venivano calcolati
con due logiche diverse: `range` cadeva sul valore predefinito di otto mesi ogni volta che non
**entrambi** i campi data erano compilati, mentre il filtro applicava ciascun campo per conto
proprio. Con un solo campo impostato — il caso più comune — i KPI mostravano un periodo e il grafico
un altro, sulla stessa schermata. Corretto derivando entrambi dalla stessa fonte: `range` si calcola
per primo, e i confini del filtro si derivano da lui quando l'utente non ha specificato un giorno
esatto.

**Due rilievi minori dello stesso giro, corretti prima di consegnare:** la mappa di calore
riguadrava l'inquadratura solo sul **conteggio** dei punti (`fitKey`), non sulla loro identità — due
filtri con lo stesso numero di tappe ma in un'altra zona non avrebbero fatto ripartire
l'inquadratura; e i suggerimenti di ottimizzazione leggevano tutta la storia dell'azienda invece del
sottoinsieme già filtrato dalle altre schede della stessa pagina. Entrambi corretti, non dichiarati
eccezione.

---

## Blocco 7 — Anagrafiche e cruscotti · 19 agosto 2026

Il blocco più grande del piano — 48 caselle su cinque step — chiuso per intero nell'ordine interno
dichiarato: sedi, aggregazione per mezzo unica, ambiente di test, poi le schermate. Le scelte non
ovvie stanno in [D37](00-decisioni-tecniche.md); qui il senso.

- **Le sedi esistono in scrittura.** `depotRepo` era completo da blocchi ma senza un solo chiamante:
  `/depots` (elenco, creazione, modifica, archiviazione) sblocca la «sede base» del mezzo, e
  `LocationPicker` — ricerca indirizzo, clic sulla mappa, trascinamento del marcatore — nasce come
  componente condiviso invece che scritto due volte per sedi e luoghi.
- **La divergenza di 413 € è chiusa.** `useVehicleStats` non passava `serviceMinutes` a
  `computeCost`; `sumServiceMinutes`, unica implementazione della riduzione, sostituisce sei copie
  della stessa riga in cinque file e chiude l'omissione nella sesta. Verificato dal `critic`: nessun
  rilievo.
- **L'ambiente di test esiste**: `fake-indexeddb`, `jsdom`, Testing Library. Sblocca i test dei
  repository, il ciclo export → import e — per la prima volta — l'`upgrade()` di Dexie stesso, prima
  provato solo a mano nel browser.
- **Sei campi nuovi nel modello, zero migrazioni**: `Vehicle.depotId`/`chassisNumber`/`emptyWeightKg`,
  `Company.logo`, `VehicleRoute.fallbackReason`, `Trip.startTimeMinutes` — tutti opzionali e non
  indicizzati, stesso precedente di `legs` (D32).
- **Il ripiego del routing distingue le proprie cause**, con i codici ORS verificati sulla
  documentazione ufficiale invece che assunti, e la pastiglia «Stima» porta alla chiave solo quando
  inserirla risolve davvero qualcosa — non quando il camion semplicemente non passa da nessuna parte.
- **L'ultima eccezione H4 è chiusa.** `src/app/data.ts` interrogava Dexie direttamente in dodici
  hook: passano tutti dai repository, `scripts/guardrails.mjs` non ha più righe da eccettuare, e
  `src/db/repositories.ts` è arrivato esattamente al limite delle 350 — un rilievo trovato rileggendo
  `RIPRENDI-QUI.md`, non nel piano originale del blocco.

**Tre bug reali trovati dal `critic`, tutti nella stessa manciata di file:** il filtro
«disponibilità» confrontava un istante ISO con un giorno e non trovava mai un mezzo impegnato;
`new Date().toISOString()` al posto di `todayIso()` sbagliava «oggi» nelle ore serali italiane, due
volte nella stessa fase; `useDepots` non filtrava gli archiviati, e senza quel filtro un mezzo
avrebbe potuto scegliere una sede appena archiviata.

**Un difetto trovato misurando, e uno corretto per davvero invece di essere dichiarato eccezione:**
i collegamenti di attribuzione della mappa nascevano a 12 px — crescere a 44 non rompeva nulla
intorno, a differenza del segnaposto (D19), quindi non è diventata una quarta eccezione dichiarata.
**Un falso positivo trovato e documentato nello strumento stesso:** un `<tspan>` di un grafico
Recharts non ha uno sbordo vero — sesta trappola in `scripts/measure-screen.js`.

**Il fan-out si è diviso anche senza controverifica di sequenza, dove due fasi non condividevano un
file** — regola nuova, registrata anche in `CLAUDE.md`. La prova che l'ordine andava rispettato
altrove: la Fase 1 ha deciso solo scrivendo il codice che `useDepots` doveva filtrare gli archiviati.

---

## Blocco 6 ter — Riordino del piano e strumenti · 19 agosto 2026

Non ha toccato il prodotto, tranne una riga: ha riletto il piano per intero — cosa che in sette
blocchi non era mai successa — e ha messo nel repository gli strumenti che erano scritti a parole.
Le scelte stanno in [D36](00-decisioni-tecniche.md); qui il senso.

- **Ogni casella dei diciassette step verificata contro il codice**, con uno scettico su ogni verdetto
  che ribaltava un segno. **Nove ribaltamenti proposti, quattro passati**: la controverifica ne ha
  respinti cinque, e uno dei respinti avrebbe fatto pagare due volte la stessa funzionalità mancante.
- **La sequenza riordinata, e più cose scartate che accolte.** Otto spostamenti proposti, **due**
  reggono al criterio di togliere lavoro doppio. Il blocco 7 **non** si spezza, il blocco 9 **non**
  passa prima dell'8, e le cinque caselle che lo Step 13 ripete dallo Step 12 **restano dove sono**:
  sono strade alternative, non lavoro doppio.
- **Un terzo stato che non doveva esistere.** Contando le orfane sono emerse caselle aperte che non
  appartenevano a nessun blocco e non dicevano che cosa aspettavano. Da oggi sono due stati soli:
  o un blocco, o **la condizione** che ce la porterebbe.
- **La storia è uscita dal punto di ripartenza**, che era a 666 righe, ed è questo file.
- **Le regole hanno una implementazione sola.** L'hook e `npm run guardrails` importano lo stesso
  modulo: finché erano due, l'hook trattava H5 come avviso mentre `CLAUDE.md` lo dichiara bloccante.
- **H3 è entrato nell'hook** — è un conteggio di righe, non una regola ambigua — e **H2 è restato
  fuori con il proprio numero**: 12 falsi positivi su 140 file.
- **`npm run verify` esiste**, ed era una regola attiva e disattesa dal primo giorno.

**Un difetto trovato dalla rilettura, corretto con una riga:** la conferma prima di eliminare
un'azienda nominava «N mezzi, la rubrica e tutti i viaggi», mentre la cancellazione svuota **dodici**
tabelle — i blocchi 4 e 5 le avevano aggiunto autisti, registro, scadenze, prezzi e tariffe senza che
quella riga se ne accorgesse.

**Il `critic` ne ha trovati altri due, negli strumenti stessi**, ed è la prova che la soglia di
revisione vale anche quando il codice non è di prodotto: un commento che diceva il contrario del
codice — corretto il commento, perché il comportamento era quello giusto — e un `npm run checkboxes`
che poteva uscire **verde su un piano rotto**, saltando i file senza caselle. E il primo test scritto
su quelle funzioni ne ha trovata subito una terza: un file vuoto contato come una riga.

**Due difetti trovati misurando, e sono nel frammento di misura stesso.** Provato contro
l'applicazione vera invece di essere consegnato perché sembrava giusto: `elementFromPoint` restituisce
`null` fuori dallo schermo — **17 falsi positivi su una pagina sola** — e sondare gli **angoli** del
quadrato boccia ogni controllo con i bordi arrotondati, **cinque pulsanti da 44×44 esatti dati per
`0/4`**. Più un terzo, che il progetto aveva già pagato a mano: contava un `truncate` fra gli sbordi.
È il motivo per cui il frammento sta in un file invece che nella memoria di chi lo riscrive.

---

## Blocco 6 bis — Il pianificatore su schermo stretto · 19 agosto 2026

- **Il pianificatore su schermo stretto.** Sotto `desktop` un pannello per volta, con due linguette:
  i due pannelli restano **montati** e si nasconde quello che non si guarda, perché smontare
  `MapView` distruggerebbe l'istanza di MapLibre a ogni scambio. Niente schede di Radix: sopra
  `desktop` i pannelli sono visibili insieme, e `forceMount` marcherebbe come nascosto quello non
  attivo.
- **Il riepilogo diventa una riga che si apre**, con lo stato in `useUi` perché deve sopravvivere al
  passaggio da un viaggio all'altro. Elenco delle tappe da 156 a **357 px** a 375; riepilogo da 411
  a **50**.
- **L'intestazione del pianificatore va a capo** invece di stare su una riga sola: tre righe a 375,
  due a 768, una da circa 1.150 in su. Ogni controllo dichiara la larghezza che vorrebbe e il
  pavimento sotto cui non scende, e a decidere quante righe servono è la larghezza vera.
- **I tre sbordi censiti dello Step 16**, con due voci del censimento **corrette dalla misura**:
  «Linea Adriatica» non dipingeva fuori — la tagliava il proprio `truncate` — e la notifica non
  taglia niente, quindi quella casella è **rientrata**.
- **Nove correzioni sul giro di tutte le schermate**, chiesto dal committente a lavoro finito. La
  targa che smette di sparire, i chilometri di una voce di registro, il nome dell'autista, lo stato
  «archiviato», i filtri illeggibili di flotta e manutenzioni, le tessere numeriche, il grafico dei
  costi che mostrava «4k €» al posto di 14.000, e il minimo di 24 px con il mouse dove c'era solo
  `touch:`.
- **Due difetti nati nel blocco stesso**, entrambi trovati misurando: una `className` che varia su un
  contenitore di MapLibre cancella `maplibregl-map` e **il canvas esce dal proprio riquadro**; e le
  linguette che nascondono la mappa la fanno nascere dentro un `display: none` — in Chromium
  funziona, su WebKit **non è verificato**.

---

## Blocco 6 — La ripartizione fra i mezzi · 19 agosto 2026

**15 caselle su 25** dello [Step 07](07-ottimizzazione-vrp.md) — erano zero — più quella del dettaglio
per mezzo dello [Step 08](08-costi-carburante.md), lasciata aperta apposta per questo blocco. Le
scelte stanno in [D34](00-decisioni-tecniche.md); qui il senso.

- **La ripartizione ha una schermata, ed è una sola.** Si apre dal pianificatore, che è il posto in
  cui le tappe esistono. Si scelgono i mezzi, si vede che cosa ne verrebbe fuori e quanto costerebbe
  rispetto a adesso, e **fino al pulsante finale l'archivio non si tocca**.
- **La funzione obiettivo è il costo intero.** Il €/km non sa dire se conviene mandare un secondo
  camion, perché costo fisso e autista — le due voci che si pagano una volta per mezzo — non ci sono
  dentro.
- **La costruzione greedy è miope, e adesso c'è il rimedio.** Una passata di relocate fra i giri
  sposta una tappa da un mezzo all'altro finché il totale scende: valeva 450 € su 2.199 in un solo
  viaggio dimostrativo.
- **Un'assegnazione non ha un `isStale`: si riverifica.** Il percorso ha la fotografia dei propri
  `stopIds`; la ripartizione vive sulle tappe e non ha niente da confrontare. Così si vede anche un
  carico cresciuto **dopo** — misurato: 12.740 di 12.000 kg, senza che nessuno abbia toccato
  l'assegnazione.
- **I mezzi si distinguono per lettera e peso del tratto, non per colore.** La casella chiedeva una
  tinta per mezzo, e [D12](00-decisioni-tecniche.md) riserva il colore agli stati.
- **Spostare una tappa a mano la blocca**, e il blocco vive nella bozza, non in archivio.

**Tre difetti trovati misurando, e non leggendo:** la funzione obiettivo al chilometro; la miopia
della costruzione; e i dati dimostrativi che caricavano **3.660 kg su un furgone da 1.400**, al punto
che una ripartizione corretta sembrava più cara di una impossibile. Un quarto è emerso dalla revisione
e valeva quanto gli altri: cambiando il mezzo unico dall'intestazione, le tappe già assegnate
sarebbero rimaste su un mezzo che il viaggio non aveva più.

---

## Blocco 5 — Il modello dei costi · 19 agosto 2026

**21 caselle su 28** dello [Step 08](08-costi-carburante.md) — erano 8 — più una dello
[Step 02](02-modello-dati.md), quella che il blocco 4 aveva rimandato qui con il motivo scritto. Le
scelte stanno in [D33](00-decisioni-tecniche.md); qui il senso.

- **Il prezzo del carburante ha una data.** Tabella `fuelPrices`, una riga per (azienda, carburante,
  giorno di validità), e `computeCost` riceve **la data del viaggio** come parametro obbligatorio —
  un predefinito a «oggi» avrebbe lasciato il difetto in piedi per ogni chiamante distratto. La
  regola che va conosciuta è il **ripiego**: un viaggio più vecchio di tutto lo storico prende il
  prezzo più vecchio conosciuto, non quello di oggi e non zero.
- **`Settings` si è spezzata in tre.** Restano `currency`, `theme` e `activeCompanyId`; i prezzi sono
  `fuelPrices`, le tariffe operative `companySettings`. Il criterio per il futuro è scritto: **se
  cambiando azienda la risposta cambia, non appartiene alla riga globale**.
- **`Powertrain` è nato separato da `FuelType`**, e il plug-in è l'unico caso a due tratti: fino
  all'autonomia si paga la corrente, oltre il carburante, e la CO₂ esce solo dai chilometri termici.
  `CostBreakdown.fuelLiters` significa da oggi **solo litri**, con `energyKwh` accanto.
- **L'ottimizzatore ha smesso di avere una formula propria.** Era il rilievo più insidioso della
  verifica del 18 agosto: due formule significavano assegnare a un costo e rendicontarne un altro.
- **Il calcolo costi ha dei test**, e sono il debito più economico che il progetto avesse: 21 casi
  con i valori attesi **calcolati a mano nei commenti**, perché un test che rifà la stessa formula
  della funzione verifica solo che la funzione sia sé stessa.

### Due difetti trovati misurando, e nessuno dei due leggendo il codice

1. **Portando un plug-in a «Termica», i due campi elettrici restavano scritti in archivio.**
   `react-hook-form` conserva il valore di un controllo smontato, e il salvataggio riscriveva
   l'autonomia elettrica di un camion a gasolio. Non cambiava nessun costo, ma era un dato falso che
   il primo lettore futuro avrebbe preso per buono. Ora li cancella la **motorizzazione**, non il
   fatto che il campo sia vuoto.
2. **`Number(null)` vale zero**, e un campo facoltativo mai toccato arrivava a `setValueAs` come
   `null`: diventava «questo mezzo ha zero posti a pavimento». Il rimedio è
   `src/features/vehicles/blankableNumber.ts`, e vale anche per i bancali, che avevano lo stesso
   difetto latente dal blocco 3.

---

## Blocco 4 — Manutenzioni e scadenze · 19 agosto 2026

Tutto 17A — **25 caselle su 25** — più due dello [Step 02](02-modello-dati.md), due dello
[Step 03](03-company-flotta.md) e una mezza dello [Step 06](06-pianificazione-percorso.md). Le
scelte stanno in [D32](00-decisioni-tecniche.md); qui il senso.

- **La prima `version(2)` di Dexie**, con quattro riscritture in una perché toccano le stesse righe:
  la rubrica, le due scadenze che lasciano il mezzo, `archivedAt` su mezzi sedi e luoghi, `companyId`
  su tappe e percorsi. Le decisioni vivono in `src/db/maintenanceMigration.ts` — puro, senza Dexie e
  senza `Date.now()` — che l'`upgrade()` e il passo `2→3` del backup **condividono**: era la ragione
  per cui quel modulo era stato previsto, e questo è il blocco in cui è servito.
- **L'intestatario di tre specie**, con il criterio di [D25](00-decisioni-tecniche.md) scritto nel
  catalogo dei tipi invece che ricordato: un tipo dichiara a quali specie si può attribuire, e il
  form, i filtri e la validazione leggono tutti di lì. Cambiando specie da «Mezzo» a «Persona» il
  campo dei chilometri **sparisce** e i tipi passano da revisione e bollo a patente e CQC.
- **Il riquadro delle incombenze legge su tutte le aziende**, ed è la parte che vale di più: una
  scadenza di un'altra azienda compare comunque, con il nome dell'azienda scritto sotto.
- **`companyId` su `Stop` e `VehicleRoute`** toglie a `useCompanyStops` e `useCompanyRoutes` la
  lettura delle tabelle intere di **tutte** le aziende — su `routes` ogni riga si trascinava dietro
  la geometria del percorso.

### Tre difetti trovati misurando, e nessuno dei tre leggendo il codice

1. **Il filtro sugli archiviati aveva riportato dentro il difetto che [D26](00-decisioni-tecniche.md)
   esiste per togliere.** Con i report al valore predefinito, archiviare un mezzo toglieva **4.585 €
   e 6.808 km** da otto mesi di consuntivo già chiuso, mentre la conferma prometteva il contrario. La
   regola che ne è uscita: _si filtra dove una cosa si sceglie, non dove si conta._
2. **A 375 px la riga dell'elenco era illeggibile** — il nome del tipo ridotto a una lettera, «F»,
   perché la pastiglia di stato e i tre pulsanti (sotto `touch:` sempre visibili, 44 px l'uno) si
   prendevano metà riga. Ora va a capo come l'elenco viaggi di [D20](00-decisioni-tecniche.md).
3. **«Da assegnare più avanti» non si riusciva a scegliere** nel dialogo del viaggio nuovo —
   segnalato dal committente mentre il blocco si chiudeva, preesistente e fuori perimetro, corretto
   comunque. L'effetto che precompilava il mezzo dipendeva dal valore, e appena il campo si svuotava
   ci riscriveva dentro il primo mezzo della flotta.

---

## Blocco 3 — Il dettaglio della tappa · 19 agosto 2026

Quattro caselle dello [Step 06](06-pianificazione-percorso.md), una dello
[Step 03](03-company-flotta.md) e due dello [Step 02](02-modello-dati.md). Le scelte stanno in
[D31](00-decisioni-tecniche.md); qui il senso.

- **`StopDetailDialog` è il primo chiamante di `stopRepo.update`.** Carico in kg, m³ e **bancali**,
  tempo di sosta, finestra oraria, priorità, tipologia di mezzo richiesta, note.
- **I bancali di [D24](00-decisioni-tecniche.md) esistono su entrambi i lati**, `Stop.demandPallets`
  e `Vehicle.capacityPallets`, **opzionali**. Il vincolo che li confronta resta al blocco 6, con il
  terzo canale di `AssignmentResult`. I dati dimostrativi li dichiarano su **una sola** delle due
  aziende, apposta: con un caso solo la regola dei due lati non si vedrebbe.
- **`tripRepo.duplicate` ha un pulsante**, nell'intestazione del pianificatore. Le sue due scritture
  sono ora in transazione: finché non aveva chiamanti, un fallimento a metà non lo vedeva nessuno.
- **La catena di innalzamento del file di backup esiste**, `src/db/backupUpgrades.ts`, pura e senza
  Dexie, e gira **prima** di `safeParse`. Con lei il campione congelato
  `src/db/backup-v1.fixture.json`, catturato mentre v1 è ancora la forma in circolazione.
- **Il commento su `assignStopsToVehicles`**: il controllo di capacità cumulativo **è corretto**,
  perché una tappa non è un ritiro, e non va «aggiustato».

**Tre decisioni che vale la pena conoscere prima di toccare qualcosa** — per esteso in D31:

1. **Dexie è rimasta alla `version(1)`.** I quattro campi nuovi non sono indicizzati, quindi non c'è
   niente da migrare, e una `version(2)` per nulla farebbe partire una transazione di cambio versione
   in ogni browser esistente. La **versione del file** invece è andata a 2, e `SCHEMA_VERSION` si
   chiama ora `BACKUP_SCHEMA_VERSION` proprio per non far confondere i due numeri. **Da oggi
   divergono, ed è corretto: riallinearli sembra una correzione e non lo è.**
2. **Il passo `v1→v2` della catena non fa niente, ma esiste.** Senza uno step dichiarato la catena
   non distinguerebbe «versione conosciuta e a posto» da «versione ignota», e il primo passo vero
   verrebbe scritto dal blocco 4 nel momento in cui serve davvero. Un buco nel registro **solleva**,
   e c'è un test che lo verifica.
3. **L'assenza di `priority` _è_ la priorità normale**, e non si scrive mai `'normal'` in archivio:
   «normale» ha una rappresentazione sola. Ne segue che una cancellazione si scrive con `undefined`
   **esplicito** — `Table.update` di Dexie tratta `undefined` come cancellazione della chiave, mentre
   una chiave omessa non è un'istruzione e lascerebbe lì il valore precedente.

**Due cose trovate solo misurando**, che è il motivo per cui si misura:

1. **La notifica della duplicazione diceva il falso.** Prometteva «il mezzo è da assegnare», e il
   viaggio copiato **tiene** il proprio mezzo: ad azzerarsi è l'assegnazione delle singole tappe. È
   stato corretto il messaggio, non il comportamento — tenere il mezzo è la cosa giusta per una
   consegna che si ripete.
2. **Un terzo sbordo orizzontale preesistente**, censito nello [Step 16](16-tablet-e-mobile.md): a
   375 px la notifica di Sonner dipinge 16 px fuori dallo schermo. _Il blocco 6 bis l'ha rimisurato e
   la casella è **rientrata**: il contenitore esce di 16 px ma la pastiglia sta dentro, con lo stesso
   margine da tutti e due i lati, e non intercetta clic — [D35](00-decisioni-tecniche.md)._

### La domanda del committente sul percorso che segue le strade

Posta il 19 agosto 2026 a blocco 3 chiuso, e la risposta misurata è **sì, è già costruito**:
`calculateRoute` interroga OpenRouteService e passa al profilo `driving-hgv` i vincoli veri del mezzo.
**Serve la chiave gratuita**, in Impostazioni → «Servizio di calcolo itinerari»; senza, la linea retta
è il ripiego dichiarato di `src/services/routing.ts`.

**Tre cose però mancano davvero, e sono diventate caselle** dello
[Step 06](06-pianificazione-percorso.md): la pastiglia «Stima» del pianificatore non porta alla
chiave, il ripiego appiattisce cause che vogliono risposte diverse — «per questo mezzo non esiste un
itinerario» è informazione di dominio, non un guasto — e **chi inserisce la chiave non riottiene i
percorsi già salvati**, perché `isStale` guarda solo le tappe. Su un viaggio singolo basta premere
«Calcola itinerario»; sullo storico serve un ricalcolo di massa, che costa quota. _Quella riga
diceva «ed è blocco 6»: il blocco 6 ha deciso di non costruire la matrice distanze, cioè la premessa
a cui la casella era agganciata, e il blocco 6 ter l'ha riassegnata — oggi è **fuori sequenza**, con
la condizione scritta nel [README](README.md)._

**Una quarta cosa è stata chiusa dal blocco 4:** le **tratte** che il client di routing calcolava e
poi buttava. `VehicleRoute.legs` esiste, `routeRepo.save` lo scrive, e ogni percorso calcolato da
oggi le conserva. Al riepilogo per tratta resta il solo componente — e nessuna migrazione davanti,
perché quella premessa era sbagliata: vedi [D32](00-decisioni-tecniche.md).

---

## Blocco 2 bis — La tenuta dei dati · 19 agosto 2026

Le sei caselle di [Step 02](02-modello-dati.md) «Tenuta dei dati» e le tre di
[Step 01](01-fondamenta.md) «Accessibilità». Le scelte stanno in [D28](00-decisioni-tecniche.md) e
[D29](00-decisioni-tecniche.md).

- **Il primo avvio è una scelta esplicita.** `ensureSeeded()` non esiste più: chi apre un archivio
  vuoto sceglie fra partire da zero, importare un backup e caricare i dati dimostrativi — e il titolo
  dice il fatto, «l'archivio di questo browser è vuoto», non «benvenuto». **La traccia della scelta
  vive dentro l'archivio**, non in `localStorage`: una sentinella scritta fuori sopravviverebbe allo
  sfratto e lo nasconderebbe.
- **La conservazione si chiede al browser**, dentro un gesto dell'utente. **Misurato: Chromium
  risponde no**, in silenzio, con 341 kB occupati su 4,9 GB concessi.
- **La data dell'ultimo backup si vede**, e oltre i 14 giorni compare una pastiglia nella barra
  superiore.
- **La chiave di OpenRouteService è uscita da `Settings`** e quindi dal file di backup, con due
  serrature sulla stessa porta.
- **L'avvio ha sette fasi e un `try/catch`**, gli eventi Dexie `blocked` e `versionchange` compresi.
- **Gli errori arrivano a qualcuno:** `showError` è l'unico punto di uscita, e c'è un gestore di
  `unhandledrejection`.
- **Accessibilità:** contrasto dei token corretto, `prefers-reduced-motion` rispettato, grafici che
  non animano più per un secondo e mezzo, salto al contenuto.

**Quattro difetti trovati solo misurando:** `onBlocked` cablato sulla fase sbagliata — una schermata
diventata codice morto, trovata dal `critic`; 21 px del pulsante di esportazione fuori dal proprio
bordo a 375 px; 4 px della barra superiore; e un terzo punto cieco nella misura dello sbordo, cioè
l'elemento con `overflow: visible` più largo del proprio riquadro.

---

## Blocco 2 — Il guscio responsive · 18 agosto 2026

Tutte e otto le caselle di 16A. Due soglie sole ([D18](00-decisioni-tecniche.md)), la barra laterale
come pannello con trappola del focus, i bersagli a 44 px con la variante `touch:`
([D19](00-decisioni-tecniche.md)), l'elenco viaggi come struttura sola che va a capo
([D20](00-decisioni-tecniche.md)), e lo sbordo orizzontale portato da 113 px a zero — misurato su
`main` e non sul documento, che è la lezione di [D22](00-decisioni-tecniche.md).

---

## Blocco 1 — Pulizia e piano · 18 agosto 2026

Il primo blocco non ha portato funzionalità: ha riportato il piano a ciò che il codice faceva
davvero, e ha dato al progetto gli strumenti che dichiarava di avere senza averli.

- **`npm run lint` esisteva come promessa e non come comando.** `package.json` dichiarava
  `"lint": "eslint ."` e ESLint non era installato, quindi la Definizione di completato dello
  Step 01 — «`npm run lint` passa pulito» — non era verificabile. Il linter è diventato **oxlint**,
  e il motivo per cui non è ESLint è un blocco a monte verificato e non supposto:
  `typescript-eslint` rifiuta TypeScript 7 — [D17](00-decisioni-tecniche.md).
- **Prettier è stato configurato sui numeri del codice esistente**, non sui valori predefiniti, e la
  riformattazione è andata in un commit dedicato. La curva delle righe riscritte per ogni larghezza
  è in D17, così la scelta si può rivedere sui numeri invece che a memoria.
- **Dexie è tornata dietro il proprio confine** e `Company.color` — scritto e mai letto da quando
  l'interfaccia è monocromatica — è stato tolto invece che riusato ([D16](00-decisioni-tecniche.md)).
- **Il piano è stato riordinato per blocchi di lavoro**, con il criterio che vale ancora oggi:
  togliere lavoro doppio ([D14](00-decisioni-tecniche.md)).
- **Due difetti residui dello Step 14**, che si dava per chiuso: la guardia sulla data del viaggio
  mancava in `TripPlannerHeader`, e due utility `shadow-*` di Tailwind erano rimaste in file di
  libreria, quindi ovunque.

**Una cosa scoperta applicando Prettier, e vale in generale:** un formattatore può violare H3 da
solo. `src/db/seed.ts` era a 321 righe ed è arrivato a 429. Quando un file si avvicina alle 350, il
margine va contato al netto di ciò che il formattatore potrebbe aggiungere.
