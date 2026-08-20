# Proposte da valutare

> **Questo documento non è il piano.** È l'elenco di ciò che un'analisi esterna ha trovato e che
> il piano oggi non copre. Nessuna di queste voci è approvata, nessuna è programmata, e nessuna va
> eseguita finché il committente non l'ha scelta. Quando una voce viene accolta, si sposta nello
> step che le compete e **sparisce da qui**; quando viene rifiutata, resta qui con il motivo del
> rifiuto scritto accanto, perché la seconda volta che qualcuno la ripropone si risparmi il giro.

**Prodotto il 19 agosto 2026**, contro il codice a `main` e contro il piano dopo D23.

**Il 20 agosto 2026** una ricerca mirata — 14 agenti, un catalogo dei campi che l'utente scrive a
mano più una verifica una per una delle fonti esterne candidate a sostituirli — ha aggiunto le voci
**51-54** e arricchito le voci **37, 41, 42, 43** con la fonte concreta (o l'assenza di fonte,
verificata e non ipotizzata). Il vincolo che ha deciso quasi tutto: il prodotto è client-side senza
backend (D04), quindi un'API senza intestazioni CORS non è raggiungibile dal browser dell'utente
finale, a prescindere da quanto sia aperto il dato.

---

## Che cosa è stato fatto, in modo che si possa giudicare quanto fidarsi

Sei agenti hanno guardato il progetto da sei angoli — salute del codice, modello di dominio,
interfaccia e accessibilità, normativa e dati aperti italiani, mercato e prodotto, tecnologie
abilitanti — e hanno prodotto **69 proposte**. Sei revisori indipendenti le hanno verificate una
per una **aprendo i file citati**, con il mandato esplicito di ucciderne il più possibile, e ne
hanno bocciate 9. Un critico di completezza ha poi cercato ciò che i sei si erano passati fra le
dita e ne ha aggiunte 8. Restavano **68**.

Nel frattempo il piano è cambiato sotto l'analisi: il blocco 2 si è chiuso, è nato lo Step 17, e
D22 e D23 hanno corretto un metodo di misura e cancellato il proprietario polimorfo. Le 68 sono
quindi passate da **una seconda rivalidazione** contro il piano di oggi, che ne ha uccise altre 2 e
ha **fuso** i doppioni: 23 delle voci qui sotto nascono dall'unione di due o tre proposte che
agenti diversi avevano trovato per strade diverse, e in ciascuna è scritto da cosa è fusa. Ne
restano **50**.

Che rifornimenti, conducente, import da CSV, prezzi MIMIT, tempi di guida e pedaggi siano stati
proposti ciascuno da due o tre angoli indipendenti non li rende più urgenti — ma è un segnale che
vale la pena registrare, perché nessuno di quegli agenti sapeva cosa stessero scrivendo gli altri.

Quello che è morto per strada vale quanto quello che è rimasto, e conviene saperlo:

- Le proposte su **responsive, bersagli toccabili e controlli nascosti al passaggio del mouse**
  sono cadute quasi tutte: il blocco 2 le ha già fatte.
- Le proposte su **registro di manutenzione, scadenze e avvisi** sono cadute: le copre lo Step 17.
- Le proposte su un **proprietario esplicito o polimorfo dei mezzi** sono cadute: D23 le ha
  esplicitamente chiuse.
- Tre proposte poggiavano su meccanismi **che non funzionano**, ed è stato dimostrato invece che
  supposto: una sentinella in `localStorage` per accorgersi di uno sfratto — ma `localStorage`
  viene sfrattato insieme a IndexedDB; un service worker per un rilascio web che nessuno step
  prevede; un rapporto diagnostico che presuppone utenti e un canale di assistenza inesistenti.
- Diverse proposte ignoravano **`docs/regole-codice.md`**, dove alcune regole che venivano
  presentate come nuove sono già vincolanti e semplicemente non applicate. Quelle non sono idee:
  sono inadempienze, e vanno trattate diversamente.

Un dato di metodo che è emerso da solo, e che è la cosa più utile dell'intera analisi:

> **Il piano è preciso su ciò che ha deciso di fare e cieco su ciò che sta a monte.** Mancano le
> entità che alimentano i calcoli — rifornimenti, cliente, conducente — mentre i loro consumatori
> sono già scritti come caselle. Ed è esattamente lo stesso schema del carico per tappa, che il
> blocco 3 sta per correggere: una casella che presuppone un dato che nessuno produce.

---

## Come leggere questo documento

L'ordinamento **non è per importanza, è per scadenza**, perché è l'unica informazione che si perde
se non la si usa subito. Una voce marcata _prima del blocco 3_ non è più importante di una marcata
_dopo_: è più **deperibile**. Farla al momento giusto costa una riga dentro una migrazione che si
fa comunque; farla dopo costa una migrazione dedicata, con il suo passaggio dal `critic` e il suo
innalzamento del file di backup.

| Gruppo                 | Voci | Che cosa hanno in comune                                                                                          |
| ---------------------- | ---: | ----------------------------------------------------------------------------------------------------------------- |
| **Prima del blocco 3** |    4 | Il blocco 3 è la prossima cosa e migra comunque `Stop` e `VehicleRoute`. Due sono domande da mezz'ora, non lavoro |
| **Prima del blocco 4** |    9 | Il blocco 4 apre la **prima `version(2)` della storia del progetto**. Questo treno passa una volta                |
| Blocco 3               |   16 | Si agganciano al dettaglio tappa                                                                                  |
| Blocco 4               |   10 | Si agganciano a manutenzioni e incombenze                                                                         |
| Blocco 5               |    4 | Si agganciano al modello dei costi                                                                                |
| Blocco 6, 7            |    2 | Ripartizione fra i mezzi, anagrafiche                                                                             |
| Dopo, o trasversali    |    9 | Nessuna finestra che si chiude. Le 4 aggiunte del 20 agosto sono fonti esterne verificate                         |

Le taglie sono quelle del piano: **S** mezza giornata, **M** uno o due giorni, **L** tre-cinque,
**XL** oltre la settimana. Lo stato dice se la voce è **nuova** o **coperta in parte** — dove
«coperta in parte» significa che una casella esiste già e che qui si propone soltanto il pezzo che
quella casella non contiene. Per quelle, il testo dice sempre quale casella e quale pezzo.

---

## Le tre che sceglierei io, se dovessi sceglierne tre

Non sono le più grandi né le più interessanti. Sono quelle il cui costo di rinvio è più alto.

**1 · Il backup di oggi smette di aprirsi il giorno del blocco 4** _(voce 5)_. `backupDataSchema` è
uno `z.object` con le otto tabelle come chiavi **obbligatorie**. Quando il blocco 4 aggiungerà
`maintenanceRecords` e `maintenanceSchedules` — ed è una casella già scritta nello Step 17 — ogni
file esportato prima di quel giorno fallirà la validazione e l'applicazione risponderà «il file non
è un backup valido». Non è una previsione: è la conseguenza meccanica di una casella già decisa. E
il backup è l'unica rete di sicurezza dichiarata contro R03. Serve una catena di innalzamento del
file **prima** della validazione: funzioni pure su un oggetto JSON, non un motore di migrazione.
Finché `SCHEMA_VERSION` vale 1 non c'è nulla da recuperare; dopo il blocco 4 esistono già file che
nessuno saprà più leggere.

**2 · Cancellare un mezzo azzera in silenzio i chilometri e gli euro già registrati** _(voce 14)_.
`vehicleRepo.remove` è una `delete` secca. In `summarizeTrip` il ramo `if (!vehicle) return
emptyCost()` non azzera solo gli euro: distanza e durata del riepilogo vengono lette dal costo, e
`emptyCost()` è zero su ogni campo. Vendere un camion — un'operazione normale — riscrive mesi di
consuntivo all'indietro, e la conferma dice il contrario di quello che accade. È il modo peggiore
di sbagliare per un'applicazione il cui scopo è dire quanto è costato: i numeri cambiano da soli, e
chi se ne accorge dopo smette di fidarsi anche di quelli giusti. La parte che chiude il buco non
richiede migrazione: `inactive` esiste già in `VehicleStatus`.

**3 · Le due domande da mezz'ora prima del blocco 3** _(voci 3 e 4)_. Se una tappa può essere un
**ritiro** oltre che una consegna, la capacità non si misura sulla somma dei carichi ma sul **picco
lungo il giro** — e cambia l'ottimizzatore del blocco 6, non solo un campo. Se il carico si conta
anche in **bancali**, è una terza dimensione di capacità accanto a chilogrammi e metri cubi. Sono
due domande a cui rispondi tu in mezz'ora, e sono l'ultima occasione in cui costano S: il blocco 3
migra `Stop` comunque. Rispondere «no» a entrambe è una risposta perfettamente buona — quello che
costa è non rispondere.

---

## La lista, in breve

Le voci in **grassetto** nella colonna _Quando_ hanno una finestra che si chiude. Il dettaglio di ciascuna è più sotto, con lo stesso numero.

**Le voci segnate «chiusa» sono state fatte**, e restano in elenco con il proprio numero invece di
sparire: il numero è l'identificativo con cui le sezioni di dettaglio qui sotto si citano a vicenda,
e togliere una riga farebbe puntare quei rimandi altrove, in silenzio. Il 19 agosto 2026 il **blocco
2 bis** ne ha chiuse sei — 1, 8, 9, 10, 32, 33 — e ne ha chiusa metà di una settima, la 31: il
ripristino dei dati dimostrativi non cancella più la chiave di OpenRouteService, perché la chiave non
sta più fra le tabelle Dexie. Resta aperto il resto della 31, cioè che l'esportazione non può
verificare che il file sia stato davvero salvato — e su questo si è scelto di **dichiarare il limite**
invece di promettere una verifica che nessuna API del browser permette.

Il **blocco 3**, lo stesso giorno, ne ha chiuse altre tre: la **5**, che era la più deperibile
dell'intero lotto; la **4**, con i due campi opzionali dei bancali; e la **3**, che non era lavoro ma
una domanda — il committente ha risposto, e la risposta sta in [D24](00-decisioni-tecniche.md)
insieme al commento che impedisce di «aggiustare» un controllo che è già corretto.

Il **blocco 4** ha chiuso le voci **6** e **7**, che avevano una finestra che si è chiusa con lui. Il
**blocco 6 ter** ha chiuso la **2** — il cancello unico, il perimetro dei test e i guardrail misurati
sul repository — tranne due pezzi scartati con il proprio numero, `engines`/`.nvmrc` e il flusso di
integrazione continua: [D36](00-decisioni-tecniche.md).

|   № | Quando          | Voce                                                                                                                        | Taglia | Stato              |
| --: | --------------- | --------------------------------------------------------------------------------------------------------------------------- | :----: | ------------------ |
|   1 | **prima del 3** | Un avvio che fallisce non lascia una pagina bianca, e una scrittura che fallisce si vede                                    |   S    | **chiusa** · 2 bis |
|   2 | **prima del 3** | Un cancello unico: i guardrail misurati sul repository, `verify`, e la misura dei test che oggi conta doppio                |   S    | **chiusa** · 6 ter |
|   3 | **prima del 3** | Ritiro contro consegna sulla tappa, e capacità misurata sul picco del carico                                                |   S    | **chiusa** · D24   |
|   4 | **prima del 3** | Bancali come terza dimensione di capacità                                                                                   |   S    | **chiusa** · 3     |
|   5 | **prima del 4** | Il backup di oggi smette di aprirsi il giorno del blocco 4                                                                  |   M    | **chiusa** · 3     |
|   6 | ~~prima del 4~~ | ~~Motrice e rimorchio~~ — **chiusa dal blocco 4**: restano un veicolo solo, D24                                             |   L    | **chiusa**         |
|   7 | ~~prima del 4~~ | ~~Le scadenze non sono tutte del mezzo~~ — **chiusa dal blocco 4**: intestatario di tre specie, D25                         |   S    | **chiusa**         |
|   8 | **prima del 4** | I token di stato non arrivano a 4,5:1 nel contesto in cui l'applicazione li usa                                             |   S    | **chiusa** · 2 bis |
|   9 | **prima del 4** | Nessun rispetto della riduzione del movimento, e tre grafici che animano fuori scala                                        |   S    | **chiusa** · 2 bis |
|  10 | **prima del 4** | Salto al contenuto e focus al cambio di pagina                                                                              |   S    | **chiusa** · 2 bis |
|  11 | **prima del 4** | Un canale unico di annunci per le operazioni asincrone, e il messaggio inglese della casella indirizzi                      |   S    | in parte           |
|  12 | **prima del 4** | Guscio installabile e riavviabile senza rete: manifest, icone, service worker con strategia di aggiornamento dichiarata     |   M    | in parte           |
|  13 | **prima del 4** | Lo Step 11 diventa condizionale, e il backup automatico su cartella esce da lì perché risponde a un rischio a priorità alta |   S    | in parte           |
|  14 | blocco 3        | La provenienza del percorso non arriva dove i numeri si guardano, e il ripiego confonde tre cause diverse                   |   M    | in parte           |
|  15 | blocco 3        | Un viaggio chiuso non si riscrive in silenzio                                                                               |   S    | nuova              |
|  16 | blocco 3        | Indice per azienda su tappe e percorsi, geometria fuori dalla riga, e un seed a volume vero                                 |   M    | in parte           |
|  17 | blocco 3        | Recharts fuori dal chunk d'ingresso                                                                                         |   S    | in parte           |
|  18 | blocco 3        | L'assenza di sbordo orizzontale diventa un test che fallisce da solo                                                        |   M    | in parte           |
|  19 | blocco 3        | Il tempo nel modello: data di calendario e istante di partenza, decisi nella migrazione del blocco 3                        |   M    | in parte           |
|  20 | blocco 3        | Fotografia dei parametri di costo alla chiusura del viaggio                                                                 |   M    | in parte           |
|  21 | blocco 3        | Costo di possesso e costo pieno al chilometro, tenuti separati dal costo di missione                                        |   M    | in parte           |
|  22 | blocco 3        | Riferimento del documento sulla tappa, nello stesso dialogo che il blocco 3 apre                                            |   S    | nuova              |
|  23 | blocco 3        | Esito della tappa: fatta, fallita, parziale — e il motivo                                                                   |   S    | in parte           |
|  24 | blocco 3        | Pedaggio calcolato sui soli chilometri a pedaggio                                                                           |   S    | nuova              |
|  25 | blocco 3        | Le pause obbligatorie del Reg. CE 561/2006 dentro l'orario di arrivo previsto                                               |   M    | in parte           |
|  26 | blocco 3        | Calendario dei divieti di circolazione per i mezzi oltre 7,5 t                                                              |   S    | nuova              |
|  27 | blocco 3        | La tappa si seleziona solo con il mouse, e il focus si perde a ogni scelta sulla mappa                                      |   M    | nuova              |
|  28 | blocco 3        | Il salvataggio automatico scrive a ogni tasto e non ha rete di sicurezza                                                    |   S    | in parte           |
|  29 | blocco 3        | Lo stesso mezzo si impegna due volte nello stesso giorno e l'applicazione tace                                              |   S    | nuova              |
|  30 | blocco 4        | Cancellare un mezzo azzera in silenzio i chilometri e gli euro già registrati                                               |   M    | nuova              |
|  31 | blocco 4        | Il backup dichiara riuscito ciò che non ha verificato, e il ripristino demo cancella la chiave ORS                          |   S    | in parte · 2 bis   |
|  32 | blocco 4        | Chiedere al browser di conservare l'archivio, e dire da quanti giorni non si fa un backup                                   |   S    | **chiusa** · 2 bis |
|  33 | blocco 4        | Un database sfrattato non deve essere indistinguibile da un primo avvio                                                     |   S    | **chiusa** · 2 bis |
|  34 | blocco 4        | Un'istantanea automatica prima delle tre operazioni che cancellano tutto                                                    |   S    | nuova              |
|  35 | blocco 4        | Il parametro dichiara se è confermato o se è ancora il predefinito della tipologia                                          |   S    | in parte           |
|  36 | blocco 4        | Entità dei rifornimenti, con la serie datata dell'odometro                                                                  |   L    | nuova              |
|  37 | blocco 4        | Tariffa di pedaggio per classe del mezzo                                                                                    |   S    | nuova              |
|  38 | blocco 4        | La cadenza delle scadenze si misura anche in giorni, non solo in mesi                                                       |   S    | in parte           |
|  39 | blocco 4        | I valori di catalogo sul mezzo sono indistinguibili da un dato confermato                                                   |   M    | in parte           |
|  40 | blocco 5        | Ricavo del viaggio e margine, come primo e unico passo prima di una decisione di direzione                                  |   S    | nuova              |
|  41 | blocco 5        | Rimborso delle accise sul gasolio commerciale, sopra i rifornimenti registrati                                              |   L    | nuova              |
|  42 | blocco 5        | Il fattore CO₂ dell'elettrico non può essere zero                                                                           |   S    | in parte           |
|  43 | blocco 5        | Una fonte per lo storico dei prezzi carburante, invece di una tabella da compilare a mano                                   |   M    | in parte           |
|  44 | blocco 6        | Politica di quota e igiene della cache: chiave, tetto, e cosa succede quando il servizio dice no                            |   M    | in parte           |
|  45 | blocco 7        | La versione è leggibile dall'applicazione, e compare nella schermata di errore che è già a piano                            |   S    | in parte           |
|  46 | dopo            | Le condizioni d'uso di Nominatim e ORS diventano un rischio scritto, e il repository prende una licenza                     |   S    | nuova              |
|  47 | dopo            | Le tappe entrano in blocco: incolla da foglio di calcolo o file CSV                                                         |   L    | nuova              |
|  48 | dopo            | La mappa senza rete: un file PMTiles proprio, non tile di CARTO scaricate in blocco                                         |   L    | in parte           |
|  49 | dopo            | Dexie Cloud come quarta strada nella valutazione dello Step 13                                                              |   S    | nuova              |
|  50 | dopo            | Come si cattura la mappa per il PDF: decidere prima del blocco 10, perché una riga di MapView scade prima                   |   S    | in parte           |
|  51 | dopo            | Anagrafica azienda da Partita IVA: nessuna fonte aperta chiamabile dal browser, resta la validazione locale del formato     |   S    | nuova              |
|  52 | dopo            | Dati tecnici veicolo da targa o telaio: nessuna fonte aperta gratuita, resta la validazione locale del formato              |   S    | nuova              |
|  53 | dopo            | Rischio meteo sul percorso pianificato                                                                                      |   M    | nuova              |
|  54 | dopo            | Dati ISTAT di comuni e province, tenuti in tasca per un campo che oggi non esiste                                           |   S    | nuova              |

---

# Il dettaglio

## Da decidere prima del blocco 3

_Il blocco 3 è la prossima cosa e migra `Stop` e `VehicleRoute`. Queste voci costano poco se viaggiano su quella migrazione e molto se ne richiedono una propria._

### 1. Un avvio che fallisce non lascia una pagina bianca, e una scrittura che fallisce si vede

**S** · coperta in parte

**Il problema.** `bootstrap()` attende `ensureSeeded()`, `pruneCache()` e `settingsRepo.get()` prima di montare React, senza `try/catch`, e chiude con `void bootstrap()` (main.tsx:10-25). Se l'apertura del database fallisce o resta bloccata — Safari in navigazione privata, quota esaurita, una seconda scheda che tiene aperta la versione precedente durante un aggiornamento di schema — non viene renderizzato nulla: pagina bianca, nessun messaggio, nessuna promessa intercettata. Sul percorso di scrittura vale lo stesso: 12 chiamate dirette ai repository partono come `void <x>Repo.…` senza un solo `.catch` (grep: 0 occorrenze di `.catch(` in tutto `src/`), e non esiste alcun gestore di `unhandledrejection` (0 occorrenze). A quota esaurita l'utente digita nel nome del viaggio, il campo non cambia, e nessuno gli dice perché.

**La proposta.** Solo ciò che il piano non ha: un gate attorno a `bootstrap()` che mostra una schermata leggibile con le cause probabili e l'azione corrispondente, e la gestione degli eventi Dexie `blocked` e `versionchange`. Il punto unico di normalizzazione degli errori di scrittura non va proposto come idea — è la regola 3 di Asincronia — va solo scritto a piano e applicato ai 12 punti misurati.

**Perché vale.** Il caso «due schede aperte mentre lo schema cambia» oggi produce una pagina bianca permanente, e si presenta esattamente il giorno in cui la prima migrazione viene distribuita: cioè il blocco 3 o il blocco 4. È l'unico difetto del lotto che si manifesta per la prima volta a un utente che non ha fatto nulla di sbagliato.

**Rispetto al piano.** Due coperture parziali. (1) docs/work-plan/01-fondamenta.md: «[~] Pagina 404 e schermata di errore per le eccezioni non gestite. C'è solo il 404: nessun errorElement…», che è anche il debito 11 di RIPRENDI-QUI.md — ma quell'`errorElement` non copre questo caso, perché `bootstrap()` fallisce prima che il router si monti. (2) docs/regole-codice.md, Asincronia regola 3, impone GIÀ «nessun errore silenzioso» e un modulo unico con `showError`: non è una regola nuova da proporre, è un obbligo vigente e non applicato. Resta nuovo il gate di avvio e la gestione degli eventi Dexie.

**Dove.** Blocco 3, prima che venga distribuita la prima migrazione dello schema. Dopo, il difetto si manifesta sul campo invece che in laboratorio.

**Dipendenze.** Nessuna. Va prima della prima `version(2)`.

**Rischi.** Il perimetro è misurato ma non è l'intero perimetro: le 41 espressioni `void` di `src/` comprendono anche chiamate innocue. Vanno presi i 12 punti censiti, non tutte le `void`.

**Evidenza.** src/main.tsx:10-25 (nessun try/catch, `createRoot` dopo tre await, `void bootstrap()` alla riga 25); `grep -rn "\.catch(" src/` → 0; `grep -rn "unhandledrejection" src/` → 0; 12 `void <x>Repo.` in src/features/settings/FuelPricesCard.tsx:8, OperatingCostsCard.tsx:14,20,26, RoutingServiceCard.tsx:28, src/app/layout/ThemeToggle.tsx:14, CompanySwitcher.tsx:46, src/features/trips/TripPlannerHeader.tsx:33,55,64, src/features/companies/CompanyCard.tsx:60, src/services/cache.ts:118; docs/regole-codice.md, Asincronia regola 3

### 2. Un cancello unico: i guardrail misurati sul repository, `verify`, e la misura dei test che oggi conta doppio

> **Chiusa dal blocco 6 ter, il 19 agosto 2026, tranne due pezzi scartati con il numero.**
> Fatti: `npm run guardrails` misura H1/H3/H4/H5/H6 sul repository; **l'hook e lo script importano lo
> stesso modulo**, quindi la divergenza su H5 denunciata qui sotto non esiste più; `npm run verify`
> incatena tipi, test, linter, formattatore e guardrail; `test.include` limita Vitest a `src/`. In
> più: H3 è entrato nell'hook con il conteggio esatto, e H2 è restato fuori **con la misura** — 12
> falsi positivi su 140 file.
> **Scartati:** `engines.node` e `.nvmrc` (zero incidenti in sette blocchi) e il flusso GitHub
> Actions (nessuna CI, uno sviluppatore solo: senza `verify` locale non aggiunge nulla). I motivi,
> con i numeri, in [D36](00-decisioni-tecniche.md).
> **Il testo originale resta qui sotto perché descrive il problema**, che è la parte che non
> invecchia.

**S** · coperta in parte · fusa da: «Controllo dei guardrail eseguibile su tutto il repository» + «Nessun cancello automatico, e uno stack di frontiera senza politica delle dipendenze»

**Il problema.** L'hook `.claude/hooks/guardrails.mjs` esamina soltanto il testo appena scritto, tratta H5 come avviso mentre CLAUDE.md lo dichiara HARD, e per sua stessa ammissione lascia H2 e H3 al `critic`. `npm run lint` copre il solo H1. I contatori su cui il piano si regge — «H2: 0, H3: 0, H4: 1, 94 utility responsive su 37 file» — sono prodotti a mano, e rifarli è costato una sessione intera. **E uno di quei numeri è già sbagliato, verificato oggi.** README.md e RIPRENDI-QUI.md dichiarano «108 test verdi su 4 file». `npx vitest run` in effetti stampa 108 su 4 — ma i file sono due, contati due volte: `vite.config.ts` non ha alcuna sezione `test`, quindi Vitest scandisce anche `.claude/worktrees/`, che `.gitignore` esclude dal repository. I test veri sono 54 su 2 file, esattamente il numero che RIPRENDI-QUI riportava prima. Nessuno se n'è accorto perché il numero è verde e trascritto a mano: è precisamente il meccanismo di guasto che l'idea descrive, colto sul fatto.

**La proposta.** (1) `npm run guardrails`: un solo script che misura sul repository i numeri che il piano già usa — file oltre 350 righe (H3, conteggio esatto), più di un componente per file (H2, limitato alle dichiarazioni esportate che iniziano per maiuscola e restituiscono JSX), import di Dexie fuori da `src/db/` (H4), `fetch` fuori da `src/services/` (H5), soglie predefinite di Tailwind (H6). Esce diverso da zero sui HARD, stampa i conteggi dove il verdetto non è certo. **L'hook chiama lo stesso script sul file toccato**, così la regola ha una implementazione sola: oggi ne ha due che divergono già, perché l'hook declassa H5 ad avviso. (2) `npm run verify` che incatena `build`, `test`, `lint`, `format:check` e `guardrails` — è l'arretrato di regole-codice.md §221, non un'idea nuova, ma senza di esso (1) resta facoltativo. (3) **Il perimetro dei test**: `test.include` in `vite.config.ts` limitato a `src/`, altrimenti ogni worktree raddoppia il conteggio. Costa una riga e corregge un numero già scritto nel piano. (4) `engines.node` in package.json e `.nvmrc` con la stessa versione. (5) Un flusso GitHub Actions che esegue `verify` su push e richieste di merge. È l'unico pezzo di cui si può discutere il momento: senza altri sviluppatori aggiunge poco a (2), ma costa un file.

**Perché vale.**

**Rispetto al piano.** Lo script incatenato è **già una regola vincolante e non una proposta**: docs/regole-codice.md, «Disciplina operativa dell'agente» §1 (stato _attivo_), riga 221 — «Prevedi uno script di avvio che esegua lint e type-check e si fermi in caso di errori», con la nota sul non pipare mai i comandi di verifica. Quindi quel pezzo non è un'idea, è un arretrato. Le caselle «Qualità» dello Step 01 sono spuntate e coprono solo lint e format. Restano nuovi: la _misura_ di H2/H3/H4/H5 sul repository, la divergenza fra hook e CLAUDE.md su H5, il perimetro dei test, ed `engines`. La politica trimestrale delle dipendenze la scarto: D10 e D17 già registrano le due dipendenze bloccate con il loro perché, e una cadenza trimestrale con uno sviluppatore solo è una promessa, non un meccanismo.

**Dove.** Trasversale, **prima del blocco 3**. Non perché sia urgente in sé, ma perché ogni blocco che passa aggiunge caselle il cui stato viene trascritto a mano, e l'errore dei test dimostra che la trascrizione sbaglia in silenzio. Il costo è mezza giornata e si ammortizza alla prima chiusura di blocco.

**Dipendenze.** Nessuna. (2) e (5) dipendono da (1) solo per contenerlo; (3) è indipendente e va fatto comunque perché corregge un numero già scritto nel piano.

**Rischi.** Uno script che sbaglia è peggio di nessuno script: H2 e H3 sono stati lasciati al `critic` proprio per i falsi positivi. Dove il verdetto non è certo deve stampare un conteggio e non fallire. Correggere il perimetro dei test farà **scendere** un numero del piano da 108 a 54: va scritto perché, o alla prossima lettura sembrerà una regressione.

**Evidenza.** .claude/hooks/guardrails.mjs:3-4 e :12 (analizza solo `t.new_string ?? t.content`, dichiarato nel commento), :32-36 (H5 fra gli `avvisi`, non fra i `blocchi`), :51 (H2 e H3 lasciati al critic); .oxlintrc.json:10-11 (`typescript/no-explicit-any`, `typescript/ban-ts-comment`: copre il solo H1); package.json:7-15 (nessun `verify`, nessun `typecheck`, nessun campo `engines`); vite.config.ts (nessuna sezione `test`); nessuna directory `.github/` (verificato oggi); nessun `.nvmrc`; `.gitignore` esclude `.claude/worktrees/`; **misurato oggi:** `npx vitest list --filesOnly` elenca 4 file, di cui 2 sono `.claude/worktrees/…/src/db/backupSchema.test.ts` e `…/src/entities/schemas.test.ts`; docs/work-plan/README.md tabella «Stato attuale del codice, misurato» e RIPRENDI-QUI.md riga 20 riportano «108 test verdi su 4 file»; docs/regole-codice.md:221 (lo script di verifica è già regola attiva); 00-decisioni-tecniche.md D17 (typescript-eslint rifiuta TS 7) e D10 (MapLibre bloccato alla 5.24).

### 3. Ritiro contro consegna sulla tappa, e capacità misurata sul picco del carico

> **CHIUSA.** Il committente ha risposto il 19 agosto 2026 — una tappa è una consegna, il ritiro non
> si modella — e il blocco 3 ha scritto la conseguenza dove serviva: il commento su
> `assignStopsToVehicles` che dice perché il controllo cumulativo **è corretto**, e non va
> «aggiustato». [D24](00-decisioni-tecniche.md).

**S** · coperta in parte · **CHIUSA — risposta del committente, 19 agosto 2026: no**

> **Non si fa, e la domanda si chiude.** Le parole sono: «una tappa generalmente non è un ritiro,
> parte dal punto di ritiro, scarica in altri posti, ritorna al punto di partenza». È il caso
> classico a sole consegne: si carica tutto alla sede, si scarica lungo la strada, si rientra.
>
> **La conseguenza vale più della proposta.** Se il carico non fa che diminuire, il picco è alla
> partenza ed è la somma delle consegne — cioè esattamente ciò che `assignStopsToVehicles` già
> calcola come somma cumulativa. Quel controllo **non è un'approssimazione da correggere: è
> corretto**, e merita un commento nel codice perché nessuno lo «aggiusti» in futuro credendo di
> avere trovato un difetto. Il blocco 6 eredita una cosa in meno, non una in più.
>
> Resta da spuntare la domanda in `rischi-e-note.md` — «Vanno gestiti ritiri oltre alle consegne
> (percorsi misti carico/scarico)?» — con la risposta e il suo motivo, invece di lasciarla aperta
> per sempre.
>
> Un residuo, non urgente: «generalmente» non è «mai». Se un giorno comparisse un ritiro sarebbe un
> cambiamento dichiarato e non una svista — ed è una posizione più solida di quella di oggi, dove
> il modello assumeva la stessa cosa senza che nessuno l'avesse decisa.

**Il problema.** assignStopsToVehicles verifica la capacità come somma cumulativa dei carichi assegnati, il che è corretto solo se tutto si carica al deposito e si scarica lungo la strada. Stop.demandKg e demandM3 non hanno né segno né natura. Il giro misto — consegne all'andata, ritiri al ritorno — è la norma per una flotta piccola, e il carico di ritorno è ciò che rende profittevole l'uscita.

**La proposta.** Portare la domanda di rischi-e-note.md:86 a decisione adesso, e se la risposta è sì: Stop.kind con valori delivery e pickup e predefinito delivery, così i dati esistenti non richiedono migrazione dei valori, aggiunto nella stessa migrazione di timeWindow e priority. Il vincolo di capacità diventa il massimo del carico lungo la sequenza: si parte dalla somma delle consegne, a ogni tappa si sottrae ciò che si scarica e si aggiunge ciò che si ritira, si verifica il picco. Il vincolo di precedenza fra ritiro e consegna dello stesso ordine va dichiarato fuori portata nella casella stessa, non scoperto a metà del blocco 6.

**Perché vale.** Senza natura della tappa il pianificatore non può nemmeno rappresentare il carico di ritorno, che è l'unica leva contro il viaggio a vuoto. Costa quasi nulla adesso perché il dialogo di dettaglio tappa del blocco 3 si apre comunque; aggiunto dopo il blocco 6 riapre sia il dialogo sia la funzione di fattibilità dell'ottimizzatore, e la taglia passa a M.

**Rispetto al piano.** La domanda è già registrata, la risposta no: docs/work-plan/rischi-e-note.md:86, fra le «Domande ancora aperte», recita «Vanno gestiti ritiri oltre alle consegne (percorsi misti carico/scarico)?». È una casella spuntabile di una lista di domande, quindi il piano sa che il problema esiste. Resta NUOVO tutto il resto: nessun documento propone un modello, nessuno data la decisione, e soprattutto nessuno dice che il vincolo di capacità cambia natura — non più la somma finale ma il massimo lungo la sequenza. Nuovo anche l'argomento di tempistica, che è il pezzo che vale: la domanda va risolta prima che il blocco 3 chiuda la migrazione di Stop, non quando il blocco 6 la incontra.

**Dove.** Domanda al committente PRIMA del blocco 3, che è la prossima cosa. È il momento in cui Stop viene migrata comunque, ed è l'ultima occasione in cui questo campo costa S invece di M.

**Dipendenze.** Blocco 3 per il campo, blocco 6 per il vincolo. Se la risposta del committente è «solo consegne», il campo non si fa e la domanda si chiude in rischi-e-note.md invece di restare aperta per sempre.

**Rischi.** Se la risposta è sì, il vincolo di precedenza nasce subito dopo e l'euristica attuale non sa esprimerlo: va scritto come limite dichiarato. Se la risposta è no, non si fa nulla e si è comunque guadagnato il fatto di non aprire due volte lo stesso dialogo.

**Evidenza.** Verificata oggi su main. src/services/optimizer.ts:142-143, dentro assignStopsToVehicles che inizia a :120: `if (loadKg[vehicle.id] + stop.demandKg > vehicle.capacityKg) return false` e la riga gemella su capacityM3 — capacità come somma cumulativa; src/entities/types.ts:116-117 (demandKg e demandM3, senza natura né segno); docs/work-plan/rischi-e-note.md:86.

### 4. Bancali come terza dimensione di capacità

**S** · coperta in parte · **CONFERMATA** dal committente il 19 agosto 2026 · **FATTA nel blocco 3**

> `Stop.demandPallets` e `Vehicle.capacityPallets` esistono, sono opzionali, e si compilano — nel
> dialogo della tappa e nella scheda tecnica del mezzo. Il **vincolo** che li confronta resta allo
> [Step 07](07-ottimizzazione-vrp.md), com'era previsto, e con lui il terzo canale di
> `AssignmentResult`. I dati dimostrativi li dichiarano su **una sola** delle due aziende, apposta:
> con un caso solo la regola dei due lati non si vedrebbe.

> **Si fa, e la scheda qui sotto va letta al netto della sua cautela.** Le parole sono: «si potrebbe
> essere a bancali, come anche no, vanno gestiti». Cade quindi l'obiezione principale della scheda
> — che fosse speculativa e senza nessuno che legga i campi: qualcuno li legge.
>
> **Ma è il «come anche no» a dettare la forma.** Non tutte le tappe si contano a bancali, quindi i
> due campi sono **opzionali** e il vincolo si applica **solo quando entrambi i lati sono
> valorizzati**. Un vincolo che scattasse su un valore predefinito a zero renderebbe infattibile
> ogni tappa; uno che assumesse capacità infinita quando manca il dato non direbbe niente a nessuno.
>
> **E i bancali non sono una conversione delle altre due dimensioni**, che è la ragione per cui è
> una dimensione vera e non una comodità di visualizzazione: un bancale occupa un posto a pavimento
> qualunque cosa pesi, ed è per questo che un semirimorchio si conta prima in posti e poi in
> chilogrammi. Un mezzo può saturare i bancali con metà del peso disponibile, e viceversa.
>
> **Una domanda di dettaglio resta aperta, e va decisa quando si scrive il vincolo:** cosa fare
> quando una tappa dichiara bancali e il mezzo non dichiara la propria capacità in bancali. Le
> risposte difendibili sono due — non verificare, oppure dichiarare la tappa non assegnabile a quel
> mezzo con la sua motivazione, come già fa `assignStopsToVehicles` per la tipologia richiesta. La
> seconda è coerente con ciò che il modulo fa già; la prima è più permissiva. **Ignorare in
> silenzio non è fra le due.**

**Il problema.** Capacità e domanda sono espresse solo in chilogrammi e metri cubi, e la fattibilità dell'ottimizzatore controlla esattamente quelle due. Nella distribuzione italiana l'unità con cui si prenota e si carica è il bancale, e il vincolo che morde per primo sono i posti a pavimento. Ma questa è conoscenza di dominio, non un difetto misurato nel repository: nulla nel codice o nei documenti dice che questa flotta lavori a bancali.

**La proposta.** Non il campo: la domanda. Aggiungere a rischi-e-note.md, «Domande ancora aperte», la voce «si lavora a bancali, e il vincolo che morde è il posto a pavimento?», e portarla al committente prima che il blocco 3 chiuda il dialogo di dettaglio tappa. Se la risposta è sì, Stop.demandPallets e Vehicle.capacityPallets sono due campi opzionali e una riga in più nel filtro di fattibilità che già ne ha due; se è no, non si fa nulla e la domanda si chiude.

**Perché vale.** Il valore sta tutto nella tempistica, non nella funzione: il dialogo del blocco 3 si apre una volta sola. La domanda costa cinque minuti adesso e un dialogo riaperto dopo.

**Rispetto al piano.** La motivazione principale dell'idea è già coperta e da altro: 09-report-grafici.md ha la casella «Segnalazione di mezzi con basso fattore di riempimento», e il suo rilievo del 18 agosto dice esattamente quale dato manca — «per il fattore di riempimento serve un carico per tappa, che oggi è sempre zero perché non è modificabile dall'interfaccia» — cioè kg e m3 veri, che il blocco 3 fornisce senza bisogno di bancali. Quindi «l'indicatore di riempimento oggi è calcolabile solo sulla grandezza sbagliata» non regge come detto: il piano identifica il dato mancante, ed è un altro. Resta nuovo solo il fatto che nulla, in tutto docs/ e in tutto src/, nomina i bancali — verificato oggi, zero occorrenze — e che nessuna domanda aperta chiede se questa flotta ci lavori.

**Dove.** Domanda prima del blocco 3, campi dentro il blocco 3 solo se la risposta è sì. Stessa finestra del ritiro contro consegna, e le due domande vanno fatte insieme perché toccano lo stesso dialogo.

**Dipendenze.** Blocco 3 per i campi, blocco 6 per il vincolo. Un conteggio di pezzi non viola la regola delle unità di base, che riguarda le grandezze fisiche.

**Rischi.** È l'idea più speculativa del lotto: nessuna evidenza nel repository la sostiene, e il piano ha già una domanda aperta gemella e senza risposta («Quanti mezzi e quante tappe per viaggio nel caso d'uso reale?»). Aggiungere due campi prima di sapere se qualcuno li usa, e prima che l'ottimizzatore li legga nel blocco 6, è la forma esatta dell'errore che D16 ha tolto con Company.color. Per questo la proposta si ferma alla domanda. Differisce dall'idea sul ritiro contro consegna: quella cambia la natura del vincolo di capacità, questa ne aggiunge una terza dimensione dello stesso tipo.

**Evidenza.** Verificata oggi su main. src/entities/types.ts:55-56 (capacityKg, capacityM3) e :116-117 (demandKg, demandM3); src/services/optimizer.ts:142-143 (due sole dimensioni nella fattibilità); zero occorrenze di pallet o bancale in src/ e in docs/, riverificate oggi; docs/work-plan/09-report-grafici.md:35 e :58.

## Da decidere prima del blocco 4 — **sezione chiusa il 19 agosto 2026**

_Il blocco 4 apre la prima `version(2)` della storia del progetto. È il treno che passa una volta._

> **Il treno è passato, e le tre voci di questa sezione erano salite tutte.** La 5 era stata chiusa
> in anticipo dal blocco 3 (la catena di innalzamento del backup); la **6** e la **7** dal blocco 4,
> con le risposte del committente in [D24](00-decisioni-tecniche.md) e
> [D25](00-decisioni-tecniche.md). La sezione resta con il proprio titolo invece di essere
> rinominata, perché è così che il resto del documento la cita.
>
> **Che cosa se ne impara, ed è la parte riutilizzabile:** tutte e tre erano decisioni da mezz'ora
> che, prese fuori tempo, si sarebbero pagate con una migrazione in più. Averle poste **prima** è
> costato una domanda al committente ciascuna. La prossima finestra di questo tipo è la
> [D27](00-decisioni-tecniche.md), che è più grande di tutte e tre messe insieme.

### 5. Il backup di oggi smette di aprirsi il giorno del blocco 4

**M** · coperta in parte · **CHIUSA nel blocco 3, il 19 agosto 2026**

> **Fatta, ed è stata l'idea più utile del lotto.** `src/db/backupUpgrades.ts` è la catena, pura e
> senza Dexie, e entra in `readValidatedBackup` **prima** di `safeParse`.
> `src/db/backup-v1.fixture.json` è il campione congelato, catturato mentre v1 è ancora la forma in
> circolazione. Undici test, e uno di questi verifica che la catena **non abbia buchi** — è la riga
> rossa che impedisce al blocco 4 di aggiungere una tabella dimenticandosi del file.
>
> **Due cose sono state fatte diversamente da come la scheda le proponeva, e vanno dette.** Primo:
> il passo `v1→v2` **non ha valori predefiniti da condividere** con l'`upgrade()` di Dexie, perché i
> quattro campi del blocco 3 sono opzionali e non c'è niente da materializzare; il modulo unico dei
> predefiniti nascerà quando ci sarà il primo predefinito, cioè nel blocco 4, e la regola è scritta
> dove chi lo scriverà la leggerà. Secondo: **Dexie è rimasta alla `version(1)`** mentre il file è
> andato alla 2 — i due numeri sono due cose diverse e da oggi divergono, e il motivo sta in
> [D31](00-decisioni-tecniche.md).

**Il problema.** `backupDataSchema` è un `z.object` con le otto tabelle come chiavi OBBLIGATORIE (src/db/backupSchema.ts:49-58). La casella del blocco 4 «Backup ed esportazione: le due tabelle nuove entrano in backupSchema.ts, con i test» (17-manutenzioni-scadenze.md, sezione Modello e persistenza) aggiungerà `maintenanceRecords` e `maintenanceSchedules` a quell'oggetto. Da quel momento ogni file di backup esportato oggi non ha quelle due chiavi, quindi `backupFileSchema.safeParse` fallisce e DataManagementCard.tsx:36-45 risponde «Il file non è un backup valido e non è stato importato». `importAll` accetta i backup più vecchi (backup.ts:44) e li riversa con `bulkAdd` senza innalzarli (backup.ts:58-59), ma non ci arriva mai: la validazione lo ferma prima. Non è una previsione: è la conseguenza meccanica di una casella già scritta, a due blocchi di distanza.

**La proposta.** Solo il pezzo mancante, non il resto: (1) una catena di funzioni pure `v1→v2→…` applicata all'oggetto JSON del backup PRIMA di `backupFileSchema.safeParse`, con i valori predefiniti dei campi e delle tabelle nuove scritti in un modulo unico condiviso con il blocco `upgrade()` di Dexie, così la riga migrata dal database e quella migrata dal file finiscono identiche; (2) un backup campione per versione di schema tenuto nel repository come dato di prova. Non un motore di migrazione: funzioni pure su un oggetto JSON.

**Perché vale.** È l'unica idea del lotto che diventa più cara ogni giorno: finché SCHEMA_VERSION è 1 non ci sono casi da recuperare, dopo il blocco 4 esistono già file in circolazione che nessuno saprà più leggere. E il backup è l'unica rete di sicurezza dichiarata (R03, e la nota finale dello Step 02).

**Rispetto al piano.** Lo Step 02 ha già due caselle sul tema: «[~] Sistema di versioning e migrazioni dello schema» e «[ ] Test di migrazione da versione precedente dello schema» (docs/work-plan/02-modello-dati.md, sezioni Database e Test), e il rilievo del 18 agosto dice esplicitamente «Le migrazioni non esistono… la prima migrazione vera arriva con il blocco 4». Coperto quindi il lato Dexie e il suo test. NON coperto, e non nominato in nessun file del piano, il lato che rompe davvero: l'innalzamento del FILE di backup prima della validazione Zod. Resta nuovo solo quel pezzo.

**Dove.** Blocco 3, cioè PRIMA del blocco 4. È l'informazione che vale di più di tutto il lotto: dopo il blocco 4 il lavoro esiste ancora ma ha già prodotto file irrecuperabili. Il blocco 3 aggiunge `timeWindow`, `priority` e `legs`, e se li aggiunge opzionali non rompe nulla — è il blocco 4, con due tabelle nuove obbligatorie nello schema del backup, che rompe.

**Dipendenze.** Nessuna a monte. Va deliberatamente PRIMA del blocco 4. Il test di importazione dei campioni non richiede DOM ma richiede `fake-indexeddb`, che è il debito 7 di RIPRENDI-QUI.md ed è assegnato al blocco 7: la catena di innalzamento però è pura e si può testare senza database, quindi il debito non è bloccante.

**Rischi.** Se i valori predefiniti si scrivono in due posti (Dexie e backup) divergono al primo campo. La casella dello Step 17 va riscritta di conseguenza, o chi la esegue aggiunge le due tabelle allo schema e basta.

**Evidenza.** src/db/backupSchema.ts:49-58 (`backupDataSchema`, otto chiavi tutte obbligatorie) e :60-67 (`backupFileSchema`); src/db/backup.ts:44-46 (rifiuta solo i backup più nuovi) e :58-59 (`clear()` + `bulkAdd`, nessun innalzamento); src/features/settings/DataManagementCard.tsx:35-45 (la validazione precede ogni scrittura e blocca l'import); src/db/db.ts:45 (`this.version(1)`) e :62 (`SCHEMA_VERSION = 1`); docs/work-plan/17-manutenzioni-scadenze.md, casella «Backup ed esportazione: le due tabelle nuove entrano in backupSchema.ts, con i test»

### 6. ~~Motrice e rimorchio~~ — **chiusa dal blocco 4**

> **Decisa e attuata.** Il committente ha risposto in [D24](00-decisioni-tecniche.md): motrice e
> rimorchio restano **un veicolo solo**. Il limite dichiarato — la revisione propria di un rimorchio
> vive sul mezzo combinato — è scritto dove si vede, cioè nel tipo `MaintenanceSchedule`. La
> finestra si è chiusa senza costare la migrazione in più che questa voce temeva.
>
> Il testo originale resta qui sotto perché descrive il problema, che è la parte che non invecchia.

#### Il problema, com'era scritto

**L** · nuova

**Il problema.** Il bilico è modellato come una riga sola: semi è una delle tipologie e il seed ne crea uno con una targa, una massa, una capacità. Nella realtà è trattore più semirimorchio: due veicoli immatricolati, due libretti, due revisioni, due assicurazioni, e il rimorchio si scambia fra trattori. La capacità è inchiodata a un accoppiamento che nella pratica cambia, e il profilo driving-hgv riceve lunghezza, assi e altezza sbagliati quando il trattore viaggia solo o con un rimorchio diverso — che è il motivo dichiarato per cui quei campi tecnici esistono.

**La proposta.** Non l'implementazione, che è L e dipende interamente da quanti bilici ci sono davvero: la domanda al committente e la decisione registrata, prima che il blocco 4 scriva le due tabelle. Le due strade sono un ruolo sul veicolo (motrice o rimorchio) oppure un'entità Trailer separata, con l'accoppiamento registrato sul viaggio; entrambe cambiano su cosa si aggancia MaintenanceSchedule. Il concetto comparirebbe nell'interfaccia solo quando esiste almeno un rimorchio in anagrafica.

**Perché vale.** Deciso adesso costa una riga nello schema del blocco 4. Deciso dopo costa una seconda migrazione di vehicles più la riassegnazione delle righe di manutenzione già scritte, che è esattamente il lavoro doppio che il criterio di D14 esiste per togliere.

**Rispetto al piano.** Nulla nel piano lo copre: zero occorrenze di rimorchio, semirimorchio o trailer in tutto docs/ e in tutto src/, verificate oggi. Ma l'idea come era scritta va corretta in due punti, e uno la rende più urgente invece che meno. (1) La sua dipendenza è morta: si appoggiava a «il proprietario esplicito dello Step 15, che scrive la prima migrazione Dexie», e D23 ha cancellato il proprietario polimorfo — la prima migrazione ora è la version(2) del blocco 4, che è molto più vicina. (2) La sua evidenza sta per scadere: «revisionDue e insuranceDue in copia singola su types.ts:71-72» è vera oggi e falsa fra un blocco, perché D23 fa sparire quei due campi da Vehicle. Il problema però sopravvive alla correzione, e in forma peggiore: il registro del blocco 4 è agganciato al mezzo, quindi se un rimorchio non è una riga in vehicles, la manutenzione nasce coprendo metà del parco.

**Dove.** Domanda e decisione prima del blocco 4, che è a due blocchi di distanza; implementazione eventuale nel blocco 7. È il secondo caso del lotto in cui una decisione da mezz'ora, presa fuori tempo, si paga con una migrazione in più.

**Dipendenze.** La decisione precede il blocco 4. L'implementazione, se si fa, sta nel blocco 7 con le anagrafiche. Non dipende più dallo Step 15: quella migrazione non esiste più (D23).

**Rischi.** Complica ogni schermata del mezzo anche per le flotte che di rimorchi non ne hanno, e su questo il repository non dice nulla: nel seed c'è un solo bilico. È la più cara del lotto e l'unica il cui beneficio dipende interamente dalla composizione reale della flotta — per questo la proposta si ferma alla decisione. Attenzione a non introdurre un campo ruolo che nessuno legge: D16 e D23 sono chiari su questo.

**Evidenza.** Verificata oggi su main. src/entities/types.ts:5 ('semi' fra i VehicleTypeId) e src/db/seedCatalog.ts:109 ('Bilico A', typeId 'semi', riga singola); src/entities/types.ts:34-76 (nessun concetto di accoppiamento); src/entities/types.ts:71-72 (revisionDue e insuranceDue in copia singola — evidenza con scadenza: D23 li rimuove nel blocco 4); docs/work-plan/17-manutenzioni-scadenze.md, modello: MaintenanceRecord e MaintenanceSchedule portano entrambe «Mezzo» come prima colonna; docs/work-plan/03-company-flotta.md, Note (i campi tecnici alimentano il profilo driving-hgv).

### 7. ~~Le scadenze non sono tutte del mezzo~~ — **chiusa dal blocco 4**

> **Decisa e attuata.** Il committente ha risposto in [D25](00-decisioni-tecniche.md), e la risposta
> è più larga di quanto questa voce proponesse: non «anche l'azienda», ma un **intestatario di tre
> specie** — mezzo, persona, azienda — con il criterio della circolazione a deciderne il perimetro.
> Ne è nata la rubrica degli autisti, che questa voce non prevedeva. Attuata nel blocco 4.
>
> Il testo originale resta qui sotto perché descrive il problema, che è la parte che non invecchia.

#### Il problema, com'era scritto

**S** · coperta in parte · fusa da: «Autista come entità, con patenti, CQC, carta tachigrafica e scadenze» · «Conducente come entità, con i suoi documenti e le loro scadenze»

**Il problema.** Il blocco 4 sta per fissare la forma di `MaintenanceSchedule` (mezzo, tipo, prossima scadenza, cadenza, importo previsto), il riquadro «Incombenze» sul cruscotto e i filtri che vi girano sopra. Una patente, una CQC, una visita medica sono strutturalmente la stessa cosa: una data che scade, che si ripete, e che ferma il mezzo esattamente come una revisione scaduta. Se `MaintenanceSchedule` nasce con `vehicleId` obbligatorio e le Incombenze leggono solo da lì, il giorno in cui il committente risponde «sì» a rischi-e-note:85 servono una seconda migrazione, un secondo elenco e un secondo riquadro sul cruscotto.

**La proposta.** Non costruire l'entità Driver. Portare al committente, PRIMA che si apra il blocco 4, una domanda sola e più stretta di quella oggi registrata: «una scadenza riguarda sempre e solo un mezzo?». Se la risposta è no, basta che il soggetto della scadenza nasca come riferimento e non come `vehicleId` fisso — costo quasi nullo adesso, una migrazione dopo. Va anche spezzata la domanda di rischi-e-note:85, che oggi impacchetta insieme la metà economica (le scadenze documentali, lavoro d'anagrafica) e quella cara (turni e ore di guida, lavoro di ottimizzazione): è quel pacchetto a tenerla ferma. Lo spostamento del costo orario dal mezzo alla persona resta fuori da tutto questo.

**Perché vale.** Costa una riga di pensiero adesso e una migrazione dopo. E se la risposta arriva, `src/features/vehicles/expiry.ts` si riusa senza toccarlo: `expiryInfo` e `worstExpiry` accettano stringhe ISO qualunque e non sanno nulla del veicolo — verificato riga per riga, il file è 25 righe. Anche D23 lo conferma per un altro motivo: «expiry.ts non si riscrive, cambia soltanto da dove le arrivano le date».

**Rispetto al piano.** L'entità conducente è già una domanda aperta registrata: docs/work-plan/rischi-e-note.md:85, «Serve la gestione degli autisti come entità separata, con turni e ore di guida?». Il piano la conosce e l'ha deliberatamente rimandata al committente, quindi proporre «facciamo l'entità Driver» non aggiunge nulla. Nuovo è invece un vincolo di tempo che nessuno ha scritto, e che scade fra due blocchi.

**Dove.** La decisione: prima del blocco 4, insieme alle altre che quel blocco si porta dietro. L'entità, se si farà: blocco 7, dove vivono le anagrafiche.

**Dipendenze.** Va risolta prima dell'apertura del blocco 4. L'entità Driver vera, se mai si farà, è lavoro d'anagrafica e sta nel blocco 7.

**Rischi.** Sono dati personali, di una categoria che oggi il progetto non tratta affatto, e src/db/backupSchema.ts esporta tutte le tabelle in chiaro su un file che finisce su una chiavetta — verificato: `backupDataSchema` è un oggetto di array di schemi, senza alcuna cifratura o esclusione. docs/work-plan/12-cloud-login.md:39 prevede solo un «Adeguamento GDPR» generico, ed è il blocco 12, cioè l'ultimo. Se l'entità si farà, va tenuto il minimo — tipo di documento e data — e mai gli estremi completi, che non servono a nessun calcolo. Resta legittima la domanda al committente: se gli autisti sono due e non cambiano mai, la stringa basta.

**Evidenza.** src/entities/types.ts:44 (`driverName?: string`); usi verificati e tutti in sola lettura o ricerca: src/features/vehicles/VehicleCard.tsx:61, VehicleSpecList.tsx:21, FleetPage.tsx:24 — più il form e il seed, nessuna logica; src/entities/types.ts:66 (`driverCostPerHour` sul mezzo) e src/services/costs.ts:42 che lo legge; src/features/vehicles/expiry.ts, 25 righe, generiche su stringhe ISO; docs/work-plan/rischi-e-note.md:85; docs/work-plan/17-manutenzioni-scadenze.md, sezione «Il modello: due tabelle e una regola»; docs/work-plan/12-cloud-login.md:39. Tutti i numeri di riga delle due idee originali verificati esatti su main oggi.

### 8. I token di stato non arrivano a 4,5:1 nel contesto in cui l'applicazione li usa

**S** · nuova

**Il problema.** L'interfaccia è monocromatica per scelta (D12): il colore è l'unico canale che dice in che stato si trova una cosa. Ho ricalcolato i rapporti dai valori esadecimali di oggi, non ripreso quelli dell'idea. Nel tema chiaro, testo del tono su `tono/12` — cioè esattamente come `Badge` lo posa — dà warn 3,56:1, success 3,84:1, danger 3,96:1, info 5,35:1. Il minimo AA per testo piccolo è 4,5:1 e il badge è `text-[13px] font-medium`, quindi testo piccolo a tutti gli effetti. Anche su bianco puro warn (4,10) e success (4,46) restano sotto. Nel tema scuro passano tutti (da 5,46 a 8,14): il difetto è solo sul chiaro. Sono le pastiglie che dicono «In manutenzione», «Fermo», «scaduta da N giorni», «Servizio non configurato».

**La proposta.** Portare warn, success e danger ad almeno 4,5:1 **nella combinazione peggiore in cui l'applicazione li usa davvero** — testo su `tono/12`, non su superficie piena — e aggiungere un test puro che calcoli il rapporto dei quattro token nelle due combinazioni e nei due temi e fallisca sotto soglia. La strada resta aperta: si può scurire il token, alzare l'opacità del fondo o togliere la velatura dietro il testo; è la soglia a essere vincolante. La soglia va scritta in CLAUDE.md accanto alle Regole grafiche, che oggi non ne ha nessuna.

**Perché vale.** In un'interfaccia dove il colore è riservato allo stato, uno stato che non si legge annulla la decisione che regge tutta l'identità visiva. Il test è uno dei pochissimi possibili oggi: è puro, non serve DOM (che manca, debito 8), e gira sull'infrastruttura Vitest esistente. Da lì in poi la regola si sorveglia da sola.

**Rispetto al piano.** Nessuna casella del piano la copre. Lo Step 14 è chiuso 34/34 e la sua unica casella di contrasto riguarda il **solo anello di focus** (docs/work-plan/14-libreria-componenti.md:81). CLAUDE.md fissa la tavolozza e la regola «il colore comunica solo stato» ma non scrive nessuna soglia di contrasto; docs/regole-codice.md non ha una sezione di accessibilità. Il blocco 2 ha toccato impaginazione e bersagli, non i token di colore.

**Dove.** **Prima del blocco 4.** Il blocco 4 (manutenzioni e incombenze) è fatto quasi per intero di pastiglie di stato — scaduta, in scadenza, a posto — e lo Step 17 lo dice esplicitamente in una sua casella («Il colore dice lo stato e nient'altro»). Ritoccare i token dopo aver disegnato quella schermata significa riguardarla tutta una seconda volta. Costa mezza giornata e va fatta prima.

**Dipendenze.** Nessuna. È indipendente da ogni blocco.

**Rischi.** Scurendo `--warn` ci si avvicina al marrone e il segnale di attenzione si legge meno a colpo d'occhio: va guardato sulle pastiglie vere, non solo sul numero. Attenzione a non riparare solo warn e success: nel contesto badge fallisce anche danger.

**Evidenza.** src/index.css:67-70 (`--success #12885e`, `--warn #b06f00`, `--danger #d33b3b`, `--info #5f5f68`) e :103-106 (tema scuro); src/components/ui/Badge.tsx:10-12 (`bg-<tono>/12 text-<tono>`) e :26 (`text-[13px] font-medium`); docs/work-plan/14-libreria-componenti.md:81. Rapporti ricalcolati oggi sui valori del file: chiaro su tono/12 → warn 3,56 · success 3,84 · danger 3,96 · info 5,35; su bianco → 4,10 · 4,46 · 4,71 · 6,32; scuro su `--surface #131316` → tutti ≥ 5,46.

### 9. Nessun rispetto della riduzione del movimento, e tre grafici che animano fuori scala

**S** · coperta in parte

**Il problema.** `.animate-in` sposta e sfuma il contenuto a ogni cambio di pagina, perché sta su `PageContainer`, cioè su tutte le pagine tranne il pianificatore. Chi ha chiesto al sistema operativo di ridurre il movimento non viene ascoltato. Sui grafici, nessuno dichiara `animationDuration` né `isAnimationActive`, quindi valgono i valori predefiniti di Recharts: 1.500 ms per l'`Area` del grafico di andamento costi, 400 ms per le `Bar` degli altri due. Il massimo di CLAUDE.md è 250 ms: li superano tutti e tre, e il grafico dei costi di sei volte — un secondo e mezzo di attesa prima che la pagina Report sia leggibile, a ogni apertura.

**La proposta.** Solo il pezzo nuovo: un blocco `@media (prefers-reduced-motion: reduce)` in `src/index.css` che azzeri `.animate-in`, `.animate-in-left` e le transizioni non essenziali, più una riga nella sezione _Movimento_ di CLAUDE.md che renda la regola ereditabile dalle schermate future. Contestualmente, e come semplice rientro in S6, disattivare l'animazione d'ingresso dei tre grafici: non comunica alcun cambiamento, i dati erano già lì.

**Perché vale.** Un'ora di lavoro, un requisito di accessibilità reale chiuso su uno strumento usato tutto il giorno, e la pagina Report che smette di far aspettare un secondo e mezzo.

**Rispetto al piano.** La metà sui grafici **non è una regola nuova**: CLAUDE.md, sezione _Movimento_, fissa già «durate fra 150 e 250 ms» ed è il guardrail **S6**. Proporre di scrivere quella riga in CLAUDE.md è proporre ciò che c'è. Quel che resta è la constatazione che tre grafici la violano senza che nessuno l'abbia mai misurato — lavoro legittimo, ma da presentare come violazione S6 non censita, non come politica nuova. **Resta invece interamente nuova** la riduzione del movimento: zero occorrenze di `prefers-reduced-motion` in tutto il repository, CLAUDE.md e docs/regole-codice.md compresi, e nessuna casella in nessuno step.

**Dove.** **Prima del blocco 4**, insieme al contrasto dei token: sono entrambe righe di `src/index.css` e di CLAUDE.md, e ogni schermata nuova le eredita gratis invece di doverle recuperare. Nessun motivo di aspettare il blocco 8.

**Dipendenze.** Nessuna. **La dipendenza dichiarata dall'idea è scaduta:** proponeva di farla «insieme al blocco 2», che è chiuso dal 18 agosto.

**Rischi.** Va **confermato nel browser, non dedotto**, che disattivando l'animazione dei grafici non ricompaia l'artefatto di D13 (a scheda nascosta le barre restano ad altezza nulla perché l'animazione d'ingresso non parte). Senza animazione il problema dovrebbe sparire per costruzione, ma D13 nasce proprio da conclusioni dedotte e poi smentite.

**Evidenza.** zero occorrenze di `prefers-reduced-motion` in tutto il repository; src/index.css:228 (`.animate-in`, 0,22 s) e :234 (`.animate-in-left`, 0,2 s); src/app/layout/PageContainer.tsx:15 (`animate-in` su ogni pagina); zero occorrenze di `isAnimationActive` e `animationDuration` in `src/`; src/features/reports/CostTrendChart.tsx:61 (`Area`, default 1500 ms in `node_modules/recharts/types/cartesian/Area.d.ts`), DistanceChart.tsx:33 e WeekdayChart.tsx:17 (`Bar`, default 400 ms). L'idea originale diceva 1.500 ms per tutti e tre: vale per uno solo.

### 10. Salto al contenuto e focus al cambio di pagina

**S** · nuova

**Il problema.** È un'applicazione a pagina singola: cambiando rotta il documento non cambia, quindi un lettore di schermo non annuncia nulla e il focus resta dov'era, di solito sulla voce di menu appena scelta. Da lì, per arrivare al contenuto, si tabula attraverso le voci di barra laterale rimanenti, il pulsante di riduzione, il selettore azienda e l'interruttore del tema: fino a dieci fermate identiche a ogni navigazione. Non esiste alcun collegamento di salto al contenuto, e `<main>` non è focalizzabile.

**La proposta.** Un collegamento «Vai al contenuto» che compare al primo Tab e porta al `<main>`, e lo spostamento del focus sul titolo della pagina a ogni cambio di **rotta vera** — non a ogni cambio di parametro — con l'annuncio del nuovo titolo.

**Perché vale.** Toglie fino a dieci pressioni di tasto a ogni navigazione a chi lavora da tastiera, in un gestionale, decine di volte al giorno, e rende annunciato un cambio di pagina che oggi è muto.

**Rispetto al piano.** Nessuna casella la copre. Lo Step 14 è chiuso 34/34 e la sua DoD (14-libreria-componenti.md:168) dichiara la navigazione da tastiera funzionante sui flussi principali, ma il collegamento di salto e la gestione del focus al cambio di rotta non compaiono in nessuna casella, né lì né nello Step 01 (che ha solo la casella dell'`errorElement` mancante). Il blocco 2 ha reso la barra laterale un pannello **sotto la soglia**; sopra, le sette voci sono ancora tutte in linea, ed è lì che si lavora otto ore al giorno.

**Dove.** **Prima del blocco 4.** Il blocco 4 aggiunge una rotta nuova (la zona manutenzione) con filtri scritti nell'indirizzo: è il momento peggiore per scoprire che il focus va gestito distinguendo cambio di pagina da cambio di parametro. Costa mezza giornata.

**Dipendenze.** Nessuna. **La dipendenza dichiarata dall'idea è scaduta:** era «blocco 2, quando la barra laterale diventa un pannello», e quel lavoro è chiuso — `SidebarPanel.tsx` esiste già, quindi il collegamento si progetta su una barra laterale che non cambierà più.

**Rischi.** Spostare il focus a ogni navigazione dà fastidio quando la rotta cambia solo per un parametro (per esempio i filtri scritti nell'indirizzo che lo Step 17 introdurrà): va limitato al cambio di pagina vero. Se si costruisce anche il canale unico di annunci, il titolo passa da lì invece di avere una regione propria.

**Evidenza.** src/app/layout/AppLayout.tsx:21-27 (nessun collegamento di salto, `<main>` senza `tabIndex`, nessuna gestione del focus sull'`Outlet`); src/app/layout/navItems.ts (5 voci primarie + 2 secondarie), Sidebar.tsx (pulsante di riduzione), Topbar.tsx (`CompanySwitcher` e `ThemeToggle`). **Correzione all'idea originale:** `ApiUsageBadge` è uno `<span>` e non è una fermata di tabulatore — le fermate della barra superiore sono due, non tre.

### 11. Un canale unico di annunci per le operazioni asincrone, e il messaggio inglese della casella indirizzi

**S** · coperta in parte

**Il problema.** Le uniche due occorrenze di `role="alert"` sono in `Field` e nel dialogo del viaggio. L'errore del calcolo itinerario è un `<p>` da 13 px in fondo a una colonna; il risultato dell'ottimizzazione compare senza annuncio; il clic sulla mappa chiama `reverseGeocode` senza alcun `try/catch`, quindi se la rete cade il clic non fa nulla e nessuno lo dice; la casella combinata degli indirizzi ingoia l'errore di rete in un `catch` che si limita a svuotare i risultati, e annuncia lo stato con il messaggio predefinito di downshift, **in inglese**, dentro un'interfaccia interamente italiana.

**La proposta.** Solo il residuo. **(a)** Dichiarare `sonner` il canale unico degli esiti e cominciare a usarlo — oggi è montato e mai chiamato — invece di lasciare i messaggi come `<p>` muti; affiancargli una sola regione assertiva per i soli errori, montata nel layout ed esposta da un hook, così il blocco 6 non ne inventa una propria. **(b)** Tradurre in italiano `getA11yStatusMessage` di downshift: difetto puntuale, costo quasi nullo. Nessun secondo canale: due regioni che parlano insieme sono peggio di una che tace.

**Perché vale.** Il pianificatore è la schermata dove le operazioni lente stanno tutte insieme ed è quella che oggi comunica meno: chi non sa se il calcolo sia partito, fallito o finito lo ripete, e ogni ripetizione consuma quota vera (R02). La convenzione va stabilita **prima** del blocco 6, che aggiunge l'operazione asincrona più lunga di tutte.

**Rispetto al piano.** Due terzi dell'idea sono già vincolanti o già a piano. **docs/regole-codice.md:184** impone già un modulo unico che esponga `showError` e vieta il `console.error` come unica reazione: il «modulo unico dei messaggi» non è un'idea, è una regola non applicata. **docs/work-plan/05-mappa-geocoding.md:30** ha già la casella «Gestione degli errori: nessun risultato, servizio non raggiungibile, quota superata», a metà, assegnata al blocco 7: i messaggi del geocoding sono quelli. **Resta nuovo** il canale di annuncio in quanto tale — zero `aria-live` e zero `role="status"` in tutto `src/` — e resta nuovo un fatto che nessuna idea aveva notato: `sonner` **è già montato** in `AppToaster.tsx` con i token dell'applicazione e ha **zero chiamanti**. Il canale non va costruito, va usato.

**Dove.** **Blocco 3**, dove nascono comunque i primi chiamanti di un modulo di messaggi (eliminazione tappa con annullamento, primo `stopRepo.update`). Deve stare **prima del blocco 6**: la ripartizione fra i mezzi è l'operazione asincrona più lunga del prodotto e senza convenzione se ne inventerà una propria, che poi andrà riallineata.

**Dipendenze.** Nessuna tecnica. Si sovrappone alla casella 05-mappa-geocoding.md:30 (blocco 7): o si chiudono nello stesso passaggio, o i messaggi si scrivono due volte.

**Rischi.** Una regione assertiva usata troppo interrompe la lettura in corso a ogni pressione di tasto: solo gli errori sono assertivi, tutto il resto passa da `sonner`, che ha già una propria regione. Il rischio vero è duplicare il canale, non non averlo.

**Evidenza.** zero occorrenze di `aria-live` e `role="status"` in `src/`; le due sole di `role="alert"` in src/components/ui/Field.tsx:50 e src/features/trips/TripFormDialog.tsx:125; src/app/layout/AppToaster.tsx (Toaster `sonner` montato) con **zero occorrenze di `toast(` in tutto `src/`**; src/features/trips/TripPlannerPage.tsx:162 (errore in un `<p>` senza ruolo) e :86-87 (`addFromMap` chiama `reverseGeocode` senza `try/catch`); src/features/trips/StopSearchBox.tsx:68-69 (`catch { setFound([]) }`, errore ingoiato); `downshift ^9.4.0` in package.json, nessuna occorrenza di `getA11yStatusMessage` in `src/`; docs/regole-codice.md:184; docs/work-plan/05-mappa-geocoding.md:30.

### 12. Guscio installabile e riavviabile senza rete: manifest, icone, service worker con strategia di aggiornamento dichiarata

**M** · coperta in parte · fusa da: «Applicazione installabile e utilizzabile senza rete» (solo il pezzo a, guscio installabile) + «Manifest e service worker: l'applicazione si installa e riapre ciò che ha già». Il pezzo (b) della prima — corridoio di tile lungo il percorso — è confluito nell'idea seguente, perché risponde alla stessa domanda con un mezzo diverso.

**Il problema.** L'applicazione è una pagina web che a ogni apertura scarica il guscio dalla rete: public/ contiene il solo logo-mark.svg, index.html ha un unico <link rel> (riga 5, la favicon), e in src/, index.html e vite.config.ts non c'è una sola occorrenza di serviceWorker o manifest. I dati sono già in IndexedDB e sopravvivono da soli; è il guscio che non c'è. Senza rete l'applicazione non parte affatto, e non si installa su nessun dispositivo.

**La proposta.** Solo il pezzo che manca davvero: (1) chiudere la casella già a piano dello Step 01 — icone in tutte le misure, apple-touch-icon, manifest — invece di aprirne una nuova; (2) service worker con precache del solo guscio applicativo, e **strategia di aggiornamento decisa prima di scriverlo** («nuova versione disponibile, ricarica») invece dei valori predefiniti; (3) una schermata di stato che dica con onestà cosa funziona senza rete: si rileggono viaggi, percorsi e costi già calcolati, non si geocodifica un indirizzo nuovo né si calcola un itinerario nuovo. Le tile della mappa restano fuori da questa cache: sono l'idea separata qui sotto.

**Perché vale.** L'architettura è già local-first per costruzione: tutto è in IndexedDB. Non renderlo installabile è l'unico punto in cui il prodotto butta via un vantaggio che ha già pagato. Effetto secondario non trascurabile: un'applicazione installata ha più probabilità di ottenere lo storage persistente dal browser, e R03 (perdita dei dati locali, priorità alta) oggi è mitigato dal solo backup manuale — src/db/backup.ts:25-30 crea un link di download che qualcuno deve ricordarsi di cliccare. Va però promesso per quello che è: offline si rilegge ciò che è già stato calcolato, non si calcola nulla di nuovo.

**Rispetto al piano.** Metà è già una casella del piano, l'altra metà non esiste da nessuna parte. Coperta: docs/work-plan/01-fondamenta.md:30-31, casella [~] «Logo e identità visiva (SVG scalabile, favicon, icona applicazione). Manca l'icona applicazione: public/ contiene solo logo-mark.svg, non c'è manifest né apple-touch-icon» — assegnata al blocco 7 (README.md:66). Quindi icone e manifest NON sono un'idea nuova: sono una casella aperta che basta chiudere. Non coperto da nessuna casella, in nessuno dei 17 file di step né nei 23 ADR: il service worker, il precache del guscio, la strategia di aggiornamento e la schermata che dichiara cosa funziona senza rete. Lo Step 11 (Electron) copre il desktop pacchettizzato, non l'installazione dal browser; lo Step 12 copre la cache offline dei dati remoti, che è un'altra cosa. Correzione all'evidenza delle due idee originali: entrambe motivavano il rinvio con «a 375 px la pagina sborda di 113 px» — quel numero è morto con il blocco 2 (README.md: sbordo 0 px a 375, 768 e 1024 su tutte le pagine tranne il pianificatore, misurato su main per D22). La precondizione che le due idee davano per mancante è invece soddisfatta: resta fuori il solo pianificatore, 16B, blocco 6 bis.

**Dove.** Icone e manifest: **blocco 7**, dove già vive il residuo dello Step 01, senza aprire caselle nuove. Service worker e strategia di aggiornamento: decisione **prima del blocco 11**, realizzazione nel blocco 11 al posto di gran parte di Electron. Non prima del blocco 6 bis se si vuole promettere l'uso in cabina: il pianificatore su telefono è ancora rotto e a 375 px la mappa è larga 0 px.

**Dipendenze.** Il blocco 2 è chiuso e la precondizione è soddisfatta fuori dal pianificatore. Le icone e il manifest possono chiudersi nel blocco 7 insieme al resto del residuo dello Step 01. Il service worker va deciso **prima del blocco 11**, perché cambia la domanda a cui il blocco 11 risponde (vedi l'idea sullo Step 11 condizionale, che senza questa decade).

**Rischi.** Due, e il secondo è una regola del progetto e non un'opinione. (1) Un service worker mal versionato serve per giorni una versione vecchia e fa sembrare rotte correzioni già rilasciate: è la ragione per cui la strategia di aggiornamento va scritta prima del codice. (2) **Il service worker non deve diventare una seconda cache per ORS e Nominatim.** src/services/cache.ts è oggi l'unico punto in cui le chiamate esterne vengono deduplicate, servite da IndexedDB con TTL per specie (geocode/reverse 90 giorni, route/matrix 30) e conteggiate a quota; un fetch handler che intercettasse quelle risposte creerebbe uno storage parallelo con una politica di scadenza non dichiarata — contro H5 e contro la regola «Storage separati per scopo, con policy di ciclo di vita dichiarata» di docs/regole-codice.md. Va scritto nell'ADR che il service worker gestisce il solo guscio statico. (3) vite-plugin-pwa è una dipendenza nuova: docs/regole-codice.md, «Cerca prima di creare, valuta prima di aggiungere una dipendenza», la subordina a conferma esplicita dell'utente. (4) Su iOS non esiste il prompt di installazione e lo storage resta sfrattabile.

**Evidenza.** ls public/ → solo logo-mark.svg; index.html:5, unico <link rel>; grep serviceWorker|manifest su src/, index.html, vite.config.ts, package.json → zero occorrenze; docs/work-plan/01-fondamenta.md:30-31 (la casella [~]); README.md:66 (Step 01 → blocco 7); src/db/backup.ts:25-30 (backup manuale via link di download); src/services/cache.ts:14-19 (i TTL per specie); docs/work-plan/rischi-e-note.md:30-38 (R03).

### 13. Lo Step 11 diventa condizionale, e il backup automatico su cartella esce da lì perché risponde a un rischio a priorità alta

**S** · coperta in parte · fusa da: Idea singola, con il conteggio delle caselle corretto: «Da togliere: lo Step 11 (Electron) va ridotto a tre caselle condizionate e spostato dopo il primo cliente».

**Il problema.** Lo Step 11 porta con sé firma macOS con account sviluppatore a 99 $ l'anno, certificato Windows, electron-updater e compilazione su due piattaforme in integrazione continua — un impianto di distribuzione con manutenzione ricorrente, per un'applicazione che oggi non ha un utente esterno. Nel frattempo R03 è a priorità alta, la sua unica mitigazione automatica è dentro questo blocco, che è il penultimo, e oggi il backup si fa a mano cliccando un link (src/db/backup.ts:25-30).

**La proposta.** Due cose, e la seconda è quella che vale. (1) Riscrivere lo Step 11 come step **condizionale**: guscio, dialoghi file nativi, notifica a applicazione chiusa, con scritto in testa che si apre solo quando esiste un cliente che chiede una cosa che il browser non dà; firma, notarizzazione, aggiornamento automatico e compilazione su due piattaforme escono dalle caselle e diventano una riga accanto a R06, dove i costi già stanno. (2) **Scorporare il backup automatico su cartella** e non tenerlo in ostaggio del blocco 11: la File System Access API lo dà su Chrome ed Edge senza pacchettizzare nulla, e R03 va aggiornato di conseguenza, perché oggi dice che il rischio «si chiude definitivamente allo Step 11», cioè fra otto blocchi.

**Perché vale.** Toglie dal piano una taglia L che non serve a nessun utente attuale, con due costi ricorrenti e un impianto da mantenere; e stacca da quella taglia L l'unica casella che risponde a un rischio a priorità alta, anticipandola di otto blocchi. Un piano che cresce e non si pota smette di essere letto.

**Rispetto al piano.** Il piano registra già due pezzi della domanda, ma non la domanda. Coperto: rischi-e-note.md:63-71 (R06) e 11-electron.md:48-53 hanno già la decisione «se il programma resta interno o va a clienti terzi», da prendere allo Step 11; e rischi-e-note.md:36-37 assegna già il backup su file system allo Step 11 come chiusura di R03. Non coperto: nessuna riga del piano mette in discussione la **taglia** dello Step 11 — resta L con 17 caselle e blocco 11 (README.md:91). L'idea come formulata ha però due difetti da correggere prima di portarla al committente. (1) Presuppone il guscio installabile: senza quella decisione, questa non sta in piedi ed è giusto che la sua sorte sia legata. (2) Sbaglia il conteggio: diceva «una sola casella risponde a un rischio vero». Sono due. Il backup automatico (11-electron.md:24, contro R03 a priorità alta) e la **notifica di sistema per le scadenze** (11-electron.md:26), il cui valore è **cresciuto** dopo lo Step 17, non calato: il riquadro «Incombenze» del blocco 4 avvisa chi ha l'applicazione aperta (17-manutenzioni-scadenze.md:91-101), mentre una scadenza che matura a applicazione chiusa non raggiunge nessuno né con la PWA né con il cruscotto. È la sola capacità che resta esclusiva di Electron, e va scritta come tale invece che tolta.

**Dove.** La potatura dello Step 11: decisione di piano, da prendere insieme a quella sul guscio installabile e comunque **prima del blocco 10**, perché è lì che il piano comincia a costruire per il desktop. Il backup automatico su cartella: **blocco 7 o prima**, cioè appena c'è occasione — è l'unico pezzo di questo lotto che risponde a un rischio a priorità alta e che oggi sta nel penultimo blocco senza motivo tecnico.

**Dipendenze.** Il punto (1) presuppone che il guscio installabile venga accettato: senza, decade — è il guscio a rendere Electron rinviabile. Il punto (2) è indipendente da tutto e da chiunque, e si può fare quando si vuole. Va coordinato con l'idea sul PMTiles, che segue lo Step 11 e resta ferma con lui.

**Rischi.** **È una domanda al committente, non una deduzione dal codice.** Se ha già deciso che il prodotto è un programma desktop e non un sito, il punto (1) è sbagliato e va scartato subito. Sul punto (2): la File System Access API non esiste su Safari né su Firefox, quindi non chiude R03 per tutti — va scritto invece che scoperto, e il backup manuale resta la via di riserva.

**Evidenza.** docs/work-plan/11-electron.md (17 caselle, taglia L), :24 (backup automatico su file system), :26 (notifiche di sistema per le scadenze), :33-36 (firma macOS, firma Windows, electron-updater, compilazione su due piattaforme); docs/work-plan/rischi-e-note.md:30-38 (R03, priorità alta, «si chiude definitivamente allo Step 11») e :63-71 (R06); README.md:91 (Step 11, L, 0/17, blocco 11); src/db/backup.ts:25-30 (l'unico backup esistente è un link di download manuale); docs/work-plan/17-manutenzioni-scadenze.md:91-101 (le incombenze sul cruscotto, che avvisano solo ad applicazione aperta).

## Dentro il blocco 3

_Lavoro che si aggancia al dettaglio tappa, cioè alla sessione che sta per cominciare._

### 14. La provenienza del percorso non arriva dove i numeri si guardano, e il ripiego confonde tre cause diverse

**M** · coperta in parte · **IN PARTE PROMOSSA A PIANO** il 19 agosto 2026 · fusa da: «Provenienza e freschezza dei percorsi salvati» + il punto sul ripiego 404/servizio non disponibile di «Politica di quota e di errore condivisa fra le schede»

> **Il committente ci è arrivato per la porta principale**, chiedendo perché l'itinerario mostri una
> linea retta invece di seguire le strade. Tre pezzi di questa scheda sono quindi diventati caselle
> dello [Step 06](06-pianificazione-percorso.md): la pastiglia «Stima» che porta alla chiave, il
> motivo del ripiego conservato sul percorso, e il ricalcolo dei percorsi già stimati. Restano qui,
> **non promossi**, la provenienza nei report e nell'elenco viaggi — che sono blocco 8 — e la forma
> che quella colonna deve prendere senza violare S4.
>
> **Una riga dell'evidenza qui sotto è invecchiata**, e va letta sapendolo: `settings.orsApiKey` non
> esiste più dal blocco 2 bis — la chiave è uscita da `Settings` ([D28](00-decisioni-tecniche.md)) e
> la guardia oggi è `if (orsApiKey) return`. La sostanza non cambia: il ricalcolo automatico gira
> **solo** quando la chiave manca, ed è deliberato per non bruciare quota.

**Il problema.** Un percorso calcolato senza chiave ORS, o durante un guasto, viene salvato con `provider: 'estimate'` e non viene mai più ricalcolato: il ricalcolo automatico è attivo solo quando la chiave NON c'è (`if (settings.orsApiKey) return`, useTripPlanner.ts:89) e non esiste alcun comando per rifare i percorsi vecchi. La stima è una linea d'aria per 1,32 (lib/geo.ts:20) e diventa la base di ogni costo e di ogni serie dei report (analytics.ts:28-36). Tutti i percorsi dei dati dimostrativi sono `estimate` (seed.ts:163). E il ripiego appiattisce cause diverse: `calculateRoute` cattura qualunque errore e ritorna una stima (routing.ts:138-141), quindi «nessuna chiave», «servizio irraggiungibile», «quota superata» e «nessun itinerario possibile per questo mezzo» — che per un camion alto quattro metri è un'informazione di dominio importante — diventano tutti la stessa linea dall'aria plausibile.

**La proposta.** Portare la provenienza dove i numeri si guardano: elenco viaggi, tabella utilizzo mezzi, riquadri dei report. Conservare in `VehicleRoute` il MOTIVO del ripiego invece del solo `provider`, perché i quattro casi vogliono quattro risposte diverse. Un comando «ricalcola i percorsi stimati» che dichiara prima quante chiamate costerà, offerto quando una chiave viene inserita.

**Perché vale.** Chi legge un rendiconto deve poter distinguere gli euro che vengono da un itinerario reale da quelli che vengono da una riga tirata sulla mappa: la differenza esiste già nel database e non arriva mai in pagina. Senza il ricalcolo, il giorno in cui si inserisce la chiave tutto lo storico resta stimato per sempre.

**Rispetto al piano.** docs/work-plan/06-pianificazione-percorso.md ha «[x] Ripiego su stima in linea d'aria quando il servizio non è disponibile, con avviso esplicito», e la casella è meritata: il pannello di riepilogo mostra la pastiglia «Stima» e la mappa disegna il tratto tratteggiato. Coperto quindi l'avviso NEL PIANIFICATORE. Non coperto da nessuna casella: la provenienza altrove (elenco viaggi, utilizzo mezzi, report), il ricalcolo dei percorsi stimati, e la distinzione fra le cause del ripiego.

**Dove.** Il campo e il motivo del ripiego nel **blocco 3**, dentro la migrazione delle `legs` che quel blocco deve comunque scrivere — dopo, sarebbe una migrazione in più per un campo che poteva viaggiare con quella. La visualizzazione nei report nel **blocco 8**, il ricalcolo insieme alla politica di quota nel **blocco 6**.

**Dipendenze.** Il campo aggiuntivo su `VehicleRoute` va fatto nella stessa migrazione delle `legs`, già richiesta dalla casella «Riepilogo per tratta» del blocco 3 (06-pianificazione-percorso.md, con il rilievo «Le tratte sono già calcolate e restituite… la casella richiede quindi una migrazione dello schema Dexie»). Il ricalcolo di massa non va prima della politica di quota.

**Rischi.** Un ricalcolo di massa può bruciare la quota giornaliera in un colpo: a lotti, con il conteggio dichiarato prima. E la pastiglia «Stima» oggi usa `tone="warn"`: portandola in tabella su ogni riga si rischia una colonna gialla che non dice più uno stato ma una provenienza — va decisa la forma prima del colore, o si viola S4.

**Evidenza.** src/features/trips/useTripPlanner.ts:72-80 (si salva il solo `provider`) e :87-94 (ricalcolo automatico solo senza chiave); src/lib/geo.ts:20 (`DETOUR_FACTOR = 1.32`); src/services/routing.ts:138-141 (ogni errore diventa una stima); src/db/seed.ts:163; `grep -rn provider src/features src/app` → solo TripSummaryPanel.tsx:27 e TripPlannerPage.tsx:59, nessuna occorrenza nei report o nell'elenco viaggi; src/features/reports/analytics.ts:28-36

### 15. Un viaggio chiuso non si riscrive in silenzio

**S** · nuova · fusa da: «Cancellazione logica e storico chiuso non riscrivibile» (ridotta: la parte sulla cancellazione logica è stata scartata, non fusa)

**Il problema.** `tripRepo.update` accetta qualunque modifica anche su un viaggio già in stato `done` (repositories.ts:101), e l'intestazione del pianificatore consente di cambiarne nome, data e stato senza alcun controllo (TripPlannerHeader.tsx:33,55,64). Ne segue che un rendiconto di marzo non è riproducibile: modificare le tappe di un viaggio chiuso ne cambia il totale in silenzio.

**La proposta.** Un blocco esplicito sulla modifica dei viaggi in stato `done`, con riapertura dichiarata — un gesto separato, non un campo che si edita per sbaglio. Il filtro sta nel repository, che è esattamente il compito che `CLAUDE.md` assegna a quel layer.

**Perché vale.** Rende i report riproducibili, che è la premessa di ogni decisione presa sopra di essi. È il complemento del congelamento del costo su `VehicleRoute`: quello impedisce che il passato cambi quando cambia l'anagrafica, questo impedisce che cambi quando cambia il viaggio.

**Rispetto al piano.** Nessuna casella del piano riguarda l'immutabilità di un viaggio concluso né la cancellazione logica. Ma l'idea originale proponeva molto più di quanto regga alla verifica, e la proposta qui sotto è ridotta a ciò che sopravvive: le lapidi `deletedAt` sono state tolte, e il motivo sta in `motivo_verdetto` di questa riga — l'argomento che le giustificava è la sincronizzazione dello Step 12, blocco 12, dove ha un consumatore. Introdurle ora significa scrivere un campo il cui unico lettore arriva fra otto blocchi, che è la forma esatta dell'errore che D16 ha appena tolto con `Company.color` e che D23 si è rifiutata di rifare con il contrassegno di specie.

**Dove.** Blocco 3: il dialogo di dettaglio tappa è il primo chiamante di `stopRepo.update` e nasce lì il momento in cui una tappa di un viaggio chiuso diventa modificabile per la prima volta. Farlo dopo significa scrivere il dialogo due volte. Le lapidi, semmai, al blocco 12 e non prima.

**Dipendenze.** Nessuna. Va prima che i report del blocco 8 vengano presi sul serio da qualcuno.

**Rischi.** Se il blocco è troppo rigido diventa un ostacolo su un'applicazione a utente singolo, dove correggere un errore di battitura su un viaggio chiuso è legittimo. La riapertura deve costare un clic, non tre. E `src/app/data.ts` viola H4 con 17 dipendenti (debito 7, blocco 7): finché legge Dexie direttamente, un filtro messo solo nei repository non copre tutto — vale per questo controllo come varrebbe per qualunque altro.

**Evidenza.** src/db/repositories.ts:101 (`update: (id: ID, patch: Partial<Trip>) => db.trips.update(...)`, nessun controllo sullo stato) e :102-108 (`remove` cancella tappe, percorsi e viaggio in transazione); src/features/trips/TripPlannerHeader.tsx:33,55,64 (nome, data e stato modificabili sempre); docs/work-plan/00-decisioni-tecniche.md, D16 e D23 (un campo scritto e mai letto è l'errore da non rifare); docs/work-plan/12-cloud-login.md, casella «Coda delle modifiche effettuate offline, riprodotte alla riconnessione»

### 16. Indice per azienda su tappe e percorsi, geometria fuori dalla riga, e un seed a volume vero

**M** · coperta in parte

**Il problema.** `useCompanyRoutes` e `useCompanyStops` leggono l'intera tabella e filtrano in memoria perché né `stops` né `routes` hanno un indice per azienda. Sopra ci sta un aggregato quadratico: `useTripSummaries` passa a `summarizeTrip` tutti i percorsi e tutte le tappe per ogni viaggio, e dentro si rifiltra per `tripId` e con `stopIds.includes`. Non serve solo ai report: lo usano l'elenco viaggi, la scheda del mezzo e — via `useReportData` — il cruscotto. Il costo peggiore è la geometria: l'itinerario completo sta dentro la riga del percorso, quindi leggere i percorsi per sommare dei chilometri deserializza tutte le polilinee di tutti i viaggi. Oggi non si vede perché il seed genera geometrie di poche coordinate — deposito, tappe, deposito — mentre un itinerario ORS vero ne ha migliaia.

**La proposta.** Tre pezzi, di valore e di rischio molto diversi, e vanno separati. **(a) L'indice, da fare.** `companyId` denormalizzato e indicizzato su `stops` e `routes`, accodato alla `version(2)` del blocco 4. Costo quasi nullo se sta lì, e i repository devono mantenerlo coerente sulle scritture. **(b) Il seed a volume, da fare prima di (c).** Un generatore di dati di prova a volume vero — 200 viaggi, 5.000 tappe, geometrie con migliaia di coordinate. Senza, nessuna misura è possibile, e il seed attuale nasconde esattamente il costo che conta. **(c) La geometria fuori dalla riga: si decide, non si fa a scatola chiusa.** Tabella dedicata oppure polilinea codificata decodificata su richiesta. Va decisa al blocco 4, con la misura di (b) in mano, e scritta come ADR anche se la risposta fosse «non ora»: cambia la forma del backup JSON, quindi rifarla dopo costa due volte la compatibilità.

**Perché vale.**

**Rispetto al piano.** Il piano copre la _riscrittura_ di questi due hook ma per un altro motivo: debito 7 in docs/work-plan/RIPRENDI-QUI.md («src/app/data.ts viola H4, con 17 dipendenti… due hook fanno join a mano fra viaggi, percorsi e tappe che i repository non espongono. Blocco 7»), registrato in D15 e nei Rilievi dello Step 02. Quella casella è di _stratificazione_, non di prestazioni: rimette i join dentro i repository lasciando intatte la scansione di tabella intera e la geometria dentro la riga. La casella «Configurare Dexie con lo schema e gli indici (per company, per data, per mezzo)» dello Step 02 è spuntata [x], ma su `stops` e `routes` l'indice per azienda non esiste — è una casella che non regge, e va corretta invece che aggirata. Nessuna casella, in nessuno step, parla di dove vive la geometria né di dati di prova a volume.

**Dove.** Blocco 4 (manutenzioni, Step 17A) per (a) e per la decisione di (c), (b) subito prima. **Non blocco 3, come diceva l'idea originale:** aggiungere `timeWindow` e `priority` a `Stop` non tocca lo schema Dexie — sono proprietà non indicizzate, e per lo stesso ragionamento di D16 IndexedDB salva l'oggetto intero. Lo Step 02 lo dice esplicito: «La prima migrazione vera arriva con il blocco 4, lo Step 17». È lì che c'è la `version(2)` su cui accodarsi.

**Dipendenze.** (a) va accodato alla `version(2)` del blocco 4 e obbliga i repository a mantenere `companyId` coerente sulle scritture. (c) non si valuta senza (b). Il blocco 7 riscriverà comunque questi due hook per H4 (debito 7): se (a) non entra al blocco 4, la stessa riga di codice viene toccata due volte.

**Rischi.** Tocca schema, backup e repository: `critic` obbligatorio per CLAUDE.md a prescindere dalla dimensione. Spostare la geometria fuori dalla riga cambia la forma dell'export JSON, quindi `backupSchema.ts`, `SCHEMA_VERSION` e la compatibilità dei backup già prodotti. La denormalizzazione introduce un dato in due posti, che è il difetto che D23 ha appena tolto altrove: va scritto chi lo tiene allineato.

**Evidenza.** src/app/data.ts:106-118 e :121-133 (`db.routes.toArray()` / `db.stops.toArray()` e filtro in memoria — righe verificate oggi); src/db/db.ts:51-52 (`stops: 'id, tripId, seq, assignedVehicleId'`, `routes: 'id, tripId, vehicleId, [tripId+vehicleId]'`: nessun `companyId`); src/features/trips/useTripSummaries.ts:26-29; src/features/reports/analytics.ts:20 e :26-29 (`routes.filter(r => r.tripId === trip.id)` e `stops.filter(s => route.stopIds.includes(s.id))`); src/entities/types.ts:133 (`geometry: [number, number][]` dentro `VehicleRoute`); src/db/seed.ts:144-160 (la geometria del seed è deposito + tappe + deposito); chiamanti verificati: src/features/trips/TripsPage.tsx:11, src/features/reports/useReportData.ts:28-30, src/features/vehicles/useVehicleStats.ts:20; src/db/backupSchema.ts:39 e :56 (i percorsi entrano nel backup, geometria compresa).

### 17. Recharts fuori dal chunk d'ingresso

**S** · coperta in parte

**Il problema.** `src/app/routes.tsx` dichiara in un commento che le pagine che trascinano librerie pesanti — mappa e grafici — si caricano solo quando servono. Per la mappa è vero: `TripPlannerPage` è lazy. Per i grafici no: la home non è una rotta lazy e importa direttamente `CostTrendChart`, quindi Recharts finisce nel chunk d'ingresso di ogni avvio, anche di chi non guarda mai un grafico.

**La proposta.** Caricare `CostTrendChart` con `lazy` + `Suspense` e uno spazio riservato della sua altezza (260 px, la stessa del `ResponsiveContainer`), così i KPI compaiono subito e il grafico dopo. `ReportsPage` è già lazy e continua a condividere lo stesso chunk staccato, quindi non paga nulla. Mezz'ora di lavoro.

**Perché vale.**

**Rispetto al piano.** La regola esiste già ed è vincolante: docs/regole-codice.md, «Correttezza e prevedibilità in React» §7 (stato _attivo_), riga 98 — «Carica con React.lazy + Suspense i componenti pesanti (vista mappa, **pannello report Recharts**, editor di ottimizzazione) invece di includerli nel bundle iniziale». Non è quindi un'idea nuova ma una violazione non censita, e non ha una casella in nessuno step. Ciò che resta davvero nuovo è la constatazione che la home la viola e la misura del prezzo.

**Dove.** Trasversale, si può fare insieme a qualunque blocco, e conviene farlo con il blocco 3 perché non ha dipendenze e non tocca nulla di ciò che il blocco 3 riscrive. Farlo al blocco 8 con gli altri report significherebbe pagarne il prezzo a ogni avvio da qui a lì per nessun motivo.

**Dipendenze.** Nessuna.

**Rischi.** Nessuno tecnico. Lo spazio riservato deve portarsi dietro `min-w-0` come tutto ciò che sta in una griglia (D22 e la regola nuova di CLAUDE.md), altrimenti reintroduce sul cruscotto lo sbordo che il blocco 2 ha appena chiuso — è esattamente la scheda che lo causava. L'ipotesi che anche Zod esca dal primo chunk non regge e non va promessa: Zod serve alla validazione dei form, quindi resta.

**Evidenza.** src/app/routes.tsx:10-13 (il commento) contro src/features/dashboard/DashboardPage.tsx:6 (import diretto di `CostTrendChart`) e :50 (l'uso dentro la `Card`); **verificato oggi sul `dist/` corrente**: `dist/assets/index-*.js` pesa 885.536 byte, 266.256 gzip, e contiene `AreaChart` e `CartesianGrid`, cioè Recharts; `dist/assets/ReportsPage-*.js` pesa 27.058 byte, 8.850 gzip, quindi non duplica la libreria. I numeri dell'idea originale (883,39 kB / 268,57 kB gzip) coincidono con questo build.

### 18. L'assenza di sbordo orizzontale diventa un test che fallisce da solo

**M** · coperta in parte

**Il problema.** Tutto il blocco 2 poggia su misure prese a mano nel browser, e la Definizione di completato dello Step 16 si verifica allo stesso modo. Una volta corretto, nulla impedisce alla prima schermata nuova di reintrodurre lo sbordo — e i blocchi 3, 4 e 5 sono tre schermate nuove di fila. D22 mostra che il difetto era pure invisibile allo strumento sbagliato.

**La proposta.** Solo il pezzo che resta: **le tre asserzioni di sbordo, misurate come impone D22.** Cioè su tutti i contenitori che scorrono e in particolare su `main`, non su `documentElement`, a 375, 768 e 1024 px sulle pagine principali, distinguendo lo sbordo voluto (`truncate`, tabella nel suo `overflow-x-auto`) da quello che nessuno ha chiesto. Con esse, l'argomento che decide lo strumento: **jsdom non fa layout**, quindi `scrollWidth` e le larghezze calcolate lì non misurano niente e il test sarebbe verde per costruzione. Per questo caso serve un browser vero, in una configurazione separata dai test unitari.

**Perché vale.**

**Rispetto al piano.** L'ambiente di test è già a piano e già assegnato: Step 01, casella «[~] Vitest + Testing Library configurati» con la nota «manca l'ambiente DOM, quindi un test di componente è ancora fisicamente impossibile. È lavoro del blocco 7, insieme a fake-indexeddb», e debito 8 in RIPRENDI-QUI.md. Anche la Definizione di completato dello Step 16 è già scritta. Resta nuovo solo il _contenuto_ del test e l'argomento che decide lo strumento.

**Dove.** Blocco 7, dove l'ambiente di test è già previsto — **non prima**. L'unica anticipazione che si giustifica è al blocco 6 bis: lì il pianificatore va misurato comunque, ed è l'unica pagina rimasta a sbordare. Anticiparlo al blocco 3 costerebbe M per proteggere schermate che ancora non esistono.

**Dipendenze.** Nessuna tecnica. Non sostituisce `fake-indexeddb` per i test dei repository, che è la seconda metà del debito 8 e sta nello stesso blocco. Se prima entra il perimetro dei test corretto (`test.include` su `src/`), questa configurazione nasce già pulita.

**Rischi.** Il browser mode scarica un browser e allunga l'esecuzione: va in una configurazione separata, così i 54 test unitari restano istantanei. Il pericolo vero è scivolare in prove end-to-end lente e fragili: servono misure di layout su poche pagine, non percorsi utente. E vale D13: a scheda considerata nascosta non arriva nessuna notifica di ridimensionamento, quindi un test che ridimensiona la finestra va scritto sapendolo.

**Evidenza.** docs/work-plan/16-tablet-e-mobile.md:15-23 (le misure a mano) e la sua Definizione di completato; docs/work-plan/00-decisioni-tecniche.md D22:648-666 (il metodo di misura corretto, e il difetto da 71 px che il metodo sbagliato nascondeva); docs/work-plan/01-fondamenta.md:57-59 e :88-89 (Testing Library non installata, ambiente DOM assente, lavoro del blocco 7); docs/work-plan/RIPRENDI-QUI.md debito 8; vite.config.ts (nessuna sezione `test`); package.json (nessun `@testing-library/*`, nessun `jsdom`, vitest 4.1.10).

### 19. Il tempo nel modello: data di calendario e istante di partenza, decisi nella migrazione del blocco 3

**M** · coperta in parte · fusa da: «Data di calendario e istante, tenuti distinti» + «Istante di partenza del viaggio, e orario di arrivo calcolabile»

**Il problema.** Trip.date è l'unico riferimento temporale del modello e porta due forme diverse a seconda di chi lo scrive: il form salva mezzanotte UTC, il seed un istante locale delle 07:30. Le aggregazioni non concordano fra loro: il mese si ricava dalla stringa UTC, il giorno della settimana dal fuso locale. Il difetto certo e riproducibile oggi è il valore predefinito del form, che fra mezzanotte e le due propone IERI — caso normale per chi pianifica le consegne del giorno dopo. E il blocco 3 sta per aggiungere timeWindow a Stop: una finestra oraria senza un istante da cui far partire il conto non è verificabile da nulla.

**La proposta.** Solo il residuo: (1) src/lib/date.ts come esecuzione della regola §5 già scritta, con il tipo CalendarDate prodotto nel fuso locale, e la lettura tollerante delle due forme che nel database già coesistono; (2) Trip.startAt come istante con offset esplicito, e la decisione su cosa diventa date — solo giorno, oppure assorbito da startAt — presa nella stessa migrazione di timeWindow e priority; (3) i sei punti da correggere, non uno di più; (4) allineare glossario.md a regole-codice.md §5. Il multi-giorno e il pernottamento restano fuori e vanno dichiarati fuori portata nella casella stessa.

**Perché vale.** Un difetto certo (il predefinito che propone ieri) più il prerequisito senza cui la finestra oraria del blocco 3 nasce campo decorativo. Fatto insieme a timeWindow costa poco; fatto dopo riapre il dialogo, la migrazione e le aggregazioni dei report.

**Rispetto al piano.** Due pezzi su tre vanno tolti. (a) La regola è già vincolante: docs/regole-codice.md §5 «Un solo modulo per denaro, unità e date» prescrive letteralmente «la produzione delle date in formato canonico: mai toISOString() quando serve la data locale», con il perché già scritto: «toISOString() converte in UTC e in Italia sposta il giorno, falsando i filtri per data». Proporre il modulo come idea nuova è riproporre una regola che c'è. (b) Le conseguenze dell'istante hanno già le loro caselle: 06-pianificazione-percorso.md «Riepilogo per tratta: distanza, durata, orario di arrivo previsto» e 07-ottimizzazione-vrp.md «Vincoli morbidi con penalità: finestre orarie, durata massima del turno». Resta NUOVO il prerequisito — nessuna casella e nessun campo dicono da quale istante parta il conto — restano nuove le sei violazioni censite, che nessuna casella rimedia, e resta nuovo un conflitto interno alla documentazione: glossario.md «Convenzioni sulle unità di misura» impone «date in ISO 8601 UTC», che è esattamente ciò che regole-codice.md §5 vieta per le date di calendario. Uno dei due va corretto.

**Dove.** Blocco 3, dentro la migrazione che il blocco 3 fa comunque. È l'informazione che vale di più di tutto il lotto: il blocco 3 è la prossima cosa, tocca Stop per timeWindow e priority e VehicleRoute per i legs, e se la forma del tempo non si decide lì si migrano due volte le stesse due tabelle.

**Dipendenze.** Blocco 3, nella stessa migrazione Dexie di timeWindow e priority — che tocca comunque anche VehicleRoute per i legs. La normalizzazione dei dati già scritti può viaggiare sull'upgrade version(2) del blocco 4. Va comunque prima del blocco 8, che sulle aggregazioni costruisce.

**Rischi.** Le due forme del campo date esistono già nel database, quindi la lettura tollerante serve comunque, con o senza migrazione. L'istante va salvato con offset esplicito o l'ora legale sposta gli arrivi due volte l'anno. Correzione all'evidenza originale: «lo stesso viaggio cade in due giorni diversi a seconda del grafico» vale solo per gli istanti fra mezzanotte e le due locali, non in generale.

**Evidenza.** Verificata oggi su main. src/features/trips/TripFormDialog.tsx:20 (useState con new Date().toISOString().slice(0,10)) e :46 e :57 (parsedDate.toISOString() nel campo date); src/features/trips/TripPlannerHeader.tsx:55 (stessa scrittura); src/db/seed.ts:97-100 (setHours(7,30,0,0)) e :118 (date.toISOString()); src/features/reports/analytics.ts:83 (trip.date.slice(0,7), mese da stringa UTC) contro :201 (new Date(summary.trip.date).getDay(), fuso locale); src/services/cache.ts:39-41 (today() in UTC); src/features/vehicles/expiry.ts:15 (/ 86_400_000); src/entities/types.ts:96 (date: IsoDate, unico riferimento temporale); src/lib/ non contiene alcun modulo date.

### 20. Fotografia dei parametri di costo alla chiusura del viaggio

**M** · coperta in parte

**Il problema.** computeCost legge a runtime sette grandezze dal mezzo e dalle impostazioni di oggi, e i quattro chiamanti applicano quei valori correnti anche a viaggi chiusi mesi fa. Conseguenza verificabile: spuntare «evita pedaggi» nelle impostazioni azzera i pedaggi su otto mesi di storico; correggere il consumo di un camion riscrive i numeri di marzo. Il totale di marzo cambia quando si modifica un'anagrafica ad agosto.

**La proposta.** Solo il pezzo che resta: congelare al passaggio a done il CostBreakdown insieme ai parametri che l'hanno prodotto, non il solo prezzo carburante. Il posto è VehicleRoute, che 02-modello-dati.md e glossario.md descrivono già entrambi come portatore di «geometria, distanza, durata, costi» mentre il tipo non ha alcun campo di costo: la documentazione promette già questo campo. I report leggono la fotografia per i viaggi chiusi e ricalcolano solo per bozza e pianificato. Serve una regola esplicita di invalidazione alla riapertura del viaggio.

**Perché vale.** È la condizione perché un rendiconto sia un rendiconto, e riempie una casella dello Step 08 che oggi non è realizzabile. Se non si fa, il blocco 5 storicizza un parametro su sette e il problema si ripresenta identico al primo mezzo riprezzato o venduto.

**Rispetto al piano.** Lo Step 08 copre un settimo del problema e lo dichiara: casella «Storico dei prezzi con data di validità (un viaggio di marzo va valorizzato al prezzo di marzo)», più «Possibilità di sovrascrivere manualmente qualsiasi voce con il valore reale a consuntivo». Anche 17-manutenzioni-scadenze.md, 17B, ha già la regola giusta per il suo dominio: «Le serie usano i prezzi e le date registrate, non quelle di oggi». Resta NUOVO che gli altri sei parametri restano correnti — consumo, costo al km, costo fisso, tariffa oraria, interruttore evita pedaggi, pedaggio al km — e resta nuovo il luogo dove congelarli. Nuovo anche un dettaglio che il piano non collega: la casella «Confronto tra costo preventivato e costo a consuntivo» dello Step 08 oggi non ha nulla da confrontare, perché un preventivo memorizzato non esiste; questa fotografia è il preventivo.

**Dove.** Decisione della forma nel blocco 3, implementazione nel blocco 5. Il blocco 3 migra comunque VehicleRoute per i legs (06-pianificazione-percorso.md, rilievo: «le tratte sono già calcolate e poi scartate perché VehicleRoute non ha il campo»): decidere lì i campi di costo evita di migrare due volte la stessa tabella.

**Dipendenze.** Popolamento e lettura nel blocco 5, insieme allo storico prezzi e alla fusione delle due formule di costo (07-ottimizzazione-vrp.md, rilievo del 18 agosto). Ma la FORMA del campo va decisa nel blocco 3, perché VehicleRoute viene migrata lì per i legs.

**Rischi.** Serve la regola di invalidazione, altrimenti nasce la categoria peggiore di dato: congelato ma con l'aria di essere aggiornato. Nell'interfaccia i valori fotografati e quelli ricalcolati devono distinguersi a colpo d'occhio, e senza colore (D12 e guardrail S4: il colore dice solo lo stato). Attenzione a non aggiungere il campo prima che qualcuno lo legga: è l'errore che D16 ha appena tolto con Company.color.

**Evidenza.** Verificata oggi su main. src/services/costs.ts:34-46 (sette parametri letti a runtime: consumo :34, prezzo :36, costo al km :39, costo fisso :40, tariffa oraria :42, avoidTolls e tollPerKm :46); quattro chiamanti, tutti con mezzo e impostazioni correnti: src/features/reports/analytics.ts:31 e :136, src/features/trips/useTripPlanner.ts:119, src/features/vehicles/useVehicleStats.ts:47; src/entities/types.ts:128-138 (VehicleRoute, nessun campo di costo — le righe sono scalate di due rispetto all'evidenza originale) contro docs/work-plan/02-modello-dati.md riga VehicleRoute e docs/work-plan/glossario.md riga «Percorso mezzo», che i costi li dichiarano entrambi.

### 21. Costo di possesso e costo pieno al chilometro, tenuti separati dal costo di missione

**M** · coperta in parte · fusa da: «Costi di possesso: leasing, noleggio, ammortamento, bollo, assicurazione» + «Costi annui di possesso del mezzo e costo pieno al chilometro»

**Il problema.** Le cinque voci di computeCost sono tutte proporzionali a chilometri, ore o numero di viaggi: nessuna corre a mezzo fermo. Il modello dice che un mezzo fermo costa zero, che è il contrario del vero. fixedCostPerTrip esiste ma è un costo per viaggio e scarica sull'utente il compito di ricavarsi a mente un numero da una rata mensile — nel seed vale 45 euro per un bilico e 20 per tutto il resto, cioè un valore inventato. Il totale viene però mostrato ovunque come «costo» del viaggio, e analytics.ts ci costruisce sopra gli andamenti mensili.

**La proposta.** Solo il residuo, in due tempi. Nel blocco 4, mentre le tabelle si scrivono: decidere dove sta una rata di leasing o una quota di ammortamento, e se il mezzo prende forma di possesso e chilometraggio annuo previsto. Nel blocco 5, dove la terza decisione dello Step 17 è già rimandata: un costo pieno al km derivato dividendo le uscite di possesso per la percorrenza reale su finestra mobile, mostrato nel rendiconto come riga distinta dal costo di missione e mai sommato ad esso, con la regola di ripartizione visibile accanto al risultato. L'ottimizzatore continua a minimizzare il solo costo di missione, perché il costo fisso annuo non dipende dal percorso.

**Perché vale.** È il numero da cui dipende ogni decisione di prezzo e l'unico che dice se un mezzo sta perdendo soldi. Senza, il margine dell'idea sul ricavo è ottimista di una quantità che nessuno conosce. La parte di calcolo è banale: il lavoro vero è mostrare da dove viene il numero.

**Rispetto al piano.** Il blocco 4 copre la metà che riguarda la registrazione, e lo dichiara con le stesse parole delle due idee: 17-manutenzioni-scadenze.md, «Il punto», apre con «Un mezzo costa anche quando è fermo. Assicurazione, bollo, revisione, tagliandi, gomme, un guasto che capita a marzo… l'applicazione oggi non registra da nessuna parte. Il costo che sa calcolare è quello di un viaggio; il costo di possedere il mezzo non lo vede». MaintenanceSchedule porta già tipo, prossima scadenza, cadenza e importo previsto, e «un pagamento rateale» è esplicitamente uno dei suoi esempi. 17B ha già «Costo di manutenzione al chilometro, per mezzo» e «Confronto fra il previsto delle scadenze e lo speso davvero», e la terza decisione aperta dello Step 17 è esattamente «la manutenzione entra nel costo al chilometro?», rimandata al blocco 5. Restano NUOVI tre pezzi: (1) il leasing, il noleggio e l'ammortamento non sono manutenzione e lo Step 17 mette fuori portata «fatture, IVA, scadenzari di pagamento» — va deciso se una rata sta come MaintenanceSchedule ricorrente o vuole un suo posto, e va deciso mentre le due tabelle si scrivono, non dopo; (2) la distinzione fra costo di missione e costo pieno come due grandezze mai sommate; (3) il divisore su finestra mobile e la regola che l'ottimizzatore continua a minimizzare il solo costo di missione.

**Dove.** Decisione dentro il blocco 4, prima che MaintenanceRecord e MaintenanceSchedule siano scritte; calcolo nel blocco 5. Il blocco 4 è la prossima cosa dopo il blocco 3: è l'unica finestra in cui questa domanda costa una riga di progettazione invece di una version(3).

**Dipendenze.** La decisione sta nel blocco 4 e non può aspettare, perché è lì che si decide che forma ha una spesa datata. Il calcolo sta nel blocco 5, insieme allo storico prezzi, alla fotografia dei costi e alla fusione delle due formule: i chiamanti di computeCost da aggiornare sono quattro, e vanno toccati una volta sola. La percorrenza reale eredita l'errore dell'odometro finché nessuno lo aggiorna con regolarità — lo Step 17 lo dice già della scadenza a chilometri, e vale identico qui.

**Rischi.** Una parte dell'evidenza originale sta per scadere: «non esiste alcun campo dove registrare assicurazione annua e tassa di possesso» sarà falsa appena chiude il blocco 4. Sommare costo pieno e costo di missione in un unico totale rovinerebbe il confronto fra soluzione manuale e ottimizzata previsto dallo Step 07: devono restare due grandezze separate. Una convenzione di ripartizione invisibile produce numeri che nessuno crede. E un campo forma di possesso aggiunto su Vehicle senza un lettore è precisamente l'errore che D16 ha appena tolto con Company.color: entra solo insieme a chi lo legge. Rimosse dalle proposte originali due affermazioni non sostenute: il margine ottimista «di circa un terzo», e l'argomento sull'ottimizzatore che oggi computeCost non chiama nemmeno.

**Evidenza.** Verificata oggi su main. src/services/costs.ts:26-62, e in particolare :33-46: tutte le voci sommate sono di missione; src/entities/types.ts:64-66 (costPerKmExtra, fixedCostPerTrip, driverCostPerHour sono gli unici tre campi di costo del mezzo); src/db/seedCatalog.ts:190 (fixedCostPerTrip: spec.typeId === 'semi' ? 45 : 20, cioè una costante inventata dal seed); nessun campo di possesso o finanziamento in src/entities/types.ts:34-76; zero occorrenze di leasing, ammortamento, possesso o TCO in tutto docs/, riverificato oggi.

### 22. Riferimento del documento sulla tappa, nello stesso dialogo che il blocco 3 apre

**S** · nuova

**Il problema.** Stop porta label, address, coordinate, demandKg, demandM3, serviceMinutes, requiredTypeId, assignedVehicleId e notes, e nient'altro. Non c'è modo di dire quale ordine o quale bolla quella consegna evade. Il foglio di viaggio in PDF dello Step 10 nascerebbe come un elenco di indirizzi con dei chilogrammi accanto, e l'autista riscriverebbe a penna il riferimento di ogni tappa.

**La proposta.** UN campo solo su Stop, non due: `documentRef` (ordine, bolla, DDT), aggiunto dentro il dialogo di dettaglio tappa che il blocco 3 costruisce comunque, nella stessa migrazione Dexie che quel blocco apre già per timeWindow e priority. Il destinatario libero proposto dall'idea originale va invece TOLTO: Place ha già `contact` (src/entities/types.ts:86), e un secondo posto dove abita lo stesso dato è esattamente ciò che docs/regole-codice.md §«Tipi di dominio dichiarati una volta sola» vieta — due copie divergono in silenzio. Per una tappa che non punta a un Place, `label` e `notes` già bastano. Restano respinti, e l'idea originale lo diceva bene: l'e-CMR e il set completo dei campi della lettera di vettura.

**Perché vale.** È l'unica idea del lotto il cui costo si moltiplica se la si rimanda, e il blocco a cui appartiene è quello che parte adesso. Farla dopo costa una seconda migrazione Dexie, una seconda revisione del dialogo e un secondo passaggio dal critic, per un campo stringa. Rende il PDF dello Step 10 un documento consegnabile invece di un elenco da integrare a mano.

**Rispetto al piano.** Nessuna casella del piano lo copre. docs/work-plan/06-pianificazione-percorso.md:26 elenca per esteso i campi del dettaglio tappa — «carico in kg e m³, tempo di servizio, finestra oraria, priorità, note» — e un riferimento documentale non c'è; docs/work-plan/10-export.md:33 prevede il foglio di viaggio in PDF senza dire da dove verrebbe il riferimento di ogni consegna; docs/work-plan/02-modello-dati.md descrive Stop come «luogo, carico, tempo di servizio, finestra oraria, mezzo richiesto». Verificato anche sul codice: src/entities/types.ts:107-119 non ha nulla del genere, e src/entities/schemas.ts:188-204 conferma campo per campo.

**Dove.** Blocco 3, la prossima cosa. Va deciso PRIMA che la sessione del blocco 3 cominci, il che significa modificare il prompt che sta in fondo a docs/work-plan/RIPRENDI-QUI.md: oggi quel prompt elenca quattro voci e non comprende questa.

**Dipendenze.** Blocco 3, e strettamente lì. Tocca src/entities/types.ts, src/entities/schemas.ts, lo schema Dexie e src/db/backupSchema.ts (dove il test che sorveglia i due elenchi lo intercetterebbe comunque). Passaggio dal critic già previsto dal blocco.

**Rischi.** Rischio H3 concreto e va detto: il prompt del blocco 3 in RIPRENDI-QUI.md carica quel dialogo di demandKg, demandM3, serviceMinutes, note, requiredTypeId, timeWindow e priority. Aggiungendo documentRef si arriva a otto campi in una schermata sola, e con il dialogo a tutto schermo su telefono i 350 righe si avvicinano: il dialogo va previsto in sottocomponenti fin dal primo giro, non spezzato dopo.

**Evidenza.** src/entities/types.ts:107-119 (interfaccia Stop completa, nessun riferimento documentale né destinatario); src/entities/types.ts:86 (`contact?: string` su Place, già esistente); src/entities/schemas.ts:188-204 (stopSchema, gli stessi campi e basta); docs/work-plan/06-pianificazione-percorso.md:26; docs/work-plan/10-export.md:33. Tutta l'evidenza dell'idea originale regge alla verifica di oggi.

### 23. Esito della tappa: fatta, fallita, parziale — e il motivo

**S** · coperta in parte · fusa da: «Esito della tappa e chilometri realmente percorsi» (la metà sull'odometro è stata tagliata, non fusa)

**Il problema.** Nessuna casella produce l'esito della SINGOLA tappa. Il consuntivo previsto dallo Step 08 è una sovrascrittura di importi sul viaggio: dice quanto è costato, non dice che una consegna è fallita. Una consegna fallita è un costo sostenuto senza ricavo e va ripianificata, e oggi non c'è dove scriverlo — src/entities/types.ts:107-119, Stop non ha alcun campo di esecuzione.

**La proposta.** Solo due campi su Stop, dentro lo stesso dialogo e la stessa migrazione del blocco 3: esito (fatta / fallita / parziale) e motivo del fallimento. VA TOLTA dalla proposta originale la seconda metà — contachilometri di partenza e di arrivo sul viaggio — per due motivi: è una lettura che nessuno annota a mano dopo due settimane, e se entra l'idea dei rifornimenti quella stessa serie datata arriva da uno scontrino invece che dalla memoria di qualcuno. Costruire due storie dell'odometro sarebbe lavoro doppio, che è il criterio con cui questo piano si ordina.

**Perché vale.** È l'unico dato nuovo che nessuna casella esistente produce, e da solo dà l'indicatore di consegne fallite. Costa due campi e un menu a tendina in una schermata che si sta scrivendo comunque; farlo dopo costa una seconda migrazione sulla stessa tabella.

**Rispetto al piano.** La domanda è già registrata come aperta: docs/work-plan/rischi-e-note.md:87 «Serve tracciare l'esecuzione reale del viaggio (tappa completata, orario effettivo)?». E il lato costi è già a piano: docs/work-plan/08-costi-carburante.md:32 «Possibilità di sovrascrivere manualmente qualsiasi voce con il valore reale a consuntivo» e :39 «Confronto tra costo preventivato e costo a consuntivo», entrambe nel blocco 5. Resta scoperto un pezzo solo, ed è quello che vale.

**Dove.** Blocco 3, insieme al riferimento documentale. La parte sull'odometro del viaggio si scarta, non si rimanda.

**Dipendenze.** Blocco 3, stesso dialogo dell'idea sul riferimento documentale — vanno decise insieme o il dialogo si riapre due volte. Nessuna dipendenza dal blocco 5.

**Rischi.** Il rilievo onesto dell'autore regge: senza una vista pensata per chi guida, a compilare è il pianificatore la sera. È il motivo per fermarsi all'esito, che si spunta in un secondo, e per non inseguire orari effettivi e minuti di sosta reali. Sommandosi al campo dell'idea precedente, il dialogo arriva a nove campi: vale lo stesso rischio H3.

**Evidenza.** src/entities/types.ts:107-119 (Stop, nessun campo di esecuzione); src/entities/types.ts:11 (TripStatus, l'unica traccia di esecuzione è sul viaggio); docs/work-plan/rischi-e-note.md:87; docs/work-plan/08-costi-carburante.md:32 e :39 — l'idea citava :29 e :35, numeri scalati dalla riformattazione Prettier della documentazione, contenuto invariato.

### 24. Pedaggio calcolato sui soli chilometri a pedaggio

**S** · nuova

**Il problema.** Il pedaggio è `distanceKm × tollPerKm` su tutti i chilometri (costs.ts:46), e l'ottimizzatore ripete l'errore per conto proprio (optimizer.ts:100-105). Un giro urbano da 40 km paga pedaggio come se fosse tutto autostrada; un Milano-Bari lo paga anche sulle statali iniziale e finale.

**La proposta.** Chiedere `extra_info: ['tollways']` alla chiamata di calcolo itinerario che l'applicazione già fa, leggere `extras.tollways.summary` e salvare `tollDistanceM` su `VehicleRoute`. Il costo diventa `tollDistanceM × tariffa`. **La chiave di cache va estesa nello stesso commit**: oggi è `hashKey('route', { profile, restrictions, avoid, rounded })` (routing.ts:94) e non contiene `extra_info`, mentre il TTL di `route` è 30 giorni (cache.ts:17). Senza toccarla, le voci già scritte continuerebbero a essere servite prive del campo nuovo, che risulterebbe indefinito in modo intermittente.

**Perché vale.** Porta la voce pedaggi su una base sensata **senza una sola chiamata in più**, quindi senza tensione con R02 (limiti del free tier ORS). Senza, l'ottimizzazione in euro del blocco 6 confronterebbe percorsi con un pedaggio proporzionale alla distanza, cioè chilometri travestiti da euro.

**Rispetto al piano.** Nessuna casella la copre: 08-costi-carburante.md:31 dà per fatta la «Stima pedaggi», e il rilievo dello stesso file non mette in discussione la base di calcolo. È idea distinta dalla precedente e non va fusa con essa: quella cambia la tariffa (€/km per classe), questa cambia i chilometri su cui la tariffa si applica. Si possono fare nella stessa passata, ma valgono e falliscono separatamente.

**Dove.** Blocco 5 per il calcolo; il solo campo su `VehicleRoute` conviene anticiparlo alla migrazione del blocco 3.

**Dipendenze.** Blocco 5 per il calcolo e per la chiave di cache. Il campo `tollDistanceM` su `VehicleRoute` (che oggi non ha né quello né `legs`, types.ts:89-99) costa quasi nulla se entra nella migrazione Dexie che il blocco 3 apre comunque per `timeWindow` e `priority`: due campi sulla stessa tabella in due migrazioni separate sono lavoro doppio. Il prompt del blocco 3 in RIPRENDI-QUI.md dice «non toccare il modello dei costi», e questo è coerente — si aggiunge il campo, non il calcolo.

**Rischi.** Il dato `tollways` viene dai tag OpenStreetMap e vale quanto quelli. Nel ripiego in linea d'aria (routing.ts:80, senza chiave API) non esiste: la stima deve dichiararsi tale, ed è già la convenzione dello Step 06:43. Per l'estero il modello a tariffa unica al km non regge comunque. H5 è rispettato: la chiamata passa già da `cache.ts`.

**Evidenza.** Verificata su main oggi: src/services/routing.ts:86 usa `'tollways'` solo come `avoid_features`; `grep -rn extra_info src/` → zero riscontri; routing.ts:94 (chiave di cache senza `extra_info`); src/services/cache.ts:17 (`route: 30 * 24 * 3600_000`); src/services/costs.ts:46; src/services/optimizer.ts:100-105; src/entities/types.ts:89-99 (`VehicleRoute` senza `tollDistanceM` né `legs`).

### 25. Le pause obbligatorie del Reg. CE 561/2006 dentro l'orario di arrivo previsto

**M** · coperta in parte · fusa da: «Pause obbligatorie del Reg. CE 561/2006 nella linea del tempo del viaggio» + «Pause e limiti di guida del regolamento 561/2006 negli orari del piano»

**Il problema.** `workedHours = durationS/3600 + serviceMinutes/60` (costs.ts:43) e nient'altro nel prodotto conosce l'interruzione di 45 minuti dopo 4 ore e mezza di guida né il limite giornaliero di 9 ore. Ogni orario di arrivo che il blocco 3 mostrerà sarà ottimistico di 45-90 minuti su un giro di media percorrenza.

**La proposta.** Una funzione pura `insertMandatoryBreaks(legs, serviceMinutes)` che, date le tratte già restituite dal client di routing, colloca le interruzioni dovute e produce gli orari di arrivo per tappa, con una segnalazione quando il giro supera la guida giornaliera consentita. Le soglie come dati dichiarati e datati in un modulo unico. **Del claim originale va tenuta solo la metà dell'orario: la metà sul costo autista è falsa** — per i lavoratori mobili dell'autotrasporto l'interruzione di guida non rientra nell'orario di lavoro, quindi aggiungerla alle ore retribuite gonfierebbe il costo invece di correggerlo.

**Perché vale.** Un orario di arrivo che ignora le pause non è approssimativo, è falso, e chi se ne accorge una volta smette di fidarsi di tutti gli orari. Se la casella 06:39 nasce senza, va riaperta insieme al vincolo di turno del blocco 6.

**Rispetto al piano.** La casella dell'orario esiste ed è aperta — 06-pianificazione-percorso.md:39 «[ ] Riepilogo per tratta: distanza, durata, orario di arrivo previsto» — e con lei 07-ottimizzazione-vrp.md:37 «[ ] Vincoli morbidi con penalità: finestre orarie, durata massima del turno» e 08-costi-carburante.md:22 «[ ] Parametri di ottimizzazione predefiniti: durata massima turno, orario di lavoro». **Resta nuovo un pezzo solo, e va detto prima che quelle caselle si facciano: l'orario di arrivo si costruisce sulla durata di guida pura restituita da ORS, quindi va inserita l'interruzione obbligatoria, e la «durata massima turno» va agganciata a una soglia di legge invece che a un numero scelto a occhio.** Non è nuovo, invece, «modulo di dominio puro senza React né Dexie»: lo impongono già S3 e docs/regole-codice.md:159 («Calcoli e regole di dominio … vivono in funzioni pure in moduli separati, coperte da unit test»).

**Dove.** Blocco 3, agganciata alla casella 06:39 quando la si fa — il prompt del blocco 3 scritto oggi copre il solo dettaglio tappa, quindi in pratica è la casella successiva dello stesso step. La conseguenza sul «turno massimo» va segnalata al blocco 6 prima che quel parametro venga scelto a occhio.

**Dipendenze.** Le `legs` esistono già in `RouteResult` (routing.ts:12, :134) ma `VehicleRoute` non ha il campo e le scarta: serve la migrazione Dexie, la stessa già a preventivo per il riepilogo per tratta (06-pianificazione-percorso.md:71-73). Il vincolo sul turno arriva al blocco 6.

**Rischi.** Il modello completo (settimana, bisettimana, riposi ridotti da recuperare, guida in equipaggio, deroga entro i 100 km) richiede lo storico del singolo conducente, e **l'entità autista non esiste**: c'è solo `Vehicle.driverName` come stringa, e rischi-e-note.md:85 tiene fra le domande aperte «Serve la gestione degli autisti come entità separata, con turni e ore di guida?». Fermarsi alla giornata singola è difendibile ma va dichiarato: è supporto alla pianificazione, non verifica di conformità.

**Evidenza.** Verificata su main oggi: src/services/costs.ts:42-44 (ore autista = guida + servizio, nessuna pausa — l'evidenza originale citava 41-43); src/services/routing.ts:12 e :134 (`legs` calcolate e restituite); src/entities/types.ts:89-99 (`VehicleRoute` senza `legs`); `grep -rniE '\b561\b|pausa|riposo' src/` → nessun riscontro attinente.

### 26. Calendario dei divieti di circolazione per i mezzi oltre 7,5 t

> **Riverificato il 20 agosto 2026, stesso esito.** Una ricerca web mirata non ha trovato alcun
> formato aperto per il calendario dei divieti — solo PDF, nessun CSV/JSON/iCal, nessuna
> intestazione CORS, e la voce non compare nemmeno nel catalogo open data dello stesso MIT. La
> conclusione resta quella scritta sotto: tabella statica trascritta a mano ogni dicembre, non un
> importatore.

**S** · nuova

**Il problema.** `Trip` ha solo una data (types.ts:96) e nessuna schermata sa che quella data può cadere in una giornata di divieto per i veicoli adibiti al trasporto di cose oltre 7,5 t fuori dai centri abitati. Il pianificatore accetta la data e produce un piano che la strada rifiuta.

**La proposta.** Una tabella statica per anno, trascritta dall'allegato del decreto annuale nella forma mese/giorno/ora inizio/ora fine, e una funzione pura `banWindowsFor(date)` accanto agli altri moduli puri di `src/services/`. Il controllo scatta quando almeno un mezzo del viaggio ha `grossWeightT > 7,5` (types.ts:50) e produce un avviso — mai un blocco — nell'intestazione del viaggio. Caso separato e già modellabile con i campi esistenti: il divieto per le classi ADR vale a prescindere dalla massa, e `Vehicle.hazmat` esiste (types.ts:52).

**Perché vale.** È l'errore più banale e più caro che l'applicazione lascia passare oggi, perché la data si sceglie prima di sapere che è vietata. Zero chiamate di rete, zero quota, nessuna migrazione Dexie: la tabella è un dato compilato.

**Rispetto al piano.** Verificato oggi su tutti i 22 file di docs/work-plan/ più docs/regole-codice.md e CLAUDE.md: nessuna casella e nessun ADR sui divieti di circolazione. `grep -rniE 'divieto|festiv' src/` non dà riscontri attinenti. Non è nemmeno uno dei dodici debiti tecnici di RIPRENDI-QUI.md:113-142.

**Dove.** Blocco 7 (anagrafiche e cruscotti), come voce indipendente: non ha dipendenze e non ne crea. Se il blocco 3 avesse margine costa quasi nulla lì, perché tocca comunque l'intestazione del viaggio; non conviene invece infilarla nel blocco 6 bis, che è impaginazione.

**Dipendenze.** Nessuna tecnica. Non tocca lo schema Dexie. Il colore dell'avviso comunica uno stato, quindi sta dentro S4 e D12 usando le sole utility `--warn`/`--danger`.

**Rischi.** **Il modello non consente il controllo orario**: `Trip` non ha un orario di partenza, solo una data ISO, quindi l'applicazione può dire «quel giorno c'è un divieto dalle X alle Y», non «il tuo viaggio ci cade dentro». Va scritto così e non va promesso di più. Il decreto è annuale e la trascrizione dal PDF è manuale, senza formato aperto: è un costo di manutenzione ricorrente ogni dicembre, e va accettato consapevolmente. Le deroghe sono molte e condizionate a documenti a bordo: si avvisa, non si blocca. Sulle ZTL comunali non esiste un dataset nazionale di geometrie: quel pezzo va tenuto fuori.

**Evidenza.** Verificata su main oggi: src/entities/types.ts:50 (`grossWeightT`), :52 (`hazmat`), :96 (`Trip.date: IsoDate`). Piano verificato con grep: nessuna casella sui divieti.

### 27. La tappa si seleziona solo con il mouse, e il focus si perde a ogni scelta sulla mappa

**M** · nuova

**Il problema.** `StopItem` è un `<div onClick>` senza `role`, senza `tabIndex` e senza gestore da tastiera: la selezione elenco↔mappa esiste solo per il mouse. Sulla mappa i segnaposti sono `<button>` e quindi raggiungibili, ma l'effetto che li disegna ha `selectedId` fra le dipendenze e **comincia rimuovendo tutti i marcatori per ricrearli**: premendo Invio su un segnaposto il nodo che aveva il focus viene distrutto, il focus torna al corpo del documento e si riparte a tabulare dall'inizio della pagina. Non esiste nemmeno uno `scrollIntoView` in tutto `src/`: con un viaggio lungo, scegliere un segnaposto evidenzia una riga fuori dallo schermo e sembra non produrre alcun effetto.

**La proposta.** Tre correzioni indipendenti. **(a)** In `MapView`, aggiornare lo stile dei marcatori esistenti quando cambia solo `selectedId`, invece di smontarli e rimontarli: è una manciata di righe e il focus resta dov'è. **(b)** La riga della tappa diventa un controllo vero, con ruolo, stato selezionato annunciato e attivazione da tastiera, con **un solo punto d'ingresso** all'elenco e le frecce per muoversi dentro. **(c)** La tappa selezionata viene portata in vista in entrambe le direzioni.

**Perché vale.** La selezione incrociata è il gesto che si ripete più spesso nel pianificatore: è così che si controlla un giro prima di confermarlo. Il focus perso è peggio di un'assenza, perché punisce chi prova a usare la mappa da tastiera. E rimette in piedi un criterio che lo Step 14 dichiara soddisfatto («la navigazione da tastiera funziona su... aggiungere una tappa»).

**Rispetto al piano.** Non è coperta, e in più **contraddice una casella spuntata**: docs/work-plan/06-pianificazione-percorso.md:29 dà per fatta la «Selezione incrociata», che invece funziona soltanto con il mouse. Il blocco 2 ha toccato `StopItem` — i pulsanti di riordino e cancellazione hanno oggi `touch:opacity-100` (StopItem.tsx:59 e :94) — ma la riga è rimasta un `<div onClick>`. Lo Step 16B (blocco 6 bis) riguarda l'impaginazione del pianificatore su schermo stretto, non la tastiera.

**Dove.** **Blocco 3, la prossima cosa.** È il blocco che apre `StopItem` per il dialogo di dettaglio; (a) si può staccare e fare oggi in mezz'ora. Va detto chiaramente: **non aspettare il blocco 6 bis**, che riguarda l'impaginazione e non la tastiera, e che arriva due blocchi dopo.

**Dipendenze.** (a) non dipende da nulla. (b) e (c) toccano `StopItem`, che il blocco 3 riscrive comunque per agganciarci il dialogo di dettaglio: farle lì è gratis, farle prima o dopo è lavoro doppio.

**Rischi.** Rendere ogni riga focalizzabile aggiunge una fermata di tabulatore per tappa: con molte tappe si peggiora la navigazione invece di migliorarla, da qui il vincolo del punto d'ingresso unico. **Correzione all'idea originale:** i segnaposti un nome accessibile ce l'hanno già (`element.title = item.label`, MapView.tsx:198), quindi quel pezzo va tolto dalla proposta — `title` come unico nome è fragile e conviene affiancargli un `aria-label`, ma non è il difetto.

**Evidenza.** src/features/trips/StopItem.tsx:30 (`onClick={onSelect}` su un `div`, nessun `role`, nessun `tabIndex`, nessun `onKeyDown`); src/components/MapView.tsx:191 (`for (const marker of markerRefs.current) marker.remove()`) e :220 (`selectedId` fra le dipendenze dell'effetto); zero occorrenze di `scrollIntoView` in `src/`; docs/work-plan/06-pianificazione-percorso.md:29 (casella spuntata), 14-libreria-componenti.md:168.

### 28. Il salvataggio automatico scrive a ogni tasto e non ha rete di sicurezza

**S** · coperta in parte

**Il problema.** Il nome del viaggio va su IndexedDB **a ogni tasto premuto**, senza antirimbalzo e senza `catch`; lo stesso schema vale per data e stato del viaggio e, in forma attenuata, per i campi numerici delle impostazioni — `NumberInput` tiene separato il testo digitato dal valore salvato ma chiama `onCommit` a ogni carattere che produca un numero leggibile, quindi le transazioni per tasto restano. Se una scrittura fallisce (quota esaurita, database bloccato da un'altra scheda, navigazione privata) il campo continua a mostrare il testo digitato e nulla avvisa che non è stato salvato: in un'applicazione local-first lo si scopre riaprendo il viaggio il giorno dopo.

**La proposta.** Ridotta all'osso. **(a)** Antirimbalzo sulla scrittura del nome del viaggio, che è l'unico campo di testo libero legato direttamente al dato persistito. **(b)** Scrivere finalmente il modulo `showError` che docs/regole-codice.md impone dal primo giorno, e agganciarvi le scritture che oggi sono `void repo.update(...)` nude — e registrarlo come tredicesimo debito, perché oggi non risulta da nessuna parte. **Niente indicatore di salvataggio per campo:** su ogni campo diventa rumore.

**Perché vale.** Un fallimento di scrittura oggi è indistinguibile da un successo. L'antirimbalzo è una riga e toglie una transazione IndexedDB per carattere digitato. E il modulo dei messaggi ha già sei o sette chiamanti che lo aspettano.

**Rispetto al piano.** La metà sul `catch` **è già una regola vincolante e non un'idea**: docs/regole-codice.md:184 vieta i `catch` vuoti e impone un modulo unico con `showError`. Il fatto nuovo è che quel modulo **non esiste, non ha una casella in nessuno step, e non è fra i dodici debiti tecnici censiti in RIPRENDI-QUI.md** — sfugge sia al piano sia al registro dei debiti. Resta interamente nuovo l'antirimbalzo: nessuna casella lo copre (06-pianificazione-percorso.md:41 parla dell'antirimbalzo sul _ricalcolo dell'itinerario_, non sulla scrittura dei campi), e zero occorrenze di `debounce` in `src/`.

**Dove.** **Blocco 3, in apertura.** Va prima dei campi in linea del dialogo di dettaglio tappa, non dopo: è la convenzione che quel dialogo eredita. Il modulo `showError` serve anche all'idea del canale di annunci e alla casella degli errori di geocoding: sono tre chiamanti dello stesso modulo, e va scritto una volta sola.

**Dipendenze.** Nessuna. Conviene **prima** del blocco 3, che aggiunge altri campi in linea nel dialogo di dettaglio tappa: senza convenzione ne aggiunge altri senza rete.

**Rischi.** Non ripetere l'errore che il Lotto 0 dello Step 14 ha già corretto una volta: un antirimbalzo che riallinea il campo dal dato persistito mentre l'utente scrive fa saltare il cursore. Il testo digitato deve restare la fonte di verità finché il campo ha il fuoco, come già fa `NumberInput`.

**Evidenza.** src/features/trips/TripPlannerHeader.tsx:33 (`void tripRepo.update(trip.id, { name: event.target.value })` per tasto, nessun `catch`), :55 e :64 (stesso schema su data e stato); src/components/ui/NumberInput.tsx:56-60 (`onCommit` a ogni carattere leggibile); src/features/settings/OperatingCostsCard.tsx, FuelPricesCard.tsx, RoutingServiceCard.tsx (tutte `void settingsRepo.update`, nessuna con `catch`); src/features/trips/StopList.tsx (riordino ed eliminazione senza gestione errori); zero occorrenze di `debounce` in `src/`; docs/regole-codice.md:184.

### 29. Lo stesso mezzo si impegna due volte nello stesso giorno e l'applicazione tace

**S** · nuova

**Il problema.** `Trip` ha una data e `vehicleIds`, e l'interfaccia lo riempie sempre con zero o un mezzo senza mai verificare che quel mezzo sia libero quel giorno — né in creazione né in modifica. Si creano due viaggi con lo stesso camion nella stessa data e nulla lo segnala. **E il blocco 3 sta per peggiorarlo:** `tripRepo.duplicate` copia `...rest`, quindi copia data **e** `vehicleIds`, e azzera solo `assignedVehicleId` sulle tappe. Nel momento in cui nasce il pulsante che la rende raggiungibile — che è una casella esplicita del blocco 3 — il doppio impegno diventa un clic solo, ed è quello il gesto più usato («le consegne ricorrenti sono la norma», dice lo Step 06).

**La proposta.** Solo la prima metà, che vale quasi tutto e costa quasi nulla: rilevazione del doppio impegno — un mezzo già presente in un altro viaggio nella stessa data — con avviso in creazione, in modifica e in duplicazione, e segnalazione nell'elenco viaggi. È una query su dati che esistono già, non tocca il modello e non aggiunge schermate. La griglia mezzi × giorni **resta fuori**: è una schermata nuova e larga, va progettata sulle soglie di D18 con `min-w-0` e scorrimento dentro il proprio contenitore, e non è il pezzo che serve adesso.

**Perché vale.** È l'errore più comune di chi smista, e oggi il prodotto non solo non lo previene: non lo mostra nemmeno a posteriori. Il conflitto è uno stato, quindi può usare `--danger` senza violare S4 — a differenza dell'occupazione, che stato non è e andrebbe resa per peso e forma.

**Rispetto al piano.** Nessuna casella copre né la rilevazione del conflitto né una vista per giorni. 06-pianificazione-percorso.md:19 ha «Elenco viaggi con filtri per stato, data e mezzo», che è un filtro e non un controllo di sovrapposizione; 03-company-flotta.md:31 ha «filtro per disponibilità», che i rilievi del 18 agosto descrivono come un campo mancante sul mezzo, cioè uno stato statico, non un'occupazione per data; lo Step 07 sceglie i mezzi da includere nell'ottimizzazione, senza sapere se sono liberi. Ricerca su tutti i documenti: nessuna occorrenza di calendario, vista settimanale o conflitto di assegnazione.

**Dove.** **Blocco 3.** Non perché ci somigli, ma perché è il blocco che rende raggiungibile `tripRepo.duplicate`: introdurre il gesto che crea il conflitto e la rilevazione del conflitto in due momenti diversi significa consegnare al committente una regressione e ripararla dopo.

**Dipendenze.** Nessuna. Va agganciata al pulsante di duplicazione del blocco 3, che è ciò che rende il difetto raggiungibile in un clic.

**Rischi.** Il conflitto non deve essere bloccante: due viaggi sullo stesso mezzo nello stesso giorno possono essere legittimi (mattina e pomeriggio). È un avviso, non un divieto, e va scritto così fin dall'inizio — altrimenti diventa un ostacolo da aggirare. La griglia, se un giorno si farà, va decisa insieme alla domanda sul trascinamento che lo Step 06 tiene già aperta: sono la stessa domanda posta due volte.

**Evidenza.** src/features/trips/TripFormDialog.tsx:60 (`vehicleIds: vehicleId ? [vehicleId] : []`, nessun controllo) e src/features/trips/useTripPlanner.ts:110 (stessa scrittura in modifica); src/db/repositories.ts:109-124 (`tripRepo.duplicate` copia `...rest`, quindi data e `vehicleIds`, azzerando solo `assignedVehicleId` sulle tappe); src/features/trips/TripsPage.tsx:19 (unico filtro: lo stato); docs/work-plan/06-pianificazione-percorso.md:19 e :22.

## Dentro il blocco 4

_Lavoro che si aggancia a manutenzioni, scadenze e incombenze._

### 30. Cancellare un mezzo azzera in silenzio i chilometri e gli euro già registrati

**M** · nuova · fusa da: «Un mezzo cancellato riscrive la storia dei report» + «Eliminare un mezzo azzera in silenzio i costi già registrati»

**Il problema.** `vehicleRepo.remove` è una `delete` secca senza alcun controllo sui dipendenti (repositories.ts:72). In `summarizeTrip` il ramo `if (!vehicle) return emptyCost()` (analytics.ts:26) non azzera solo gli euro: `distanceM` e `durationS` del riepilogo vengono letti da `cost.distanceM` e `cost.durationS` (analytics.ts:45-46) e `emptyCost()` è zero su ogni campo (costs.ts:64-73). Il viaggio resta nell'elenco mostrando 0 km e 0,00 € e sparisce da tutti i totali; `vehicleUsage` salta la riga del tutto (`if (!row) continue`, analytics.ts:132). La conferma dice «I viaggi già registrati resteranno, ma senza mezzo associato» (VehicleDetailPage.tsx:47), che descrive un effetto innocuo e non quello reale. Vendere o rottamare un camion è un'operazione normale, e riscrive mesi di consuntivo all'indietro senza un messaggio.

**La proposta.** Due pezzi, e vanno tenuti separati perché costano in modo diverso. **Senza schema, subito:** il repository conta viaggi e percorsi che citano il mezzo (`routes` ha già l'indice `vehicleId`, il conteggio costa nulla), la conferma dice il numero vero, e quando i dipendenti sono più di zero l'azione consigliata diventa «metti fuori servizio» — `inactive` esiste già in `VehicleStatus` (types.ts:9), è etichettato «Fermo» (entities/vehicleTypes.ts:220) e la griglia flotta ha già il filtro per stato (FleetPage.tsx:22), quindi non serve né un valore nuovo né una migrazione. In ogni caso il testo della conferma va corretto, perché oggi dichiara il falso. **Con schema, dopo:** il costo calcolato si congela su `VehicleRoute` al momento del calcolo, così lo storico non dipende più dall'esistenza dell'anagrafica che l'ha prodotto.

**Perché vale.** È il modo peggiore di sbagliare per un'applicazione il cui scopo è dire quanto è costato: i numeri cambiano da soli, all'indietro, e chi se ne accorge settimane dopo smette di fidarsi anche di quelli giusti. Il congelamento è poi la stessa medicina che serve al prezzo storicizzato del blocco 5: senza, ogni ritocco alle impostazioni riscrive il passato.

**Rispetto al piano.** L'unica casella vicina è «[x] Eliminazione con conferma esplicita e riepilogo di cosa verrà eliminato a cascata», ma sta in docs/work-plan/03-company-flotta.md:20 sotto la sezione **Company**, non sotto Mezzi, e riguarda la cascata dell'azienda. Nessun file del piano nomina la cancellazione del mezzo né il suo effetto sui report. Verificato su main oggi: il codice è identico all'evidenza dell'idea.

**Dove.** La parte senza schema nel **blocco 4**: tocca già `Vehicle`, il form e la scheda del mezzo per far sparire `revisionDue`/`insuranceDue` (D23), quindi è lo stesso passaggio dal `critic` sugli stessi file. Il congelamento del costo nel **blocco 5**, deciso insieme al prezzo storicizzato — ma la decisione va presa prima che il blocco 5 scriva la migrazione, non dopo.

**Dipendenze.** La parte senza schema non ha dipendenze. Il congelamento tocca `VehicleRoute` e il calcolo costi: `CLAUDE.md` impone il `critic` a prescindere dalla dimensione. Non va fatto in una migrazione propria — va deciso insieme al prezzo storicizzato del blocco 5, perché è la stessa domanda («quale dei due numeri si mostra, il congelato o il ricalcolato»), e i quattro chiamanti di `computeCost` censiti in 08-costi-carburante.md vanno aggiornati insieme.

**Rischi.** La stessa esposizione ce l'hanno `placeRepo.remove` e `depotRepo.remove` (repositories.ts:87 e :58): da guardare nello stesso passaggio, non in un secondo giro sugli stessi file. Costo congelato e costo ricalcolato divergono quando cambiano le impostazioni: va scritto quale si mostra e dove, prima di scrivere la migrazione.

**Evidenza.** src/db/repositories.ts:72 (`remove: (id: ID) => db.vehicles.delete(id)`); src/features/vehicles/VehicleDetailPage.tsx:45-51 (testo della conferma alla riga 47); src/features/reports/analytics.ts:26, :45-46, :132; src/services/costs.ts:64-73 (`emptyCost` zero su tutto, distanza e durata comprese); src/entities/types.ts:9 e src/entities/vehicleTypes.ts:220; src/entities/types.ts, `VehicleRoute` non ha alcun campo di costo

### 31. Il backup dichiara riuscito ciò che non ha verificato, e il ripristino demo cancella la chiave ORS

**S** · nuova · fusa da: «Backup: consegna verificata, e un ripristino che non porta via le impostazioni» (il pezzo sulla data dell'ultimo backup è confluito nell'idea sulla conservazione dell'archivio)

**Il problema.** Tre difetti nello stesso percorso, di peso molto diverso. (1) `exportData` scrive «Backup scaricato.» in modo incondizionato subito dopo `downloadBackup`, che è `void` e non verifica nulla: nessuno rilegge mai il file, quindi il primo momento in cui si scopre che era troncato è quello in cui serve. (2) `resetDatabase` include `db.settings.clear()` e `seedDemoData` riscrive `DEFAULT_SETTINGS`: «Ripristina dati dimostrativi» cancella quindi la chiave ORS e l'azienda attiva, mentre la conferma parla solo di «Aziende, mezzi, rubrica e viaggi». È un danno certo e riproducibile. (3) `settings` è fra le `BACKUP_TABLES`, quindi il file di backup contiene la chiave API in chiaro — e lo Step 12 mette fra i suoi obiettivi proprio lo spostamento della chiave lato server per non esporla.

**La proposta.** Testo della conferma allineato a ciò che il ripristino cancella davvero, chiave ORS inclusa — è il pezzo che costa meno e vale di più. Rilettura del file appena scritto e confronto dei conteggi prima di dichiarare riuscito il backup: lo schema Zod per farlo esiste già ed è già usato sull'import (DataManagementCard.tsx:35). Esclusione della chiave API dall'esportazione, o domanda esplicita, con l'avviso che un ripristino su una macchina nuova richiederà di reinserirla.

**Perché vale.** Un backup che si crede fatto è peggio di un backup che si sa mancante: toglie l'allarme senza togliere il rischio. E il punto (2) fa perdere la chiave a chiunque ripristini i dati dimostrativi per fare una prova, che è esattamente ciò che si fa mentre si sviluppa.

**Rispetto al piano.** Nessuna casella del piano riguarda la verifica di un backup né il perimetro reale di `resetDatabase`. Lo Step 02 ha «[x] Export completo del database in JSON, con versione dello schema» e «[x] Funzione di ripristino ai dati dimostrativi», entrambe spuntate a ragione: fanno quello che dicono. Il difetto sta in ciò che l'interfaccia AFFERMA su di esse. Verificato riga per riga su main oggi.

**Dove.** Blocco 4, insieme all'ingresso delle due tabelle di manutenzione in `backupSchema.ts` e alla catena di innalzamento: stesso file, stesso passaggio dal `critic`. Il solo testo della conferma può andare prima, costa dieci minuti.

**Dipendenze.** Nessuna. Conviene però farlo nella stessa sessione in cui `backupSchema.ts` viene toccato per le due tabelle nuove del blocco 4, così il file si apre una volta sola.

**Rischi.** Sulla revoca dell'URL dell'oggetto (backup.ts:31-32, `link.click()` e `URL.revokeObjectURL` consecutivi): è un pattern noto come fragile, non un guasto riproducibile — nella maggior parte dei browser il download parte in modo sincrono dentro `click()`. Va trattato come irrobustimento e non venduto come difetto, o l'idea perde credito sugli altri due che sono certi.

**Evidenza.** src/features/settings/DataManagementCard.tsx:21-25 (messaggio di riuscita incondizionato) e :69-77 (testo della conferma); src/db/backup.ts:25 (`downloadBackup` è `void`) e :31-32; src/db/seed.ts:186-213 (`resetDatabase` include `db.settings.clear()` alla riga 210) e :181 (`seedDemoData` riscrive `DEFAULT_SETTINGS`); src/db/backupSchema.ts:32-48 (`settings` in `BACKUP_TABLES`); docs/work-plan/12-cloud-login.md, casella «Chiave API del servizio di routing spostata lato server, così da non esporla ai client»

### 32. Chiedere al browser di conservare l'archivio, e dire da quanti giorni non si fa un backup

**S** · coperta in parte · fusa da: «Chiedere al browser di conservare i dati, e dire qual è lo stato reale dell'archivio» + «Chiedere lo storage persistente e mostrare quanto manca all'ultimo backup» + il primo pezzo di «Il seed silenzioso copre la perdita dei dati» + il pezzo «data dell'ultimo backup» di «Backup: consegna verificata»

**Il problema.** Senza una richiesta esplicita IndexedDB resta in modalità best-effort: Chrome e Firefox sfrattano l'origine sotto pressione di spazio, Safari cancella lo storage script-writable dei siti non visitati da sette giorni. `navigator.storage` non compare in `src/` (grep: zero occorrenze). R03 elenca solo le perdite provocate dall'utente — svuotare i dati del sito, cambiare browser, riformattare — non quelle che il browser decide da solo. In più la scheda «Dati e backup» avverte correttamente che i dati vivono nel browser (DataManagementCard.tsx:92-95) e poi non dà un solo numero: né quanto occupano, né se sono conservati, né da quando non si esporta.

**La proposta.** (1) `navigator.storage.persist()` chiesto da un'azione consapevole dell'utente — un pulsante nelle impostazioni, non al primo caricamento a freddo — con il diniego gestito come esito normale. (2) Nella scheda «Dati e backup»: stato della conservazione, usato e disponibile da `estimate()`, e «ultimo backup: N giorni fa» da un campo scritto in `Settings` al momento dell'export. Oltre soglia il dato è uno stato e può usare `--warn` senza violare D12/S4, perché sta dicendo in che stato si trova il backup.

**Perché vale.** È l'unica misura che riduce la PROBABILITÀ di R03 invece di limitarsi a mitigarne le conseguenze. E «ultimo backup 47 giorni fa» è la sola cosa che trasforma il promemoria già dichiarato in R03 da intenzione in azione.

**Rispetto al piano.** R03 (docs/work-plan/rischi-e-note.md) dichiara già come mitigazione «export/import JSON obbligatorio già allo Step 02, con promemoria periodico di backup»: il promemoria è quindi a piano, per quanto senza casella e senza data. Non è coperta — e non compare in nessun file — la richiesta di conservazione al browser. Resta nuovo: `navigator.storage.persist()`, `estimate()` mostrato come stato, e il campo che rende possibile il promemoria.

**Dove.** Blocco 4: tocca `Settings`, gli schemi Zod e una scheda delle impostazioni, cioè gli stessi file e lo stesso passaggio dal `critic` del resto del blocco. Non ha dipendenze, quindi può anche stare prima; non ha invece senso lasciarla ai blocchi 10 e 11 come fa oggi R03, perché il rischio è scoperto adesso.

**Dipendenze.** Nessuna. **Correzione all'idea originale:** il campo `lastBackupAt` NON tocca lo schema Dexie — `settings` è dichiarata `'id'` in db.ts:53, un campo non indicizzato non richiede una `version()` nuova. Tocca `settingsSchema` in `src/entities/schemas.ts` e quindi la validazione del backup: da lì il passaggio dal `critic`, non dalla migrazione.

**Rischi.** `persist()` si comporta in modo diverso ovunque: Chrome concede o nega in silenzio per euristiche di coinvolgimento, Firefox mostra un permesso, Safari mantiene la rimozione per inattività. Il testo non deve promettere più di quanto il browser garantisca, o si sostituisce una falsa sicurezza a un'altra. `estimate()` è arrotondato e per origine: va presentato come ordine di grandezza.

**Evidenza.** `grep -rn "navigator.storage" src/` → 0 occorrenze; src/features/settings/DataManagementCard.tsx:21-25 (l'esportazione non registra alcuna data, solo uno stato React effimero) e :92-95 (l'avviso c'è, i numeri no); src/entities/types.ts, `Settings` non ha alcun campo di backup; src/db/db.ts:53 (`settings: 'id'`); docs/work-plan/rischi-e-note.md, R03

### 33. Un database sfrattato non deve essere indistinguibile da un primo avvio

**S** · nuova

**Il problema.** `ensureSeeded` semina i dati dimostrativi appena `companies.count()` vale zero (seed.ts:217-219), ed è chiamato prima del render (main.tsx:11). Un database sfrattato dal browser e un primo avvio sono quindi indistinguibili: chi riapre dopo due settimane trova due aziende inventate al posto delle proprie e nessun avviso. È il modo peggiore di rispondere a una perdita — toglie l'allarme senza togliere il danno — e fa sembrare l'applicazione rotta invece che vuota.

**La proposta.** Il primo avvio diventa una scelta esplicita: parti vuoto, carica i dati dimostrativi, importa un backup. Un database svuotato ripropone la stessa domanda, e chi ha già lavorato capisce subito che i suoi dati non ci sono.

**Perché vale.** È R03 nella sua forma non presidiata: la perdita che avviene senza che l'utente faccia nulla. La scelta esplicita è l'unica sentinella a prova di sfratto — una riga di conteggio tenuta in `localStorage` non funzionerebbe, perché `localStorage` sta nella stessa origine e viene sfrattato insieme a IndexedDB (in Safari lo cancella la stessa politica dei sette giorni).

**Rispetto al piano.** Nessun file del piano tocca il comportamento di primo avvio. La casella «[x] Dati dimostrativi realistici» dello Step 02 riguarda il contenuto del seed, non quando parte. Tenuta separata dall'idea sulla conservazione dell'archivio perché propone una cosa diversa: quella riduce la probabilità della perdita, questa toglie la copertura che la nasconde quando avviene.

**Dove.** Blocco 4, accanto alla conservazione dell'archivio. Non prima: finché il progetto è in sviluppo il seed automatico è comodo, ma va chiuso prima che qualcuno lo usi su dati veri per più di qualche settimana.

**Dipendenze.** Nessuna. Stessa sessione della conservazione dell'archivio: stesso tema, e la schermata di scelta è il posto naturale in cui chiedere `persist()`.

**Rischi.** Aggiunge un passo prima della demo, che è ciò che si mostra a chi guarda il progetto per la prima volta. Va tenuto a un solo schermo e con «carica i dati dimostrativi» in evidenza, o si paga in attrito quello che si guadagna in onestà.

**Evidenza.** src/db/seed.ts:217-219 (`ensureSeeded`: `const count = await db.companies.count(); if (count === 0) await seedDemoData()`); src/main.tsx:11 (chiamato prima del render); docs/work-plan/rischi-e-note.md, R03 (elenca solo le perdite provocate dall'utente)

### 34. Un'istantanea automatica prima delle tre operazioni che cancellano tutto

**S** · nuova

**Il problema.** Tre azioni distruggono dati non recuperabili: importare un backup (svuota le otto tabelle e le riempie), ripristinare i dati dimostrativi, eliminare un'azienda (cascata su sette tabelle in una transazione). L'unica barriera è una finestra di conferma e l'unica rete è un backup manuale che l'utente deve essersi ricordato di fare. Non c'è server da cui recuperare: qui un clic sbagliato è definitivo.

**La proposta.** Prima di eseguire una di quelle tre operazioni l'applicazione chiama da sé `exportAll()` e ne conserva il risultato, etichettato con data e operazione che l'ha provocata; la conferma diventa «I dati attuali vengono conservati in un'istantanea prima di procedere». **Correzione alla forma originale:** conservarle in una tabella Dexie richiede una `version()` nuova, un incremento di `SCHEMA_VERSION` che `importAll` confronta (backup.ts:44), e l'accortezza di NON aggiungerle a `BACKUP_TABLES` o ogni export conterrebbe copie di sé stesso — e per giunta occuperebbero spazio nello stesso archivio che stanno proteggendo. La variante che costa meno e protegge di più: scaricare il file. Il gesto è dentro un gestore di clic, quindi il download parte; nessuna tabella, nessuna migrazione, nessun byte in più in IndexedDB.

**Perché vale.** È la differenza fra un errore e una perdita, e il costo è basso perché `exportAll`/`importAll` esistono e sono coperti da 13 test in `backupSchema.test.ts`: si tratta di chiamarli prima invece che dopo.

**Rispetto al piano.** R03 mitiga la perdita con «export/import JSON… con promemoria periodico di backup», cioè con la memoria dell'utente; nessuna casella del piano prevede una copia automatica prima di un'operazione distruttiva. Le tre operazioni esistono e sono a un clic dalla conferma, verificate su main oggi.

**Dove.** Blocco 4, insieme al resto del lavoro su backup e schemi. Non prima: viene dopo la correzione del testo delle conferme e dopo la catena di innalzamento, che sono entrambe più urgenti e più economiche.

**Dipendenze.** Nella variante «file» nessuna. Nella variante «tabella» va agganciata alla `version(2)` del blocco 4, non fatta per conto suo. In entrambe presuppone che il testo della conferma del ripristino demo sia già stato corretto, o si prometterebbe una copia di dati che l'utente non sa nemmeno di star perdendo.

**Rischi.** Un ripristino da istantanea va validato con `backupFileSchema` esattamente come un file esterno, per non reintrodurre dalla porta di servizio la scrittura non validata che l'import ha chiuso. E l'istantanea non sostituisce il backup su file: resta inutile se sparisce il profilo del browser.

**Evidenza.** src/features/settings/DataManagementCard.tsx:48-56 (import sostitutivo) e :69-88 (ripristino demo); src/db/repositories.ts:31-46 (cascata dell'eliminazione azienda su sette tabelle) con il pulsante in src/features/companies/CompanyCard.tsx; src/db/backup.ts:12-23 e :40-64 (`exportAll`/`importAll` pronti); src/db/backupSchema.test.ts (13 test); docs/work-plan/rischi-e-note.md, R03

### 35. Il parametro dichiara se è confermato o se è ancora il predefinito della tipologia

**S** · coperta in parte

**Il problema.** `computeCost` combina cinque voci con parametri che arrivano da tre sorgenti — campi del mezzo, impostazioni globali, valori predefiniti del catalogo tipologie — e nell'interfaccia le tre sorgenti sono indistinguibili. Un bilico creato dal form eredita `consumptionKmPerL: 3.2` dal catalogo e produce da subito costi dall'aria autorevole che nessuno dell'azienda ha mai confermato. `CostBreakdown` conserva gli importi e non gli ingressi, quindi se il totale è sbagliato non esiste modo di risalire a quale ingresso lo sbaglia.

**La proposta.** **Solo la provenienza, e nella forma che non tocca il modello.** Non serve un campo «confermato» su `Vehicle` — sarebbe un campo in più da tenere allineato, e D16 ha appena finito di togliere un campo scritto e mai letto. Basta confrontare il valore corrente con `VEHICLE_TYPES[typeId].defaults`: se coincide, è ancora il predefinito della tipologia, e la scheda del mezzo e il rendiconto lo dicono. È un confronto calcolato, zero migrazione, zero dato duplicato. Un vincolo tecnico che va detto insieme, perché decide come si scrive la casella già a piano: il pannello che mostra la derivazione **deve consumare ciò che `computeCost` restituisce**, quindi la funzione va estesa a restituire anche gli ingressi. Se ricalcola per conto suo diventa la terza formula dei costi del progetto, e le prime due — `costs.ts` e `optimizer.ts` — sono già il debito 6.

**Perché vale.**

**Rispetto al piano.** La metà «il rendiconto si apre» è già la Definizione di completato dello Step 08: «Un viaggio di 300 km con un camion da 3,5 km/l e gasolio a 1,75 €/l riporta un costo carburante di circa 150 €, **e il rendiconto mostra chiaramente da dove viene ogni voce**». Nello stesso step ci sono già «Riepilogo costi del viaggio, con ripartizione per voce» [x], «Confronto tra costo preventivato e costo a consuntivo» [ ] e «Possibilità di sovrascrivere manualmente qualsiasi voce» [ ]. Resta nuovo, e non compare in nessuna casella di nessuno step: **la provenienza del parametro**.

**Dove.** **Blocco 5 — modello dei costi (Step 08), non blocco 4 come diceva l'idea originale**: il blocco 4 è le manutenzioni, il modello dei costi è il 5. Ed è lì che va, perché al blocco 5 si aprono comunque `costs.ts`, `optimizer.ts` e il rendiconto per il prezzo storicizzato e per la fusione delle due formule: estendere `computeCost` a restituire gli ingressi mentre quei file sono già aperti costa poco, farlo dopo li riapre tutti.

**Dipendenze.** Blocco 5. Va fatto **prima o insieme** alla fusione delle due formule dei costi (debito 6), altrimenti le derivazioni mostrate sarebbero due e diverse. Complementare, non alternativa, alla storicizzazione del prezzo: quella conserva gli ingressi passati, questa dichiara se un ingresso è stato scelto da qualcuno.

**Rischi.** Il segno di «predefinito» va dato per peso o forma, mai per tinta: S4 e D12 riservano il colore allo stato, e «non confermato» non è uno stato del mezzo. Il confronto con il predefinito ha un falso positivo onesto — chi conferma un valore uguale al predefinito risulta non averlo confermato — e va accettato dichiarandolo, non risolto con un campo in più.

**Evidenza.** src/services/costs.ts:26-63 (cinque voci; `vehicle.consumptionKmPerL`, `settings.fuelPrices`, `vehicle.costPerKmExtra`, `vehicle.driverCostPerHour || settings.defaultDriverCostPerHour`, `settings.tollPerKm`: tre sorgenti, nessun ingresso restituito); src/entities/types.ts:150-161 (`CostBreakdown` ha solo importi); src/entities/vehicleTypes.ts:47-50 (`defaults` per tipologia) e :148-150 (`consumptionKmPerL: 3.2` per il bilico), che il form del mezzo copia nel record; docs/work-plan/08-costi-carburante.md, Definizione di completato e Rilievi del 18 agosto («Zero test sul calcolo dei costi»; «`src/services/optimizer.ts` ha una propria `costPerKm`»).

### 36. Entità dei rifornimenti, con la serie datata dell'odometro

**L** · nuova · fusa da: «Rifornimenti, con import dell'estratto della carta carburante» · «Rifornimenti e odometro: l'entità che manca sotto quattro caselle già scritte» · «Entità Refuel, e da lì il prospetto del rimborso accise trimestrale» (solo la parte 1)

**Il problema.** `Vehicle.odometerKm` (src/entities/types.ts:69) è un numero digitato a mano nel form (src/features/vehicles/VehicleFormIdentity.tsx:57), inizializzato a zero (src/features/vehicles/useVehicleForm.ts:35), letto in sola lettura (src/features/vehicles/VehicleSpecList.tsx:22) e mai aggiornato da nessun viaggio: non c'è un altro scrittore in tutto src/. Il consumo è per sempre quello dichiarato in `consumptionKmPerL`, e src/services/costs.ts:34-37 valorizza il carburante moltiplicando quel consumo per il prezzo corrente. Il costo del carburante non incontra mai uno scontrino.

**La proposta.** Tabella nuova `FuelLog` — mezzo, data, litri o kWh, prezzo unitario, importo, odometro al rifornimento, pieno sì/no, distributore, riferimento — con la sua migrazione Dexie, i repository, l'hook di lettura e l'ingresso in src/db/backupSchema.ts. Da lì derivano il km/l reale per mezzo e per periodo, il prezzo davvero pagato e la serie datata delle letture dell'odometro. L'import CSV dell'estratto della carta carburante con mappatura delle colonne guidata NON va dato per scontato dentro questa idea: è una decisione a sé da portare al committente, perché richiede una dipendenza nuova (docs/regole-codice.md §«Cerca prima di creare» impone conferma esplicita dell'utente prima di una libreria) e perché senza di esso l'idea originale ammette da sé che la funzionalità muore in due settimane. Le due cose vanno preventivate insieme e decise insieme.

**Perché vale.** È una precondizione che il piano usa senza averla mai messa a piano. Sblocca «Confronto tra consumo dichiarato e consumo effettivo» (04-cruscotto-mezzo.md:38 e 09-report-grafici.md), «Segnalazione di mezzi con basso fattore di riempimento», e l'avviso di consumo anomalo dello Step 04. E c'è un argomento nuovo, nato con lo Step 17 e più forte di quelli originali: 17-manutenzioni-scadenze.md dice che la scadenza a chilometri «va prevista nel modello e mostrata come STIMA, non come una data certa», perché l'odometro «oggi nessuno lo aggiorna con regolarità». I rifornimenti sono esattamente ciò che trasforma quella stima in un fatto.

**Rispetto al piano.** Non esiste in nessuna forma, né nel codice né nel piano. Grep su src/ e docs/ per `refuel|rifornim|accis|fuellog`: un solo riscontro in tutto il repository, ed è docs/work-plan/09-report-grafici.md:58, che ne registra l'ASSENZA — «serve un'entità di rifornimento che non esiste» — come motivo per cui quattro caselle su cinque della sezione Suggerimenti «non sono implementabili, non solo non implementate». La tabella delle entità di docs/work-plan/02-modello-dati.md elenca dieci entità e non la comprende. Il piano conosce il buco e nessuna casella lo colma.

**Dove.** Il modello va deciso PRIMA che si apra il blocco 5, e conviene farlo entrare nella migrazione del blocco 4. Il motivo è lo stesso identico di D21 punto 2: il blocco 5 «è il momento in cui costs.ts decide che forma ha una spesa datata». Un rifornimento è una spesa datata con la stessa struttura di un movimento di manutenzione e di un prezzo storicizzato. Se arriva dopo, quella forma si riapre una terza volta.

**Dipendenze.** Modello e migrazione: conviene farli viaggiare sulla `version(2)` che il blocco 4 apre comunque (docs/work-plan/17-manutenzioni-scadenze.md, prima casella di 17A), invece di aprirne una seconda subito dopo. Schermata di inserimento e import: fra il blocco 4 e il blocco 5. Passaggio dal critic obbligatorio in ogni caso (tocca src/db/).

**Rischi.** Il consumo reale è attendibile solo fra due pieni completi: il rifornimento parziale va gestito esplicitamente, o produce numeri assurdi che minano la fiducia in tutto il cruscotto. Due argomenti dell'idea originale sono invece SCADUTI e non vanno più usati: (a) «la manutenzione a chilometri diventa esprimibile, oggi le sole scadenze sono revisionDue e insuranceDue a data» — falso da D23, che le fa sparire da Vehicle, e da 17A, che modella già la specie a chilometri; (b) i riferimenti al «blocco 4» come blocco del prezzo storicizzato — con D21 i blocchi sono scalati e il modello dei costi è il 5.

**Evidenza.** grep su src/ e docs/ per `refuel|rifornim|accis|fuellog` → un solo riscontro, docs/work-plan/09-report-grafici.md:58 (l'idea citava :53: numero scalato dalla riformattazione, testo identico e verificato). src/entities/types.ts:69; src/features/vehicles/VehicleFormIdentity.tsx:57; src/features/vehicles/useVehicleForm.ts:35; src/features/vehicles/VehicleSpecList.tsx:22 — tutti i numeri di riga verificati esatti su main oggi. src/services/costs.ts:34-37 (fuelPrice letto dalle impostazioni correnti, nessuna data). docs/work-plan/02-modello-dati.md, tabella delle entità: dieci righe, nessun rifornimento. docs/work-plan/17-manutenzioni-scadenze.md, tabella delle specie di scadenza: «l'odometro del mezzo, che esiste già».

### 37. Tariffa di pedaggio per classe del mezzo

**S** · nuova · fusa da: «Classe di pedaggio per mezzo» + «Pedaggio per classe di veicolo»

**Il problema.** `tollPerKm` è un solo numero globale (types.ts:146, predefinito 0,08 in repositories.ts:171) moltiplicato per i km di qualunque mezzo. Il difetto che pesa di più non è la rendicontazione ma la decisione: in `costPerKm` il termine del pedaggio è identico per ogni mezzo (optimizer.ts:103), e `assignStopsToVehicles` ordina i candidati con `costPerKm(a) - costPerKm(b)` (optimizer.ts:161), dove una costante additiva si annulla. Oggi il pedaggio non sposta la scelta del mezzo nemmeno di un centesimo.

**La proposta.** Sostituire la tariffa unica con una tabella di tariffe per classe, datata, dentro `Settings`; la classe si deriva dai campi che il mezzo ha già — `axles` (types.ts:51), `heightM` (:49), `grossWeightT` (:50) — e resta sempre sovrascrivibile a mano, perché la derivazione automatica non basta sempre. `avoidTolls` continua a funzionare com'è. La quota di km su cui applicarla è un'idea separata, la successiva: qui cambia la tariffa, lì cambia la base.

**Perché vale.** È il pezzo che fa entrare il pedaggio nella funzione obiettivo del blocco 6 — «la funzione obiettivo in euro anziché in chilometri è la scelta che distingue questo modulo» (07-ottimizzazione-vrp.md:99). Fatto dopo, il confronto prima/dopo del blocco 6 va rifatto. Costa poco perché i campi del mezzo esistono già e `settingsRepo.get` fonde i predefiniti (`{...DEFAULT_SETTINGS, ...stored}`), quindi il campo nuovo non richiede una migrazione dedicata.

**Rispetto al piano.** Nessuna casella del piano la copre. Lo Step 08 ha «[x] Costo orario autista predefinito e stima pedaggi al km» (08-costi-carburante.md:20) e «[x] Stima pedaggi» (:31), entrambe spuntate su un'unica tariffa globale; il rilievo del 18 agosto (:87-91) impone di fondere le due formule dei costi ma non dice nulla sulla tariffa. In rischi-e-note.md:88 c'è una domanda aperta vicina ma diversa: «I costi di pedaggio vanno stimati o inseriti a consuntivo dall'autista?».

**Dove.** Blocco 5 (modello dei costi), non blocco 4: le idee originali dicevano «blocco 4» sulla numerazione precedente a D21, dove il modello dei costi era il quarto. Oggi il quarto è la manutenzione.

**Dipendenze.** Blocco 5, nella stessa passata che fa chiamare `computeCost` all'ottimizzatore: finché le formule sono due, la tabella va scritta due volte. Da chiudere prima del blocco 6.

**Rischi.** Resta una stima: le tariffe variano per concessionaria e per tratta, e va dichiarato nell'interfaccia come già si fa per il ripiego in linea d'aria. Le tariffe vanno datate. Toccando `Settings` servono schema Zod e fixture aggiornati (schemas.ts:225, schemas.fixtures.ts:142), e toccando il calcolo costi CLAUDE.md impone il `critic` a prescindere dalla dimensione.

**Evidenza.** Verificata su main oggi: src/entities/types.ts:146 (`tollPerKm: number`); src/db/repositories.ts:171 (`tollPerKm: 0.08`); src/services/costs.ts:46 (`settings.avoidTolls ? 0 : distanceKm * settings.tollPerKm`); src/services/optimizer.ts:103 (`const toll = settings.avoidTolls ? 0 : settings.tollPerKm`) e :161 (`costPerKm(a, settings) - costPerKm(b, settings)`); src/entities/types.ts:49, :50, :51 già usati da `restrictionsOf` in routing.ts:21-30.

### 38. La cadenza delle scadenze si misura anche in giorni, non solo in mesi

**S** · coperta in parte · fusa da: «Scarico dati e taratura del cronotachigrafo fra le scadenze del mezzo, e la ricorrenza che ne consegue»

**Il problema.** Una cadenza espressa in mesi non rappresenta un intervallo fissato in giorni, e la deriva è nella direzione sbagliata: si arriva tardi. Nessuna delle scadenze già elencate nel piano (revisione, assicurazione, bollo, tagliando) ha questa forma, quindi il difetto non si scopre finché non arriva la prima che ce l'ha.

**La proposta.** Nel modello di `MaintenanceSchedule` la cadenza si esprime in giorni **oppure** in mesi **oppure** in chilometri, e fra i tipi predefiniti seminati entrano le due del cronotachigrafo: scarico della memoria di massa (90 giorni dall'ultimo) e taratura (24 mesi). Nient'altro: il meccanismo che le fa funzionare è già tutto scritto nel piano.

**Perché vale.** Costa una riga di specifica adesso e una migrazione dopo. È il caso classico in cui il valore non sta nella funzione ma nel momento in cui la si dice.

**Rispetto al piano.** Lo Step 17 copre già tutto l'impianto che l'idea proponeva di progettare: 17-manutenzioni-scadenze.md:36-46 definisce `MaintenanceRecord` e `MaintenanceSchedule` con la regola «saldare una scadenza produce un movimento e sposta la scadenza in avanti di una cadenza», che **è** la forma «ultima esecuzione + intervallo»; :50-54 dichiara le tre specie, compresa quella a chilometri sull'odometro. La segnalazione visiva esiste ed è chiusa (03-company-flotta.md:58). **Resta nuovo un dettaglio solo, ed è una correzione alla specifica del blocco 4 più che un'idea: la tabella di :52 scrive «una cadenza in mesi», e la scadenza dello scarico dati del cronotachigrafo è di 90 giorni, non di tre mesi.** Va deciso prima di scrivere le tabelle, non dopo.

**Dove.** Blocco 4, in apertura: è una nota alla specifica di 17A, da leggere prima di `version(2)` e non dopo.

**Dipendenze.** Blocco 4, **prima** che le due tabelle vengano scritte. Tocca il modello dati, quindi impone il `critic` come tutto il resto di quel blocco.

**Rischi.** **La metà sulla carta del conducente va scartata**: i 28 giorni riguardano il conducente e non il mezzo, e senza entità autista — che non esiste, e che rischi-e-note.md:85 tiene fra le domande aperte — non è rappresentabile. Le sanzioni non vanno citate nell'interfaccia. E resta un promemoria, non una prova di adempimento: i file scaricati vivono altrove.

**Evidenza.** Verificata su main oggi: src/entities/types.ts:71-72 (`revisionDue` e `insuranceDue`, gli unici due campi di scadenza, che D23 fa sparire con migrazione); docs/work-plan/17-manutenzioni-scadenze.md:52 («una cadenza in mesi»); docs/work-plan/03-company-flotta.md:57-58; docs/work-plan/02-modello-dati.md:24.

### 39. I valori di catalogo sul mezzo sono indistinguibili da un dato confermato

**M** · coperta in parte

**Il problema.** `vehicleSchema` pretende quindici valori numerici, e il catalogo li riempie tutti. Il risultato non è che il mezzo sia difficile da creare: è che nasce **plausibile e falso**, e i costi si calcolano su numeri che nessuno ha mai visto. `computeCost` legge `consumptionKmPerL` senza che nulla dica da dove viene. Il valore predefinito non è un problema — è la scorciatoia giusta — ma oggi è indistinguibile da un dato confermato, e questo è il punto in cui la fiducia si perde in silenzio.

**La proposta.** Marcare i valori arrivati dal catalogo come **non confermati**, e mostrare sulla scheda del mezzo l'elenco corto di ciò che manca davvero, ordinato per quanto pesa sul risultato: consumo e prezzo del carburante spostano il totale, l'anno di immatricolazione no. Confermare un valore è un gesto di una riga e chiude la voce. Fuori dalla proposta la «creazione minima», che il codice già fa.

**Perché vale.** Rende esplicito un compromesso che oggi è nascosto: si può iniziare con i valori di catalogo, purché l'applicazione dica sempre che lo sta facendo. È lo stesso campo di provenienza che serve al pannello «da dove viene questo numero», ed è così che il rendiconto costi mantiene la promessa dello Step 08 («il rendiconto mostra chiaramente da dove viene ogni voce», 08-costi-carburante.md:51).

**Rispetto al piano.** La metà «creazione minima» **è già vera nel codice**, e l'idea la descrive come se non lo fosse: `emptyDraft()` precompila dimensioni, massa, assi, capacità, carburante, consumo, serbatoio e costo al km dai valori della tipologia scelta, quindi per creare un mezzo si digitano davvero solo nome, targa e tipologia. La casella corrispondente è spuntata (03-company-flotta.md:37, «Precompilazione intelligente dei campi dai default della tipologia scelta»). **Resta nuovo il solo residuo, che è però il punto vero dell'idea:** nessun documento — non gli step, non gli ADR, non CLAUDE.md — distingue un valore di catalogo da un valore confermato.

**Dove.** **Blocco 5 per la decisione, blocco 7 per l'interfaccia.** Il blocco 5 chiude il modello dei costi e ha già sul tavolo una domanda gemella — se `costPerKmExtra` diventi calcolato dalle spese di manutenzione vere (Step 17, terza decisione aperta): la provenienza di un numero va decisa lì, con quella. La scheda del mezzo che la mostra è blocco 7. Non prima del 4: aggiungere superficie a `Vehicle` mentre il blocco 4 ne toglie due campi con migrazione è cercarsi un conflitto.

**Dipendenze.** **Va progettata insieme all'idea «Il numero non dichiara mai da dove viene», che sta nel lotto C (modello di dominio e costi): sono lo stesso campo, e proporle separate significa farle progettare due volte.** Non va confusa con la decisione D23, che riguarda il titolare del mezzo e non i suoi parametri.

**Rischi.** **Un campo di provenienza per parametro è superficie di modello vera**, e va difeso dall'errore che D16 ha appena finito di togliere e che D23 ha appena ribadito: un campo scritto e mai letto è peggio di un campo assente. Se non nasce con chi lo legge — la scheda del mezzo e il pannello del rendiconto — non va scritto. Secondo rischio: i campi che sono **vincoli** (sagoma, massa) e non parametri di costo vanno trattati diversamente, perché un mezzo con sagoma di catalogo che entra nell'ottimizzatore può violare un vincolo vero in silenzio. Quella distinzione va decisa prima di scrivere, non dopo.

**Evidenza.** src/entities/schemas.ts:112-152 (quindici valori numerici obbligatori, `positiveNumber` su consumo, sagoma e massa); src/features/vehicles/useVehicleForm.ts:11-32 (`emptyDraft` riempie sagoma, massa, assi, capacità, carburante, consumo, serbatoio e costo al km dai `defaults` della tipologia — quindi il form è già compilabile con nome, targa e tipologia); src/entities/vehicleTypes.ts (i valori per tipologia); src/services/costs.ts (il consumo entra nel calcolo senza che nulla dica da dove viene); docs/work-plan/03-company-flotta.md:37 (casella spuntata).

## Dentro il blocco 5

_Lavoro che si aggancia al modello dei costi._

### 40. Ricavo del viaggio e margine, come primo e unico passo prima di una decisione di direzione

**S** · nuova · fusa da: «Ricavo del viaggio e margine» + «Cliente, listino e margine per viaggio»

**Il problema.** Il modello conosce solo costi. CostBreakdown ha cinque voci di costo più litri, CO2, distanza, durata e totale, e nessun ricavo. L'applicazione sa dire che un giro è costato 380 euro e non sa che è stato fatturato 340. Le due idee originali erano la stessa cosa a due taglie: tre campi su Trip contro un'entità cliente con listino e preventivo PDF.

**La proposta.** Una cosa sola, e piccola: tre campi opzionali su Trip — importo concordato in euro, modalità come semplice etichetta (forfait, al km, a tonnellata, a bancale), righe di extra — dai quali si derivano margine in euro e in percentuale, euro al km fatturati e punto di pareggio. Nessuna entità nuova, nessuna schermata nuova, nessun motore tariffario: si aggiunge al form del viaggio che esiste già. La versione XL (entità cliente, listino in tre forme, margine per cliente, preventivo PDF) NON va messa a piano: è la stessa idea cresciuta, ed è una decisione di direzione del committente, non una casella mancante. Se mai arriverà, il ricavo su Trip è comunque il suo primo mattone e non lavoro buttato.

**Perché vale.** Senza ricavo l'applicazione è una calcolatrice di costi e non uno strumento di decisione: abilita il KPI «margine del mese», la classifica dei giri in perdita e la risposta a «conviene accettare questo carico a 380 euro», che è la domanda che ci si pone al telefono prima di pianificare qualsiasi cosa. Additivo e reversibile.

**Rispetto al piano.** Verificato oggi: zero occorrenze di ricav, revenue, tariffa, margine, fatturazione e cliente in tutto docs/ (i soli margin sono proprietà di Recharts e margini CSS) e zero in src/. Le domande dichiarate dallo Step 09 sono «quanto spendo, dove vado più spesso, dove posso ottimizzare»: mai «quanto ci guadagno». Nessuna casella, nessun ADR, nessuna domanda aperta in rischi-e-note.md.

**Dove.** I tre campi nel blocco 5, sulla stessa migrazione dei costi; le viste di margine nel blocco 8 con gli altri report. Non prima: senza la fotografia del blocco 5 il margine sarebbe un numero che si muove da solo.

**Dipendenze.** Dipende dalla fotografia dei costi: senza, il margine di marzo cambia quando si modifica un'anagrafica ad agosto, e un margine che si muove da solo è peggio di nessun margine. Dipende anche dal costo pieno al km, senza il quale il margine è ottimista di una quantità che nessuno conosce.

**Rischi.** È il punto in cui il prodotto smette di essere un route planner e diventa un gestionale: va portato al committente come domanda, non messo a piano di iniziativa. La tentazione è modellare il listino trasporti reale (minimi, supplementi gasolio, sconti a volume): il primo giro si ferma a un importo per viaggio o il costo passa da S a L senza che il valore cresca. La fattura elettronica italiana passa dal Sistema di Interscambio, richiede un intermediario accreditato e un canale server: non è locale e non va promessa.

**Evidenza.** Verificata oggi su main. src/entities/types.ts:152-163 (CostBreakdown: cinque voci di costo, zero ricavi — l'idea originale ne contava nove, contando anche distanza, durata, litri, CO2 e totale); src/entities/types.ts:92-105 (Trip senza alcun campo di ricavo); src/db/seed.ts:79 (category: 'Cliente', una stringa su Place: è la cosa più vicina a un cliente che esista); docs/work-plan/09-report-grafici.md, Obiettivo.

### 41. Rimborso delle accise sul gasolio commerciale, sopra i rifornimenti registrati

**L** · nuova · fusa da: «Rimborso delle accise sul gasolio commerciale» · «Entità Refuel, e da lì il prospetto del rimborso accise trimestrale» (solo la parte 2)

**Il problema.** Un vettore conto terzi con mezzi ammissibili recupera trimestralmente, in compensazione con F24, la differenza fra accisa ordinaria e aliquota agevolata: circa venti centesimi al litro che l'applicazione conta oggi come costo e che costo non sono. È un errore sistematico verso l'alto sull'unica voce su cui un vettore italiano decide in trenta secondi se il calcolo dei costi è credibile.

**La proposta.** Da tenere in due pezzi, e solo il primo è impegnabile oggi. (1) Il principio, che si può scrivere subito e costa nulla: aliquote, finestre di validità e criteri di ammissibilità sono DATI datati e verificabili dall'utente, mai costanti nel codice. Vale già per il prezzo del carburante nel blocco 5 ed è la stessa forma. (2) Il prospetto trimestrale per targa, che ripartisce i litri documentati per finestra di aliquota e per prodotto, con un CSV riconciliabile — e nel rendiconto costo lordo e costo netto affiancati, mai un numero solo. Il contrassegno di ammissibilità e la classe ambientale sul mezzo NON vanno aggiunti finché il prospetto non esiste: un campo scritto e mai letto è precisamente l'errore che D16 ha appena finito di togliere con `Company.color`, e D23 lo ribadisce per il contrassegno di specie su Company.

**Perché vale.** È l'unica cosa in tutto il piano che restituisce denaro invece di stimarlo. Ordine di grandezza dichiarato dalle due idee originali: un trattore a 3 km/l e 100.000 km/anno fa circa 33.000 litri l'anno.

**Rispetto al piano.** Zero occorrenze di accisa, rimborso o credito d'imposta in tutto src/ e in tutto docs/. src/services/costs.ts:36-37 valorizza il gasolio al prezzo pieno letto dalle impostazioni, senza alcuna nozione di ammissibilità. Nessuna casella di nessuno step la sfiora.

**Dove.** Il principio delle aliquote datate: da annotare nel blocco 5, dove si decide la forma di una spesa datata, senza scrivere codice. Il prospetto: blocco 8 o dopo, e comunque dopo che i rifornimenti esistono e sono stati usati per qualche mese. Portarlo al committente come domanda, non come piano.

**Dipendenze.** Dipendenza dura dai rifornimenti: la dichiarazione si fonda sui litri acquistati e documentati, non su litri stimati dal consumo dichiarato. Senza quella tabella questa idea non è realizzabile, non solo più difficile. Poi il blocco 5 per il prezzo storicizzato.

**Rischi.** Le due idee originali si contraddicono sui numeri — una dà tre quadri a 69,68/169,68/219,68, l'altra li corregge a 269,68 per i primi 78 giorni più 69,68 e 214,18 per l'HVO, e la seconda ammette che «le cifre di aliquota citate non sono state verificate contro una fonte in questa revisione». Non le ho potute verificare qui e non vanno riportate al committente come accertate. Il fatto che due revisori diligenti abbiano prodotto due ripartizioni diverse per lo stesso trimestre È l'argomento a favore del punto (1): sono dati che cambiano per decreto e che il codice non deve conoscere. Il tracciato del file .dic dell'ADM è proprietario e cambia: non va inseguito, l'obiettivo è il prospetto più il CSV, l'invio resta al portale dell'Agenzia. E l'interfaccia deve dire che è un supporto alla dichiarazione e non la dichiarazione, senza mai citare importi di sanzione.

**Evidenza.** grep su src/ e docs/ per `accis` → zero riscontri, verificato oggi; src/services/costs.ts:36-37 (`fuelPrice` dalle impostazioni × litri, nessuna accisa, nessuna ammissibilità); src/entities/types.ts:50 (`grossWeightT` esiste, la classe ambientale no).

### 42. Il fattore CO₂ dell'elettrico non può essere zero

> **Fonte trovata il 20 agosto 2026.** ISPRA pubblica ogni anno (aprile-giugno) il fattore di
> emissione da **consumo** di energia elettrica in Italia — non quello di produzione, spesso
> confuso nelle sintesi secondarie — ordine di grandezza 0,21-0,22 kg CO2/kWh, nel file
> `FE_energia_elettrica_2025-V2.xlsx` con serie 1990-2024 più preliminare 2025:
> emissioni.sina.isprambiente.it/fattori-di-emissione-produzione-consumo-energia-elettrica/. Nessuna
> licenza open dichiarata sul file — va citata la fonte, non ridistribuito il dataset grezzo. Non
> serve alcuna integrazione: è una costante datata da scrivere nel codice, con fonte e anno in
> commento, aggiornata a mano una volta l'anno — stessa disciplina già in uso per i prezzi
> carburante (voce 43). L'alternativa con vera API, Electricity Maps, ha CORS ma il livello
> gratuito è per solo uso non commerciale; ENTSO-E è stata scartata, nessun CORS. **Di tutta la
> ricerca del 20 agosto è l'unico caso dove l'azione è «implementare subito»**, perché il numero è
> pronto e non costa una riga di integrazione.

**S** · coperta in parte

**Il problema.** `CO2_PER_LITER` dichiara `electric: 0.0` (costs.ts:4-10) e :48 lo applica; il numero è già a schermo in TripSummaryPanel.tsx:54-57. Un veicolo elettrico a zero emissioni non è una semplificazione, è un valore falso sotto qualunque perimetro che comprenda la produzione dell'energia.

**La proposta.** Separare il fattore in due componenti dichiarate e datate — combustione e a monte — con la fonte citata, e dare all'elettrico il fattore della rete. **La struttura regge già**: per l'elettrico `consumptionKmPerL` è di fatto km/kWh e `fuelPrices.electric` è 0,28 €/kWh (repositories.ts:167), quindi `fuelLiters` è un'unità di energia e un fattore kg/kWh ci si applica senza toccare la forma del calcolo. Cambia il valore, non l'architettura. L'indicatore per tonnellata-chilometro è un secondo passo, non parte di questo.

**Perché vale.** Corregge un numero già mostrato all'utente che oggi è semplicemente falso, dentro un modulo puro di 95 righe senza dipendenze, e i suoi test chiudono una delle tre caselle di test vuote dello Step 08 — cioè il debito tecnico 4 di RIPRENDI-QUI.md, «zero test sul calcolo dei costi».

**Rispetto al piano.** La casella dell'indicatore esiste ed è a metà — 08-costi-carburante.md:40 «[~] Indicatori: consumo stimato in litri, costo al km, emissioni CO₂ stimate» — e c'è anche «[ ] Test dei casi limite: consumo mancante, distanza nulla, **mezzo elettrico**» (:46). Ma nessuna casella dice che il valore mostrato per l'elettrico oggi è sbagliato, e un test scritto sul codice attuale si limiterebbe a fissare lo zero. **Resta nuovo: dare all'elettrico un fattore di rete invece di 0, dichiarare il perimetro con fonte e data, e — solo come aggiunta facoltativa — l'indicatore per tonnellata-chilometro, che nessuna casella nomina.**

**Dove.** Blocco 5, insieme ai test del modulo costi: è la modifica più economica del blocco e paga subito una casella di test.

**Dipendenze.** Blocco 5, nella stessa passata dei test sui costi. La tonnellata-chilometro dipende anche dal blocco 3: senza `demandKg` reale sulla tappa non esiste, perché oggi ogni tappa nasce a 0 kg.

**Rischi.** **L'evidenza originale sui numeri era confusa e va rifatta prima di scrivere codice**: l'autore afferma prima «un'ottantina di punti percentuali» e poi si corregge in «circa un quarto», ammettendo di non aver aperto la fonte. Si tenga solo l'ordine di grandezza; i valori esatti vanno presi alla fonte, datati e mostrati con la loro origine. Il testo della norma tecnica è a pagamento: si implementa il perimetro e si cita, non si copia. E va detto con chiarezza che il regolamento europeo non obbliga a misurare, obbliga al metodo comune chi decide di dichiarare: è un vantaggio commerciale, non un adempimento, e non va venduto come tale. Nota collaterale emersa dalla verifica: l'interfaccia etichetta `consumptionKmPerL` come «km/l» anche sui mezzi elettrici (VehicleCard.tsx:53, VehicleSpecList.tsx:42), che è un S1 da sistemare nella stessa passata.

**Evidenza.** Verificata su main oggi: src/services/costs.ts:4-10 (`electric: 0.0`) e :48 (`co2Kg = fuelLiters * (CO2_PER_LITER[vehicle.fuelType] ?? 0)`); src/features/trips/TripSummaryPanel.tsx:54 e :57 (il valore è a schermo); src/db/repositories.ts:167 (`electric: 0.28`). Nel piano, CO₂ compare solo in 08:40, 08:65 e 15:91.

### 43. Una fonte per lo storico dei prezzi carburante, invece di una tabella da compilare a mano

> **Fonte trovata e verificata il 20 agosto 2026 — non è il MIMIT ipotizzato sotto.** L'ente giusto
> è il MASE (Ministero dell'Ambiente e della Sicurezza Energetica) tramite la DGSAIE, con un
> endpoint di export ufficiale delle medie nazionali settimanali per tipo di carburante, storico dal
> 2005: `sisen.mase.gov.it/dgsaie/api/v1/weekly-prices/report/export?type=ALL&format=JSON&lang=it` —
> già pronto per tipo di carburante, non un dump per impianto da aggregare come temeva la proposta
> sotto. **Ma il CORS è assente** (nessun `Access-Control-Allow-Origin`, preflight 403): non
> chiamabile dal browser dell'utente finale, quindi l'«importatore» di cui sotto non può essere un
> fetch live in produzione — resta o uno script offline eseguito da chi sviluppa che produce un seed
> statico bundlato, o un pulsante «Importa prezzi di riferimento» con file picker locale
> (`FileReader`, nessuna rete) dove l'utente scarica il file a mano dal sito ufficiale. Licenza
> IODL 2.0, attribuzione obbligatoria al MASE; il prezzo nel JSON è ×1000; il metano ha uno storico
> più corto (da dicembre 2023); **il prezzo dell'energia elettrica per la ricarica non è in questo
> dataset** — andrebbe cercato separatamente (es. tariffe medie ARERA) o lasciato fuori
> dall'importatore.

**M** · coperta in parte · fusa da: «Prezzi carburante importati dai dati aperti del MIMIT» + «Una fonte vera per lo storico dei prezzi carburante: l'open data MIMIT»

**Il problema.** `Settings.fuelPrices` è un `Record<FuelType, number>` senza data (types.ts:142) e `computeCost` legge sempre il prezzo corrente (costs.ts:36), quindi `src/features/reports/analytics.ts` rivaluta ogni viaggio passato al prezzo di oggi. Introdotta la serie storica, resta vuota: al primo avvio contiene una riga, e il confronto mensile dei report del blocco 8 non ha su cosa girare.

**La proposta.** Un importatore delle medie nazionali pubblicate come dati aperti — non l'archivio per impianto, che è enorme — che alimenta la serie datata con la data di rilevazione. **Il valore inserito a mano dall'utente vince sempre**: la media nazionale è un predefinito ragionevole e un riempimento dei buchi passati, non la verità contabile dell'azienda. Se la fonte si raggiunge dalla rete, la chiamata passa da `src/services/cache.ts` (H5) con una voce al giorno, e serve un `CacheKind` nuovo: oggi il TTL ne dichiara quattro, `geocode`, `reverse`, `route`, `matrix` (cache.ts:14-19). Il file grezzo non si conserva, si conserva l'aggregato.

**Perché vale.** Riempie retroattivamente i mesi passati, che è l'unico modo perché il confronto mensile dei report abbia significato dal primo avvio invece che dal giorno in cui qualcuno comincia a digitare i prezzi.

**Rispetto al piano.** La storicizzazione è a piano — 08-costi-carburante.md:18 «[ ] Storico dei prezzi con data di validità (un viaggio di marzo va valorizzato al prezzo di marzo)», con il rilievo :74-80 che la dà per il buco più grave dello step. **La casella però non dice da dove arrivino i numeri, e questo resta nuovo: senza una fonte è una tabella che qualcuno deve compilare ogni settimana, cioè una casella che si spunta e non si usa.** Verificato con grep su docs/ e src/: zero occorrenze di MIMIT, open data, dati aperti.

**Dove.** Blocco 5, subito dopo la casella dello storico e dentro lo stesso lavoro: fatta dopo, la serie nasce vuota e il riempimento retroattivo va rifatto.

**Dipendenze.** Blocco 5, dopo che `CostInput` riceve una data e la tabella dei prezzi diventa una serie: prima non ha dove scrivere. Nessuna dipendenza dall'ottimizzatore.

**Rischi.** **Il punto da decidere prima di scrivere codice, e che nessuna delle due idee originali ha verificato: se la richiesta diretta dal browser è bloccata da CORS, l'importatore si riduce al caricamento di un file scaricato a mano dall'utente**, e il valore che l'idea vende — togliere l'attività ricorrente — si dimezza; l'alternativa è farlo fare al processo principale nel blocco 11. Cambia dove vive l'importatore, quindi va deciso prima. I prezzi sono comunicati dai gestori e possono avere qualche giorno di ritardo: si mostrano con la loro data, mai come verità di oggi. La licenza dei dati aperti richiede attribuzione visibile. E per un'azienda con contratto di fornitura o carta carburante la media nazionale non è il prezzo che paga: se questa idea si vende come «il prezzo giusto» fa più danno che bene.

**Evidenza.** Verificata su main oggi: docs/work-plan/08-costi-carburante.md:18 (la casella, senza fonte) e :74-80 (il rilievo sulla rivalutazione al prezzo di oggi); src/entities/types.ts:142; src/services/costs.ts:36 (`settings.fuelPrices[vehicle.fuelType] ?? 0` — l'evidenza originale citava ora la 34 ora la 36, la riga giusta è la 36); src/features/reports/analytics.ts:88; src/services/cache.ts:14-19.

## Dentro il blocco 6

_Lavoro che si aggancia alla ripartizione fra i mezzi._

### 44. Politica di quota e igiene della cache: chiave, tetto, e cosa succede quando il servizio dice no

**M** · coperta in parte · fusa da: «Politica di quota e di errore condivisa fra le schede» + «Igiene della cache dei servizi esterni» (fuse: dipendono l'una dall'altra e toccano lo stesso file, come dicevano entrambe)

**Il problema.** Ciò che nessuna regola e nessuna casella coprono. **Chiave sbagliata:** la chiave del percorso include sempre `restrictions` (routing.ts:94) anche per i profili in cui non vengono inviate — finiscono nel corpo solo se `profile === 'driving-hgv'` (routing.ts:105-108) — quindi due automobili di dimensioni diverse pagano due chiamate identiche per lo stesso itinerario. **La cache ricorda i buchi:** `cachedFetch` memorizza qualunque payload il fetcher restituisca (cache.ts:129-142) con un TTL unico per tipo (cache.ts:14-19), quindi un array vuoto del geocoding resta valido novanta giorni e un indirizzo che oggi non torna è introvabile per tre mesi. **Nessun tetto:** la potatura è solo per scadenza e solo all'avvio (cache.ts:169-171, main.tsx:12); la tabella d'uso non viene mai ripulita mentre `usageToday` la rilegge per intero (cache.ts:61-67) e il badge la interroga ogni quattro secondi (ApiUsageBadge.tsx:17). **Per scheda e non per browser:** `inFlight`, `lastCallAt` e `queues` sono `Map` di modulo (cache.ts:37, :82-83), mentre la quota ORS vale per chiave e il limite di Nominatim per indirizzo IP: due schede aperte raddoppiano la frequenza reale. **Nessun tetto dichiarato:** il badge scrive «{usage.calls} chiamate oggi» senza dire rispetto a quale limite.

**La proposta.** Chiave costruita dai soli parametri effettivamente inviati al servizio; TTL breve e separato per risposte vuote ed errori; tetto in numero e in byte con sfratto del meno usato (il campo `hits` esiste già ed è già contato); ritenzione dichiarata per la tabella d'uso e lettura del solo giorno corrente; limitatore e deduplica su Web Locks o BroadcastChannel, con ripiego sul comportamento attuale dove non esistono; budget giornaliero configurabile e mostrato («312 su 2.000») nel badge e in ApiCacheCard. Il messaggio di quota superata NON va proposto qui: è già la casella dello Step 05.

**Perché vale.** La cache è ciò che tiene il progetto dentro il free tier, e oggi spreca voci, ricorda i buchi e cresce senza limite proprio nello spazio che l'idea sulla conservazione dell'archivio sta cercando di proteggere dallo sfratto. R02 è la risorsa più scarsa del progetto e la si può esaurire senza accorgersene.

**Rispetto al piano.** Tre coperture. (1) docs/work-plan/05-mappa-geocoding.md: «[~] Gestione degli errori: nessun risultato, servizio non raggiungibile, quota superata», con il rilievo «Gli errori non arrivano all'utente. Nessuno dei tre casi previsti produce un messaggio» — il messaggio di quota superata è quindi già a piano, blocco 7. (2) R02 in rischi-e-note.md dichiara già come mitigazione «cache aggressiva… indicatore del consumo di quota nelle impostazioni». (3) docs/regole-codice.md, Asincronia regole 1, 5 e 6, impongono GIÀ `AbortController` su ogni chiamata superabile, TTL e politiche di freschezza in un modulo unico, e una sola richiesta in volo per chiave «con timeout esplicito e comportamento di fallback definito». Proporli come idee nuove è sbagliato: sono obblighi vigenti e non applicati. Resta nuovo solo quanto sotto.

**Dove.** Blocco 6, e PRIMA della ripartizione VRP che è il suo contenuto: è il blocco che moltiplica le chiamate, e trovarsi la quota esaurita mentre si tara un ottimizzatore significa non sapere più se i numeri sbagliati vengono dall'euristica o dal ripiego in linea d'aria.

**Dipendenze.** Nessuna a monte. Precede il blocco 6, che moltiplica le chiamate, e qualunque ricalcolo di massa dei percorsi stimati.

**Rischi.** Cambiare la forma della chiave invalida in blocco la cache esistente: il primo giorno dopo la modifica consuma più quota del solito, e va saputo prima. Web Locks non esiste ovunque: serve il ripiego. Attenzione a non rifare, con il tetto in byte, il lavoro che la casella «Cache dei risultati aggregati» dello Step 09 fa su tutt'altra cache.

**Evidenza.** src/services/routing.ts:94 contro :105-108; src/services/cache.ts:14-19, :37, :61-67, :82-83, :129-142, :169-171; src/services/geocoding.ts:71-83 (un array vuoto è un payload come un altro; limite Nominatim a `minIntervalMs: 1100` con il commento); src/main.tsx:12 (`pruneCache` solo all'avvio); src/app/layout/ApiUsageBadge.tsx:17 e :27; `grep -rn "AbortController" src/` → 0 occorrenze

## Dentro il blocco 7

_Lavoro che si aggancia ad anagrafiche e cruscotti._

### 45. La versione è leggibile dall'applicazione, e compare nella schermata di errore che è già a piano

**S** · coperta in parte

**Il problema.** `"version": "0.1.0"` sta in package.json e non compare in nessun punto di `src/` (verificato oggi: zero riscontri). Non ci sono tag né CHANGELOG — 30 commit, zero rilasci. La conseguenza si vede il giorno in cui qualcuno scrive «ieri sera si è bloccato»: non c'è una versione da citare, e la schermata di errore che il piano prevede di scrivere ne stamperebbe una a metà.

**La proposta.** **Solo il pezzo piccolo:** versione e commit iniettati alla compilazione (`define` in `vite.config.ts`) e mostrati in due posti — nella scheda dei numeri di infrastruttura in Impostazioni, accanto ad `ApiCacheCard`, e **dentro la schermata di errore**, che è la casella già a piano. Una schermata di errore senza versione è mezza segnalazione. **Il resto lo taglio, e vale la pena dire perché.** La tabella Dexie ad anello con gli ultimi errori costa un'altra migrazione ed è un posto dove finiscono per sbaglio dati personali, per un beneficio che esiste solo quando esiste un utente reale — cioè dal blocco 11 in poi. Il pacchetto diagnostico e la coppia tag + CHANGELOG sono lavoro di distribuzione: se si fanno, si fanno al blocco 11, dove il rilascio comincia a essere una cosa nominabile.

**Perché vale.**

**Rispetto al piano.** Il confine di errore è già a piano e già assegnato: Step 01, casella «[~] Pagina 404 e schermata di errore per le eccezioni non gestite. C'è solo il 404: nessun `errorElement` sulle rotte, nessun error boundary», e debito 11 in RIPRENDI-QUI.md («il rimedio più economico dello Step 01»). Quel pezzo dell'idea è **coperto** e non va riproposto. Resta nuovo, e in nessuna casella, che la versione dichiarata in package.json non sia leggibile da una riga di `src/`.

**Dove.** Blocco 7, insieme all'`errorElement` che è residuo dello Step 01 e sta già lì: sono lo stesso lavoro e la versione è ciò che rende utile la schermata. La parte di rilascio — tag, CHANGELOG, eventuale pacchetto diagnostico — al blocco 11, con la distribuzione.

**Dipendenze.** Si aggancia alla casella «schermata di errore per le eccezioni non gestite» dello Step 01. Da sola vale poco: è quella casella a renderla utile.

**Rischi.** Nessuno, nella forma ridotta. Nella forma piena che ho tagliato, il rischio è concreto e va ricordato se un domani la si riprende: un anello di errori raccoglie messaggi che possono contenere indirizzi di clienti, quindi vanno dichiarati i campi registrati, troncata la traccia e tenuto corto l'anello.

**Evidenza.** package.json:5 (`"version": "0.1.0"`); nessun riscontro di `0.1.0`, `__APP_VERSION__` o `import.meta.env.VITE` in `src/` (verificato oggi); nessun riscontro di `errorElement`, `ErrorBoundary` o `componentDidCatch` in `src/`; docs/work-plan/01-fondamenta.md:38-39 (la casella a metà) e RIPRENDI-QUI.md debito 11; `git tag` non restituisce nulla, `git log --oneline | wc -l` = 30; src/db/db.ts:14-28 (le tabelle di infrastruttura `apiCache` e `apiUsage` esistono già).

## Più avanti, o trasversale

_Nessuna finestra che si chiude: si collocano quando conviene._

### 46. Le condizioni d'uso di Nominatim e ORS diventano un rischio scritto, e il repository prende una licenza

**S** · nuova

**Il problema.** Senza chiave ORS, ogni ricerca di indirizzo va su Nominatim, il servizio pubblico della OSM Foundation, la cui politica d'uso vieta il geocoding in blocco, impone una richiesta al secondo, l'identificazione dell'applicazione e la cache dei risultati. Il codice rispetta due condizioni su quattro — la cache passa da `cache.ts`, l'intervallo minimo è 1100 ms — e sull'identificazione manda solo `Accept-Language`. Il divieto di geocoding in blocco è invece un vincolo di prodotto su una funzionalità che qualcuno vorrà: un file da 200 righe importato senza chiave _è_ geocoding in blocco, e l'esito non è un errore ma un IP bloccato. In più il repository non ha licenza né un punto dove siano dichiarate le attribuzioni dovute: OpenStreetMap è ODbL, e l'attribuzione riguarda anche un indirizzo geocodificato, non solo la mappa — dove oggi vive soltanto dentro il controllo di MapLibre.

**La proposta.** Tre pezzi, in ordine di valore per costo. **(1) Un rischio nuovo in `rischi-e-note.md` — R08.** Le condizioni dei due servizi gratuiti, lette e non dedotte: la politica d'uso di Nominatim (divieto di geocoding in blocco, una richiesta al secondo, identificazione, cache), e i termini ORS per l'uso commerciale, con la via d'uscita già annotata — ORS è auto-ospitabile. Costa un'ora e vincola scelte che non sono ancora state fatte, che è il momento in cui costa meno. **(2) Il vincolo su qualunque importazione in blocco**, se e quando una arriverà: subordinata alla presenza della chiave ORS, con la ragione detta in una riga nell'interfaccia; senza chiave si geocodifica una riga alla volta su conferma. Va scritto in R08 adesso, così chi progetterà l'importazione lo trova invece di scoprirlo. **(3) Licenza e attribuzioni**, al blocco 11: un file di licenza — decisione del committente, proprietario o aperto — e l'attribuzione OSM presente dove si mostrano dati derivati e non solo dentro la mappa.

**Perché vale.**

**Rispetto al piano.** docs/work-plan/rischi-e-note.md ha R01 e R07 sui tile e R02 sulla quota ORS — coprono la _disponibilità_ dei servizi, non le loro _condizioni d'uso_. Nominatim non compare in tutto il work-plan tranne una riga descrittiva in RIPRENDI-QUI.md:107. Le parole «licenza» e «attribuzione» non compaiono in nessun documento del piano né in CLAUDE.md, e non esiste un file di licenza nel repository (verificato oggi).

**Dove.** (1) e (2) subito, trasversali: sono due paragrafi in `rischi-e-note.md` e non toccano codice. (3) al blocco 11, che è dove la distribuzione diventa una cosa reale — è anche il blocco in cui R01 va chiuso, quindi si legge tutto insieme.

**Dipendenze.** Il pezzo (2) è un vincolo su una funzionalità che **non è a piano**: nessuno step prevede un'importazione in blocco di tappe (lo Step 10 è solo esportazione). Se nessuna idea di importazione sopravvive negli altri lotti, (2) resta una riga in R08 e nient'altro — e va bene così: è il tipo di vincolo che serve prima che il lavoro cominci, non dopo.

**Rischi.** Se ORS risultasse non concedibile per uso commerciale sul piano gratuito, la conseguenza non è una nota ma una voce di costo o un server da gestire: meglio saperlo prima del blocco 11 che dopo. La verifica va fatta leggendo i termini, non deducendola — e questa proposta chiede di scriverla, non di dare per buono quello che c'è scritto qui.

**Evidenza.** src/services/geocoding.ts:44-64 (`searchNominatim`, unico ripiego senza chiave; manda solo `Accept-Language`) e :70-80 (`minIntervalMs: apiKey ? 200 : 1100`, con il commento «Nominatim richiede al massimo una richiesta al secondo»); src/components/MapView.tsx:75 (`attributionControl: { compact: true }`: l'attribuzione esiste solo dentro la mappa) e :14-15 (stili CARTO); docs/work-plan/rischi-e-note.md R01, R02, R07 (tile e quota, non condizioni); nessun file `LICENSE` nel repository e nessuna occorrenza di «licenza» o «attribuzion» in docs/work-plan/ né in CLAUDE.md (verificato oggi).

### 47. Le tappe entrano in blocco: incolla da foglio di calcolo o file CSV

**L** · nuova · fusa da: «Creazione delle tappe da un elenco incollato o da un file CSV» · «Importazione delle consegne del giorno da file CSV» · «Le tappe entrano in massa: incolla dal foglio di calcolo, o file CSV»

**Il problema.** Una tappa si crea solo una alla volta: soglia di tre caratteri, 550 ms di antirimbalzo, scelta da un elenco, e una `stopRepo.create` per volta. Un giro di consegne reale arriva all'operatore già scritto — foglio del cliente, mail, gestionale — e va ribattuto riga per riga: su 30-40 consegne sono 30-40 ricerche, e nessun modo di accorgersi di aver saltato una riga. È anche il motivo per cui i carichi resteranno a zero **anche dopo il blocco 3**: quel blocco risolve _come_ si scrive un carico, non _quanti_ se ne scrivono in cinque minuti. E la Definizione di completato del blocco 6 chiede 20 consegne e 4 mezzi: senza importazione, quelle 20 consegne le produce solo il seed.

**La proposta.** Un solo motore con due ingressi: incolla di un blocco di testo dagli appunti — un foglio di calcolo copia TSV, quindi per il caso più frequente non serve nemmeno un file — e caricamento di un CSV. Mappatura delle colonne sui campi che `Stop` ha già (etichetta, indirizzo, kg, m³, minuti di sosta, tipologia richiesta, note), con riconoscimento dei nomi più comuni e profilo salvabile per quel cliente. Riconciliazione preventiva con la rubrica `Place`, per non ri-geocodificare ciò che si conosce già. Geocodifica in coda attraverso `src/services/cache.ts` (H5), con il numero di chiamate **dichiarato prima di partire**, avanzamento visibile e interruzione. Tabella di revisione prima di qualsiasi scrittura: trovato · ambiguo con i candidati · non trovato, righe non risolte modificabili invece che scartate, e nulla su IndexedDB finché l'operatore non conferma. Il lato lettura del modulo CSV va scritto perché lo Step 10 possa riusarne il lato scrittura: 10-export.md:53 impone già che «il generatore CSV va scritto una volta sola». XLSX fuori dalla prima consegna: è una dipendenza nuova, il CSV no.

**Perché vale.** È l'unica idea del lotto che cambia il tempo di una giornata invece che il tempo di un'operazione, ed è il modo più economico per far esistere kg, m³ e tipologia richiesta veri — i tre campi da cui dipende l'intero blocco 6. Dà anche un secondo uso alla rubrica luoghi, che oggi si riempie solo una ricerca alla volta.

**Rispetto al piano.** Nessuna casella in nessuno dei 17 file di step riguarda l'importazione di tappe. Verificato uno per uno: docs/work-plan/10-export.md:22 è il CSV **in uscita**; docs/work-plan/02-modello-dati.md:47 è l'import del solo backup JSON; docs/work-plan/11-electron.md:40 è la migrazione dei dati verso il desktop; docs/work-plan/10-export.md:41 («Copia negli appunti dell'elenco indirizzi») è ancora una uscita. Le uniche tre strade per creare una tappa nel piano sono ricerca indirizzo, rubrica e clic sulla mappa (06-pianificazione-percorso.md:21), tutte e tre a una tappa per volta.

**Dove.** **Blocco nuovo fra il 5 e il 6.** Non entra in nessun blocco esistente: dipende dal 3 e serve al 6. Metterlo dopo il 6 significa collaudare la ripartizione fra i mezzi su dati che solo il seed sa produrre — che è esattamente l'errore che il piano ha appena evitato spostando il dettaglio tappa prima dell'ottimizzazione (D14). Il lato lettura del modulo CSV va progettato sapendo che il blocco 10 ne vuole il lato scrittura.

**Dipendenze.** **Blocco 3, obbligatorio:** oggi `stopRepo.update` non ha un solo chiamante (i soli usi sono `create`, `reorder`, `remove`), quindi le colonne del CSV non avrebbero dove finire. H5 obbligatorio: ogni geocodifica passa da `src/services/cache.ts`. Condivide il modulo CSV con il blocco 10.

**Rischi.** **Quota, ed è il rischio serio.** Senza chiave ORS il ripiego è Nominatim a una richiesta ogni 1,1 s: 40 righe sono 44 secondi in serie, e la politica d'uso di Nominatim vieta esplicitamente il geocoding di massa — va deciso _se_ l'importazione in blocco si consenta affatto senza chiave, non solo come mostrarne l'avanzamento. Con chiave, 40 righe sono 40 richieste sulle ~2.000 al giorno di R02: serve un tetto per importazione dichiarato prima di partire. **Ambiguità:** «Via Roma» esiste ovunque; senza revisione si importano tappe nella provincia sbagliata, in silenzio, ed è peggio che non importarle. **Formato:** il CSV di Excel italiano usa il punto e virgola e la virgola decimale — `parseDecimal` la gestisce già nei campi numerici, il parser di file deve fare altrettanto. **Struttura:** un procedimento guidato con mappatura colonne e coda di geocodifica scritto d'un fiato supera i 350 righe (H3) e il componente per file (H2): va spezzato dal primo commit.

**Evidenza.** src/features/trips/TripPlannerPage.tsx:63-83 (`addStop`, una `stopRepo.create` per volta, `demandKg: 0`, `demandM3: 0`); src/features/trips/StopSearchBox.tsx:57-74 (soglia 3 caratteri, timer 550 ms, una `geocode` per indirizzo); src/features/settings/DataManagementCard.tsx:109-110 (`accept="application/json"`, unico `input type="file"` del progetto); src/services/geocoding.ts:81 (`minIntervalMs: apiKey ? 200 : 1100`); nessun parser CSV in `src/` né in package.json; docs/work-plan/10-export.md:22 e :53, 02-modello-dati.md:47, 06-pianificazione-percorso.md:21.

### 48. La mappa senza rete: un file PMTiles proprio, non tile di CARTO scaricate in blocco

**L** · coperta in parte · fusa da: «Basemap in un solo file PMTiles, per chiudere R01 e R07 e avere la mappa senza rete» + il pezzo (b) di «Applicazione installabile e utilizzabile senza rete» (corridoio di tile), assorbito e sconsigliato.

**Il problema.** Lo stile arriva da basemaps.cartocdn.com (src/components/MapView.tsx:13-16) e resta un servizio altrui qualunque fornitore si scelga. In un piazzale senza campo l'utente vede i propri viaggi su uno sfondo bianco, e questo vale anche per l'applicazione desktop, che è pensata per tenere offline i dati ma non la cartografia.

**La proposta.** Una riga sola da aggiungere a R01 e allo Step 11 adesso, e il lavoro quando si arriva lì: quando R01 si chiude, la scelta non è fra tre fornitori ma fra **ospitato** e **file**. Protomaps come singolo .pmtiles estratto sull'Italia (`pmtiles extract`), letto dal file system nel pacchetto desktop con il protocollo pmtiles registrato in MapLibre — pacchetto `pmtiles`, BSD-3, compatibile con la 5.24 bloccata da D10 — e scaricamento opzionale, non obbligatorio. Attribuzione OpenStreetMap dovuta (ODbL). Da non fare: lo scaricamento in blocco delle tile CARTO lungo il percorso.

**Perché vale.** Chiude due rischi aperti e il caso offline con una mossa sola, e toglie l'ultima superficie del prodotto su cui non si decide nulla. Va promesso per quello che è: la mappa diventa offline, il calcolo di un itinerario nuovo no.

**Rispetto al piano.** Il piano nomina già Protomaps, due volte, ma come uno dei fornitori fra cui scegliere: docs/work-plan/rischi-e-note.md:11-13 («va sostituito con MapTiler, Carto o Protomaps, tutti con free tier adeguato») e :73-77 (R07), più D03 in 00-decisioni-tecniche.md:60-62. R01 è a priorità alta e ha già una scadenza scritta: «Da chiudere entro: Step 11» (rischi-e-note.md:15). Quindi «cambiare fornitore di tile» è a piano e non è un'idea. Resta nuova una distinzione sola, e non è banale: nel piano Protomaps compare come fornitore **ospitato**, cioè intercambiabile con MapTiler e CARTO, e in quella forma non risolve il caso che l'applicazione desktop del blocco 11 esiste per servire — dati offline su una mappa bianca. La variante «un file .pmtiles distribuito dentro il pacchetto» è l'unica delle tre che chiude R01, R07 e il caso offline con la stessa mossa. Il pezzo (b) dell'idea sul guscio installabile — scaricare le tile di CARTO lungo un corridoio attorno a VehicleRoute.geometry — non lo tengo come proposta autonoma: risponde alla stessa domanda scaricando in blocco tile altrui, che è precisamente il caso che le condizioni d'uso di CARTO disciplinano per primo e che R07 tiene aperto.

**Dove.** Blocco 11, insieme alla chiusura di R01 che quel blocco ha già in carico. Adesso vale solo la riga di precisazione in rischi-e-note.md, costo trascurabile, perché è l'unica cosa che rischia di andare perduta fra oggi e allora.

**Dipendenze.** Blocco 11, per la distribuzione del file. Prima non ha senso: su web il file va comunque servito da qualche parte, e allora vale la sostituzione di fornitore che R01 già prevede. Se lo Step 11 viene ridotto a condizionale (idea seguente), questa lo segue e resta ferma con lui.

**Rischi.** Il costo sta nel file, non nel codice: un'estrazione dell'Italia è dell'ordine delle centinaia di MB, va rigenerata e ridistribuita, e si intreccia con l'aggiornamento dell'applicazione. Lo stile Protomaps va riportato dentro la regola monocromatica di D12 e le due eccezioni dichiarate — la traccia in src/components/mapPalette.ts e la rampa dei grafici: è lavoro grafico vero, non una configurazione, e S4 vale anche lì. Nessun costo ricorrente.

**Evidenza.** src/components/MapView.tsx:13-16 (gli stili CARTO) e :70-75 (il costruttore che li riceve); docs/work-plan/rischi-e-note.md:7-15 (R01, priorità alta, «da chiudere entro Step 11») e :73-77 (R07, condizioni d'uso da verificare prima della distribuzione a terzi — non è scritto da nessuna parte che siano già violate); docs/work-plan/00-decisioni-tecniche.md:181-190 (D10, MapLibre 5.24).

### 49. Dexie Cloud come quarta strada nella valutazione dello Step 13

**S** · nuova

**Il problema.** La strada raccomandata lascia al progetto proprio le voci che nessuno scrive bene la prima volta — coda offline, conflitti, modalità ibrida, migrazione guidata — e il momento peggiore per scoprire un'alternativa è dopo averle scritte.

**La proposta.** Due pagine dentro lo Step 13, non una riga di codice: una strada D, Dexie Cloud, con i numeri verificati, e la decisione fra le quattro presa **prima** che il blocco 12 cominci. È un addon sopra al Dexie che c'è già, non un archivio diverso: porta sincronizzazione bidirezionale, coda offline e conflitti già dentro, e una condivisione per realm che corrisponde alla richiesta letterale del committente («condividi questa azienda con quell'account»). PowerSync ed ElectricSQL restano fuori dal confronto e va scritto perché: sincronizzano SQLite o PGlite e imporrebbero di sostituire Dexie, cioè la riscrittura che D04 esiste per evitare.

**Perché vale.** Cambia il costo di un blocco XL prima che venga speso. Lo Step 13 è per sua natura un documento di scelta: aggiungere una colonna al confronto è esattamente il lavoro che quel documento esiste per contenere, e costa poche ore contro un rifacimento.

**Rispetto al piano.** Lo Step 13 mette a confronto tre strade e basta — 13-account-e-condivisione.md:35-61: A Supabase, B backend proprio, C rimandare — e raccomanda la A (:63-69). Un grep su tutto docs/ e src/ dà zero occorrenze di «Dexie Cloud», PowerSync ed ElectricSQL. Le caselle che la strada A lascia in carico al progetto sono le più costose del piano intero e sono scritte due volte: 13-account-e-condivisione.md:80-82 (SupabaseRepository, selettore di modalità, migrazione guidata) e 12-cloud-login.md:32-36 (HttpRepository, coda delle modifiche offline, risoluzione dei conflitti). Nessun ADR le tocca. Una correzione all'evidenza originale: l'idea diceva «l'adozione comunque dopo il proprietario esplicito del blocco 8, come stabilito da D14» — quel vincolo **è caduto** con D23, ed è scritto in tre posti (13-account-e-condivisione.md:3, D14 con il suo riquadro «Superato da D23», RIPRENDI-QUI.md). Va tolto dalla proposta, non ripetuto.

**Dove.** Blocco 12, ma **scritta prima che il blocco 12 apra**: è l'unico momento in cui costa poche ore. Non ha alcuna ragione di anticipare i blocchi 3-9 e non ne blocca nessuno.

**Dipendenze.** Nessuna per scriverla. Va fatta quando il committente viene interpellato sullo Step 13, che è la decisione in sospeso già registrata in RIPRENDI-QUI.md, non prima: non c'è alcuna urgenza tecnica, e il blocco 12 è l'ultimo.

**Rischi.** Da mettere per iscritto nella valutazione, altrimenti la colonna in più è propaganda: costo ricorrente per utente oltre il piano gratuito, licenza self-host di alcune migliaia di euro una tantum come sola via d'uscita, e un fornitore piccolo con un prodotto solo — la licenza va contata come parte del rischio, non come piano di riserva teorico. Tre punti vanno verificati prima di scrivere, perché decidono da soli: se l'autenticazione copre davvero Google e Apple come chiede il committente (13-account-e-condivisione.md:9-11 e :26-29); quali vincoli impone sulla forma delle chiavi primarie, perché gli id esistenti potrebbero richiedere una migrazione; e **cosa** si sincronizza, dato che le geometrie dei percorsi riempiono in fretta un piano a spazio limitato. Nota che non risolve la casella della chiave ORS lato server (13:83 e 88-91): quella resta a carico comunque.

**Evidenza.** docs/work-plan/13-account-e-condivisione.md:35-61 (le tre strade), :63-69 (la raccomandazione), :73-84 (le dodici caselle della strada A); docs/work-plan/12-cloud-login.md:30-36 (coda offline e conflitti a carico del progetto); grep «Dexie Cloud|PowerSync|Electric» su docs/ e src/ → zero occorrenze.

### 50. Come si cattura la mappa per il PDF: decidere prima del blocco 10, perché una riga di MapView scade prima

**S** · coperta in parte · fusa da: Idea singola, ridotta a metà: «Decidere ora la libreria PDF e come si cattura la mappa, perché una riga di MapView scade prima».

**Il problema.** Chi arriva al blocco 10 trova due sole uscite, e una — appoggiarsi a un servizio di mappa statica esterno — consuma quota, viola H5 perché non passerebbe da src/services/cache.ts, e contraddice il local-first. Se ne accorge a lavoro iniziato, quando la correzione è una modifica trasversale con collaudo della mappa.

**La proposta.** Non un ADR: **due righe nello Step 10**, accanto alla casella della mappa statica, che fissino la scelta fra `preserveDrawingBuffer: true` sulla mappa principale e una mappa fuori schermo creata solo per l'esportazione, e che chiudano in anticipo la strada del servizio esterno nominandola come violazione di H5. La seconda opzione è da preferire se la misura su tablet dà fastidio, e ha il pregio che MapView non si tocca affatto.

**Perché vale.** Toglie dal percorso del blocco 10 una scoperta che lì costa una modifica trasversale, e chiude prima di nascere la tentazione della mappa statica esterna, che sarebbe una violazione di H5 presa per necessità e giustificata dopo.

**Rispetto al piano.** La metà «libreria PDF» è già disciplinata e non serve un ADR per dirlo: docs/regole-codice.md, «Cerca prima di creare, valuta prima di aggiungere una dipendenza», impone già di valutare affidabilità, manutenzione, compatibilità, **peso sul bundle** e licenza, e di non introdurla senza conferma esplicita dell'utente — cioè esattamente il confronto di pesi che l'idea proponeva come novità. E 10-export.md:50-55 ha già la nota di sequenza «il generatore va scritto una volta sola», che è il vincolo che conta. Resta nuova la metà tecnica, e non è nel piano né in nessuno dei 23 ADR: `new MlMap` in src/components/MapView.tsx:70-75 non passa `preserveDrawingBuffer` (zero occorrenze in tutto src/), quindi il canvas WebGL non conserva il fotogramma e una cattura con toDataURL() restituisce un'immagine vuota. Lo Step 10 chiede «PDF con mappa statica del percorso» (10-export.md:34) senza sapere che quella riga esiste.

**Dove.** La nota adesso, in coda allo Step 10, costo trascurabile. Il lavoro nel blocco 10. Non anticipa nulla e non blocca nessuno: l'unica ragione per scriverla oggi è che è una riga che nessuno ricorderà fra otto blocchi.

**Dipendenze.** Nessuna. La realizzazione sta nel blocco 10. Se si sceglie la mappa fuori schermo, la decisione resta puramente documentale e non tocca una riga di codice.

**Rischi.** `preserveDrawingBuffer` costa prestazioni su GPU deboli e va misurato su un tablet, non sul portatile di chi sviluppa: è il motivo per cui l'alternativa fuori schermo va tenuta aperta invece di essere esclusa. E la misura va fatta a scheda attiva: D13 dice che a scheda considerata nascosta MapLibre non disegna alcun fotogramma, quindi una prova di cattura fatta lì darebbe sempre il canvas vuoto per il motivo sbagliato — e si concluderebbe che serve preserveDrawingBuffer quando magari non serve.

**Evidenza.** src/components/MapView.tsx:70-75 (costruttore di MlMap: container, style, center, zoom, attributionControl — nessun preserveDrawingBuffer) e grep preserveDrawingBuffer su src/ → zero; docs/work-plan/10-export.md:33-35 (foglio di viaggio, PDF con mappa statica, riepilogo costi) e :50-55 (un generatore solo); grep su 00-decisioni-tecniche.md → nessun ADR sul PDF; docs/regole-codice.md «Cerca prima di creare, valuta prima di aggiungere una dipendenza»; docs/work-plan/00-decisioni-tecniche.md:266-296 (D13).

### 51. Anagrafica azienda da Partita IVA: nessuna fonte aperta, resta la validazione locale del formato

**S** · nuova

**Il problema.** In `CompanyFormDialog.tsx` l'utente digita a mano ragione sociale, Partita IVA, sede, email, telefono — nessun campo si precompila da nessuna fonte. Una Partita IVA sbagliata di una cifra si scopre solo quando qualcuno se ne accorge a occhio, magari alla prima fattura.

**La proposta.** Non un importatore — nessuna fonte lo permette (vedi Rischi). L'unico pezzo realistico è la validazione locale del formato: la Partita IVA italiana ha un carattere di controllo calcolabile (algoritmo di Luhn modificato su 11 cifre), verificabile in browser senza alcuna chiamata di rete. Un avviso «il numero non supera il controllo» — non «non esiste», solo «il formato è internamente incoerente» — cattura il refuso più comune a costo zero di rete e di quota.

**Perché vale.** È l'unico pezzo di questa idea che non dipende da una fonte esterna inesistente, e prende il tipo di errore che oggi passa inosservato fino alla prima fattura respinta.

**Rispetto al piano.** Nessuna casella lo copre: `vat` viene salvato senza validazione oltre la presenza della stringa.

**Dove.** Nessuna finestra che si chiude: si aggancia a `CompanyFormDialog.tsx` quando quel file viene toccato per altro motivo.

**Dipendenze.** Nessuna.

**Rischi.** Il controllo di formato non dice se la Partita IVA è attiva, cessata, o esiste davvero — solo che è internamente coerente: va comunicato come tale, non spacciato per una verifica. **La ricerca del 20 agosto 2026 ha verificato che nessuna fonte gratuita risolve il resto**: VIES (Commissione Europea), l'unico servizio gratuito e senza chiave, non ha intestazioni CORS (preflight 403) e non è chiamabile dal browser; il servizio dell'Agenzia delle Entrate ha lo stesso vincolo; il Registro Imprese/InfoCamere richiede accreditamento a pagamento; OpenCorporates ha una quota gratuita di 50 richieste al giorno **condivisa da tutta l'app**, insufficiente e fragile. Nessuna sarebbe comunque chiamabile senza un backend, che il progetto non ha (D04).

**Evidenza.** src/features/companies/CompanyFormDialog.tsx:32, :44, :85, :210-212 (`vat`, mai validato oltre la stringa non vuota); ricerca web del 20 agosto 2026 su VIES, Agenzia Entrate, Registro Imprese/InfoCamere, OpenCorporates — tutte verificate senza CORS o a pagamento.

### 52. Dati tecnici veicolo da targa o telaio: nessuna fonte aperta, resta la validazione locale del formato

**S** · nuova

**Il problema.** In `VehicleFormIdentity.tsx` e `VehicleFormTechnical.tsx` marca, modello, anno e — parzialmente, dal catalogo per tipologia generica, non dal mezzo specifico — dimensioni, massa e assi si digitano a mano. La targa stessa non ha alcuna verifica di formato: una lettera trascritta come cifra, o viceversa, entra senza avviso.

**La proposta.** Non un lookup — nessuna fonte lo permette (vedi Rischi). Due pezzi economici restano: **(1)** validazione locale del formato targa italiana (schema AA123BB per i veicoli standard, con le eccezioni note per rimorchi e mezzi storici) — un'espressione regolare, zero rete; **(2)** validazione locale del formato VIN/telaio (17 caratteri, alfabeto ISO 3779 senza I/O/Q; il carattere di controllo alla nona posizione è obbligatorio solo per il mercato nordamericano, quindi in Europa la validazione si ferma a lunghezza e alfabeto ammessi). Entrambi catturano refusi di trascrizione, non recuperano dati.

**Perché vale.** Come la voce 51: l'unico pezzo che non dipende da una fonte esterna inesistente, a costo di poche righe.

**Rispetto al piano.** Si aggancia alla voce 39 già in questo documento («I valori di catalogo sul mezzo sono indistinguibili da un dato confermato»): quella voce distingue un valore di catalogo da uno confermato, questa aggiunge solo che nemmeno un lookup esterno potrebbe mai confermarlo — non c'è una scorciatoia che la ricerca del 20 agosto abbia trovato e la voce 39 non sapesse già.

**Dove.** Nessuna finestra che si chiude: si aggancia a `VehicleFormIdentity.tsx` quando quel file viene toccato per altro motivo.

**Dipendenze.** Nessuna tecnica. Concettualmente legata alla voce 39.

**Rischi.** **La ricerca del 20 agosto 2026 ha verificato che nessuna fonte italiana o europea gratuita esiste** per marca, modello, dimensioni e massa a partire da targa o VIN. Il PRA non ha mai pubblicato un'API — richieste di sviluppatori rimaste inevase dal 2021 nelle sedi pubbliche dove se ne discute; NHTSA vPIC decodifica VIN solo per il mercato USA/Canada, irrilevante per DAF, MAN, Scania, Iveco europei; i decoder commerciali (Eurotax, Infocar) sono a pagamento e pensati per un backend con chiave segreta, incompatibili con un bundle client-side. Non è un errore di ricerca da correggere: il dato non è pubblicato in forma aperta per il mercato italiano/europeo.

**Evidenza.** src/features/vehicles/VehicleFormIdentity.tsx:46-52 (`plate`, nessuna validazione oltre l'uppercase) e :124-126 (`chassisNumber`, campo libero); voce 39 di questo documento; ricerca web del 20 agosto 2026 su PRA, NHTSA vPIC, Eurotax, Infocar.

### 53. Rischio meteo sul percorso pianificato

**M** · nuova

**Il problema.** Nessuna schermata segnala se il giorno di un viaggio pianificato porta neve, ghiaccio o vento forte sul percorso: l'unico modo per saperlo è che qualcuno lo controlli altrove.

**La proposta.** Un badge di rischio (nessuno, attenzione, avviso) sull'intestazione del viaggio o sulla tappa, calcolato dalle coordinate già presenti su `Stop`/`Trip` e dalla data del viaggio, tramite l'API meteo di Open-Meteo (open-meteo.com) — nessuna chiave, CORS confermato, quote generose (600 richieste al minuto, 10.000 al giorno). Il colore comunica uno stato ed è ammesso da S4/D12 con le sole utility `--warn`/`--danger`. Fuori portata: previsioni oltre l'orizzonte di 16 giorni dell'API, da mostrare come «non disponibile», mai come «sereno» per assenza di dato.

**Perché vale.** È l'unica fonte di tutta la ricerca del 20 agosto 2026 con CORS confermato e senza alcuna chiave — la sola genuinamente integrabile dal vivo in un'app client-side senza toccare l'architettura.

**Rispetto al piano.** Nessuna casella lo copre in nessuno dei 17 file di step: nessun riscontro per meteo/weather in `docs/` o `src/`.

**Dove.** Nessuna finestra che si chiude: non è un arricchimento che un blocco in corso attende, va portato al committente come domanda di priorità, non messo a piano di iniziativa.

**Dipendenze.** Nessuna tecnica. H5 si applica: la chiamata passa da `src/services/cache.ts` con un `CacheKind` nuovo, coordinate e data arrotondate al giorno come chiave.

**Rischi.** **Il livello gratuito di Open-Meteo è dichiarato per solo uso non commerciale**: Truck Track è un gestionale per flotte aziendali, va chiarito con il committente se il prodotto rientra in quel vincolo o serve il piano a pagamento, prima di scrivere una riga. Il beneficio è informativo, non sostituisce una verifica reale dell'autista, e va presentato come tale — lo stesso principio già usato per R05. Il lavoro vero non è la chiamata ma mappare le condizioni sui waypoint del percorso senza una chiamata per tappa.

**Evidenza.** ricerca web del 20 agosto 2026 su open-meteo.com (CORS, quote, licenza); `grep -rniE 'meteo|weather' docs/ src/` → nessun riscontro attinente; docs/work-plan/rischi-e-note.md R05 (precedente sull'avviso indicativo e non vincolante).

### 54. Dati ISTAT di comuni e province, tenuti in tasca per un campo che oggi non esiste

**S** · nuova

**Il problema.** Nessuna entità (`Depot`, `Place`, `Company`) ha un campo comune/provincia/regione separato: l'indirizzo è testo libero risolto per intero dal geocoding (ORS/Nominatim, D02). Non c'è oggi modo di raggruppare un report per provincia o regione, né di validare che un comune digitato esista davvero.

**La proposta.** Non implementare ora — non esiste il campo che ne beneficerebbe, ed è il tipo di superficie che D16 ha appena tolto con `Company.color`: un dato scritto prima di chi lo legge. Se in futuro nascesse un selettore di comune strutturato o un raggruppamento report per provincia, la fonte pulita è già verificata: ISTAT, Codici statistici delle unità amministrative territoriali (CSV, circa 7.900 righe, licenza CC BY 3.0 IT) — istat.it/classificazione/codici-dei-comuni-delle-province-e-delle-regioni/. **Il CAP non è nel dataset ISTAT** — Poste Italiane non lo rilascia come dato aperto — e le fonti alternative che lo includono hanno licenza indefinita o derivata algoritmicamente, non affidabili per un prodotto commerciale: se servisse un CAP, va chiesto come campo libero validato solo per formato, non importato da una fonte terza.

**Perché vale.** Evita che, il giorno in cui la domanda si ponesse davvero, qualcuno riparta da zero o scelga una fonte con licenza opaca sotto pressione di tempo.

**Rispetto al piano.** Nessuna casella lo tocca: nessuna entità ha un campo comune/provincia separato dall'indirizzo libero.

**Dove.** Nessuna finestra che si chiude — **è condizionata**, come il criterio già in uso nel README per le caselle fuori sequenza: entra solo se nasce un selettore comune strutturato o un raggruppamento report per provincia/regione. Fino ad allora resta qui.

**Dipendenze.** Nessuna oggi. Se la condizione si avvera, l'uso corretto è a build-time (scarico una tantum, incluso nel bundle), non una chiamata a runtime: il CORS non sarebbe nemmeno il vincolo rilevante.

**Rischi.** Il rischio vero è l'opposto delle altre voci di questa ricerca: aggiungere il dato prima che esista chi lo legge, invece che verificarne l'assenza di una fonte. Va tenuto in tasca, non scritto.

**Evidenza.** src/entities/types.ts (nessun campo comune/provincia su `Depot`, `Place`, `Company`); ricerca web del 20 agosto 2026 su ISTAT, comuni-json, GeoNames, licenze a confronto; 00-decisioni-tecniche.md D16 (`Company.color`, il precedente sul campo scritto e mai letto).
