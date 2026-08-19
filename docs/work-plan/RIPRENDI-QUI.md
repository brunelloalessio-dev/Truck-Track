# Riprendi qui

Punto di ripartenza per una nuova sessione. Va aggiornato alla fine di ogni sessione di
lavoro, così la successiva non deve ricostruire il contesto.

**Ultimo aggiornamento:** 19 agosto 2026 · **Blocco 6 bis chiuso** (il pianificatore su schermo
stretto, e con lui tutto lo Step 16) · **un ADR nuovo, [D35](00-decisioni-tecniche.md)**

---

## Dove siamo

Demo funzionante e verificata nel browser, su `https://github.com/brunelloalessio-dev/Truck-Track`,
ramo `main`. Aziende, flotta, cruscotto del mezzo, pianificazione percorsi su mappa con ricerca
indirizzi, ottimizzazione dell'ordine delle tappe, calcolo costi, report su otto mesi di dati
dimostrativi, backup JSON. **Da oggi si usa su telefono e su tablet senza eccezioni**: il
pianificatore era l'ultima schermata che non si poteva, ed era rimasto indietro apposta.

**Sotto `desktop` il pianificatore mostra un pannello per volta**, elenco oppure mappa, con due
linguette. La soglia è una somma e non un gusto: 380 px di elenco, 380 di mappa leggibile e 228 di
barra laterale fanno 1.008. Sotto quella cifra la mappa non si stringeva, spariva — **0 px a 375** e
160 a 768 — e `main` sbordava di 413 px.

**Il riepilogo del viaggio è una riga che si apre.** In verticale era il problema vero e cresceva da
solo, una riga per mezzo: su una finestra alta 720 px con tre mezzi occupava **411 px** e all'elenco
delle tappe ne restavano **86**. Ora si vede sempre il totale con le pastiglie che lo qualificano, e
il dettaglio si va a cercare — il costo per mezzo non si perde comunque, perché sta già
sull'intestazione di ogni gruppo dell'elenco.

**La cosa che vale oltre questo blocco: `touch:min-w-11` sostituisce il `min-width: auto`.** È la
regola che impedisce a un elemento flessibile di scendere sotto il proprio contenuto, e il bersaglio
toccabile di [D19](00-decisioni-tecniche.md) gliela toglieva: dentro una riga piena il pulsante si
stringeva a 44 px e la sua etichetta veniva **dipinta sopra i vicini**. Era la causa **unica** dei
tre sbordi censiti — 119 px nel pianificatore, 26 sul promemoria di backup in ogni pagina, 6 su
«Svuota cache». Adesso `Button` porta `shrink-0`.

**A lavoro finito il committente ha chiesto un giro su tutte le schermate a 375 px**, e ne sono
uscite altre nove correzioni, tutte di informazione che si perdeva: la targa che spariva sotto
`tablet:`, il grafico dei costi che mostrava «4k €» al posto di 14.000, due filtri che leggevano
entrambi «Tutt», le tessere numeriche che a 1024 px dipingevano il numero fuori dalla propria scheda.

Che cosa avevano chiuso i blocchi precedenti sta più in basso, sotto «Storia».

L'avanzamento puntuale è in [README.md](README.md), la sequenza di lavoro pure.

| Comando                | Esito, il 19 agosto 2026                                                                                                                                                                                                                              |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run build`        | verde                                                                                                                                                                                                                                                 |
| `npx vitest run`       | **268 test verdi su 17 file**, invariati: il blocco 6 bis non tocca nessuna funzione di dominio                                                                                                                                                       |
| `npm run lint`         | **16 avvisi e un errore**, e l'errore è **preesistente**: `src/services/assignment.ts:148`, `no-useless-spread`, entrato con il blocco 6 e non toccato qui                                                                                            |
| `npm run format:check` | verde                                                                                                                                                                                                                                                 |
| Verifica nel browser   | undici schermate a 375×812, 375×667, 768×1024, 1024×768 e 1280×900: **sbordo zero** su `main`, sul documento e su ogni elemento, e **nessun bersaglio** sotto i 44 px sotto `touch:` né sotto i 24 con il mouse, fuori dalle due eccezioni dichiarate |

## La prossima cosa da fare

**Blocco 6 ter — riordino del piano e strumenti di progetto.** Il prompt pronto da incollare è in
fondo a questo documento.

Non è lavoro sul prodotto, ed è il motivo per cui viene adesso. Sono **sette blocchi chiusi in due
giorni** e il piano è cresciuto per aggiunte: contatori corretti tre volte, caselle nate durante il
lavoro, trentacinque ADR che si rimandano a vicenda, un documento di ripartenza da seicento righe che
porta la storia di ogni blocco. Nessuno l'ha mai riletto per intero. Il blocco 7 è lavoro ampio e
merita di partire da un piano riordinato.

**La seconda metà è il metodo**, chiesta dal committente: mettere nel repository — versionato, non
nella memoria dell'agente — ciò che rende ripetibile questo modo di lavorare. Oggi il metodo esiste
ma è tutto scritto a parole: le misure nel browser si riscrivono a mano ogni volta, `supervisor` e
`critic` sono descritti in una tabella di soglie, l'hook copre quattro guardrail su sei.

## Che cosa ha chiuso il blocco 6 bis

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

## Storia: che cosa ha chiuso il blocco 6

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

## Storia: che cosa ha chiuso il blocco 5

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

## Storia: che cosa ha chiuso il blocco 4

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

## Storia: che cosa ha chiuso il blocco 3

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

## La domanda del committente sul percorso che segue le strade

Posta il 19 agosto 2026 a blocco 3 chiuso, e la risposta misurata è **sì, è già costruito**:
`calculateRoute` interroga OpenRouteService e passa al profilo `driving-hgv` i vincoli veri del mezzo.
**Serve la chiave gratuita**, in Impostazioni → «Servizio di calcolo itinerari»; senza, la linea retta
è il ripiego dichiarato di `src/services/routing.ts`.

**Tre cose però mancano davvero, e sono diventate caselle** dello
[Step 06](06-pianificazione-percorso.md): la pastiglia «Stima» del pianificatore non porta alla
chiave, il ripiego appiattisce cause che vogliono risposte diverse — «per questo mezzo non esiste un
itinerario» è informazione di dominio, non un guasto — e **chi inserisce la chiave non riottiene i
percorsi già salvati**, perché `isStale` guarda solo le tappe. Su un viaggio singolo basta premere
«Calcola itinerario»; sullo storico serve un ricalcolo di massa, che costa quota ed è blocco 6.

**Una quarta cosa è stata chiusa dal blocco 4:** le **tratte** che il client di routing calcolava e
poi buttava. `VehicleRoute.legs` esiste, `routeRepo.save` lo scrive, e ogni percorso calcolato da
oggi le conserva. Al riepilogo per tratta resta il solo componente — e nessuna migrazione davanti,
perché quella premessa era sbagliata: vedi [D32](00-decisioni-tecniche.md).

## Cose da sapere prima di toccare il codice

- **Regole vincolanti:** `CLAUDE.md` alla radice. Un componente per file, massimo 350 righe, niente
  `any`, la UI non importa mai Dexie direttamente, ogni chiamata esterna passa da
  `src/services/cache.ts`, due sole soglie responsive (`tablet:`, `desktop:`) più `touch:`.
- **Nuovo da oggi, dal blocco 6 bis:**
  1. **Un controllo con un `min-width` esplicito non si stringe da solo: vuole `shrink-0`.**
     `touch:min-w-11` **sostituisce** il `min-width: auto` che tiene un elemento flessibile largo
     quanto il proprio contenuto, quindi dentro una riga piena il pulsante si schiaccia a 44 px e la
     sua etichetta viene dipinta sopra i vicini. `Button` porta ora `shrink-0`; chi scrive un
     controllo che non passa da `Button` ci pensi, e dove il gruppo non ci sta **si va a capo** —
     [D35](00-decisioni-tecniche.md).
  2. **Sotto `desktop` il pianificatore mostra un pannello per volta**, e i due pannelli restano
     **montati**: si nasconde quello che non si guarda. Smontare `MapView` distruggerebbe l'istanza
     di MapLibre a ogni scambio.
  3. **Un contenitore a cui una libreria aggiunge classi non può ricevere una `className` che
     varia**: React riscrive l'attributo `class` e cancella ciò che la libreria ci aveva messo. È
     costato il canvas della mappa disegnato sopra l'intestazione, misurato.
  4. **Una regola che deve valere su un elemento disegnato da una libreria** si scrive in
     `src/index.css` dentro `@variant touch { … }`, così la soglia resta dichiarata in un posto solo.
- **Restano vive dal blocco 6:**
  1. **Chi sceglie fra due mezzi guarda il €/km; chi decide se aprire un giro guarda il costo
     intero.** `costPerKm` lascia fuori costo fisso e autista, ed è giusto così — ma sono le due voci
     che si pagano una volta per mezzo impiegato. La ripartizione confronta il costo del giro **con**
     e **senza** la tappa: `marginalCost` di `src/services/assignmentRun.ts`
     — [D34](00-decisioni-tecniche.md).
  2. **Un'assegnazione non si invalida, si riverifica.** `checkAssignment` di
     `src/services/assignmentCheck.ts` ricalcola i vincoli contro le tappe di adesso, e chi aggiunge
     un vincolo lo aggiunge in `assignmentConstraints.ts` — il file che la ripartizione e la
     riverifica condividono per non dire due cose diverse della stessa tappa.
  3. **`Stop.assignedVehicleId` assente vuol dire due cose diverse**, e la regola sta solo in
     `effectiveVehicleId`: con **un** mezzo significa quel mezzo, con **più** mezzi «non assegnata».
     Si spegne con `implicitSingleVehicle: false` dove «nessun mezzo» è una scelta appena fatta.
- **Restano vive dal blocco 5:**
  1. **Il costo di un viaggio si calcola alla data del viaggio.** `computeCost` riceve `date`,
     `rates` (le tariffe dell'azienda) e `fuelPrices` (il suo storico): il prezzo lo sceglie
     `priceAt` di `src/services/fuelPrices.ts`. Chi aggiunge un chiamante gli passa la data del
     viaggio, non «oggi» — [D33](00-decisioni-tecniche.md).
  2. **Il ripiego di `priceAt` è la parte che si sbaglia**: un viaggio più vecchio di tutto lo
     storico prende il prezzo **più vecchio conosciuto**. Non è un caso limite, è la strada normale
     subito dopo la migrazione, ed è ciò che ha tenuto fermi i consuntivi già chiusi.
  3. **Se cambiando azienda la risposta cambia, non va in `Settings`.** Quella riga è una sola per
     tutte: oggi ci restano `currency`, `theme` e `activeCompanyId`. I costi stanno in
     `companySettings` e `fuelPrices`, e `companyRepo.create` li scrive in transazione.
  4. **«Ibrido» non è un carburante.** `FuelType` è ciò che si compra e ha un prezzo; come il mezzo
     si muove lo dice `Powertrain`. `CostBreakdown.fuelLiters` sono **solo litri**, i kWh stanno in
     `energyKwh`, e il costo dei due resta una voce sola.
  5. **Un campo numerico facoltativo passa da `blankableNumber`**, in
     `src/features/vehicles/`: `Number(null)` vale zero, e un campo mai toccato arriva a
     `setValueAs` come `null`, non come stringa vuota.
  6. **Si filtra dove una cosa si sceglie, non dove si conta.** Gli hook che leggono anagrafiche
     archiviabili nascondono gli archiviati per impostazione predefinita; report, riepiloghi,
     registro e conteggi chiedono `includeArchived: true`. Non è stile: al valore predefinito,
     archiviare un mezzo toglieva 4.585 € da otto mesi di consuntivo. [D32](00-decisioni-tecniche.md).
  7. **Un menu di scelta tiene dentro il valore già selezionato anche se archiviato**, o cade sul
     vuoto e lo scrive in archivio al primo salvataggio. La regola è `src/lib/archivable.ts`.
  8. **Le decisioni di una migrazione stanno in funzioni pure**, condivise fra l'`upgrade()` di Dexie
     e il passo del backup: `src/db/maintenanceMigration.ts` e `src/db/pricingMigration.ts` sono i
     due modelli da seguire. Due copie divergono al primo campo, e a scoprirlo è chi reimporta un
     backup.
  9. **Un tipo nuovo di voce del registro dichiara a quali specie di intestatario appartiene**, in
     `src/entities/maintenanceTypes.ts`. Non è una regola di form: decide form, filtri e validazione
     insieme, e un controllo di compilazione impedisce di aggiungerne uno senza descriverlo.
- **Restano vive dal blocco 3:**
  1. **La versione del file di backup e quella di Dexie sono due numeri diversi**, e da oggi sono
     **3 e 4**. Chi aggiunge una tabella al backup aggiunge un passo alla catena in
     `src/db/backupUpgrades.ts`, e c'è un test che diventa rosso se se ne dimentica. Chi cambia gli
     **indici** tocca `db.version(n)`, che è un'altra cosa. [D31](00-decisioni-tecniche.md).
  2. **Per cancellare un campo si passa `undefined` esplicito** a `Table.update`, non si omette la
     chiave. In **creazione** invece `undefined` non cancella niente: lascia solo una chiave ambigua,
     e i repository della manutenzione la tolgono.
  3. **`clock()` e `parseClock()`** di `src/lib/format.ts` sono le due metà della conversione fra
     "HH:MM" e i minuti dalla mezzanotte. Non se ne scrive una terza dentro un componente.
- **Le due regole del blocco 2 bis restano vive:**
  1. **Ciò che non deve finire nel backup non sta nelle tabelle Dexie**, ma dietro
     `src/lib/localValue.ts`.
  2. **Un errore che l'utente deve vedere passa da `showError`**, e le scritture che partono senza
     essere attese si chiudono con `.catch(reportFailure('…'))`. Esiste un gestore di
     `unhandledrejection`: una promessa rifiutata e dimenticata diventa una notifica generica in
     faccia all'utente, che è peggio di un messaggio scritto bene.
- **La chiave OpenRouteService è opzionale** e **non vive in `Settings`**: si legge con
  `useOrsApiKey()` e si ripulisce con `apiKeyForRequests()`. Senza chiave l'applicazione stima le
  distanze in linea d'aria e usa Nominatim.
- **Si scrive prima il telefono.** La classe senza prefisso è il caso stretto; `tablet:` e
  `desktop:` allargano.
- **Un campo o un pulsante non dichiara la propria altezza:** la prende da `CONTROL_CLASS` o da
  `Button`. Le righe di elenco e di navigazione stanno a `h-9` e non sono controlli — è
  [D30](00-decisioni-tecniche.md).
- **Niente memoria dell'agente su questo progetto.** Tutto ciò che deve sopravvivere alla sessione va
  scritto in un file Markdown nel repository.
- **MapLibre è bloccato alla 5.24**, non aggiornare alla 6: vedi [D10](00-decisioni-tecniche.md).
- **Se qualcosa sembra non muoversi o non reagire nel browser automatico**, leggi
  [D13](00-decisioni-tecniche.md) prima di sospettare il codice. Se ne è aggiunta una **sesta**
  conseguenza il 19 agosto: **il menu a tendina di un `<select>` nativo non si apre**, quindi una
  scelta si verifica impostando il valore e lasciando partire l'evento, non cliccando.
- **La porta del server di sviluppo si può imporre con `PORT`**, e `.claude/launch.json` ha
  `autoPort`. Serve quando due sessioni girano insieme sulla stessa cartella: senza, la seconda non
  ha una porta libera e non può verificare niente nel browser.
- **Prettier è configurato sui numeri del progetto**, non sui valori predefiniti. Non rilanciare la
  riformattazione globale e non cambiare le impostazioni senza rileggere
  [D17](00-decisioni-tecniche.md).

## Debiti tecnici aperti, in ordine di urgenza

Il primo della lista precedente è chiuso dal blocco 6: **`assignStopsToVehicles` ha un chiamante**, i
vincoli sono tre su tre e la funzione obiettivo è in euro interi.

1. **Chi inserisce la chiave di OpenRouteService non riottiene i percorsi già stimati**, quindi lo
   storico resta in linea d'aria e con lui ogni costo che ci poggia sopra — Step 06.
2. **La ripartizione non conosce finestre orarie né durata del turno**, e la schermata lo dichiara.
   È il motivo per cui una ripartizione può concentrare tutto su un mezzo solo: senza un limite di
   turno, il costo minimo è quasi sempre quello — Step 07, [D34](00-decisioni-tecniche.md).
3. **`useVehicleStats` non conta i tempi di servizio**, mentre `vehicleUsage` dei report sì: lo
   stesso mezzo mostra 15.618 € nella propria scheda e 16.031 € nella tabella di confronto.
   **Preesistente al blocco 5** e fuori dal suo perimetro — la riga era già così — ma va deciso: o la
   scheda del mezzo somma le soste, o la differenza si dichiara a schermo. È del blocco 7, con la
   scheda del mezzo.
4. **Il `set-state-in-effect` dei dialoghi**: sette componenti riempiono lo stato del form dentro un
   effetto all'apertura, e il linter lo segnala su tutti. È uno schema solo e coerente, non sette
   difetti diversi; se un giorno si cambia, si cambia in blocco — la strada è rimontare il dialogo
   con `key` invece di riempirlo.
5. **`src/app/data.ts` interroga Dexie direttamente** in tredici punti: è la violazione H4 censita da
   [D15](00-decisioni-tecniche.md). I due hook aggiunti dal blocco 5 passano dai repository e non ne
   hanno aggiunte, come i dodici del blocco 4.
6. **Un errore di lint, uno solo**: `src/services/assignment.ts:148`, `no-useless-spread`, entrato
   con il blocco 6. È una riga, e `npm run lint` non torna verde finché c'è.
7. **La mappa nasce dentro un `display: none`** da quando il pianificatore alterna i pannelli. In
   Chromium è misurato che funziona; **su WebKit non è verificato**, e va provato su un iPhone vero —
   [D35](00-decisioni-tecniche.md).

## Decisioni prese

**Il 18 agosto**, in [D23](00-decisioni-tecniche.md): le due scadenze spariscono da `Vehicle` con
migrazione; il garage personale è un titolare come l'azienda, e il proprietario polimorfo dello
Step 15 è cancellato.

**Il 19 agosto, nove decisioni del committente** in [D24](00-decisioni-tecniche.md),
[D25](00-decisioni-tecniche.md), [D26](00-decisioni-tecniche.md) e
[D27](00-decisioni-tecniche.md). In sintesi:

- **Il carico** (D24): i bancali si contano come terza dimensione **opzionale** — **fatti dal blocco
  3** — e il vincolo si applica solo quando entrambi i lati hanno il dato; il ritiro non si modella,
  da cui il controllo di capacità cumulativo **è corretto**, e ora il codice lo dice; motrice e
  rimorchio sono un mezzo solo. Una tappa con bancali su un mezzo che non li dichiara **si assegna e
  si segnala**: il vincolo e il terzo canale di `AssignmentResult` sono **attuati dal blocco 6**, e
  la segnalazione arriva fino alla schermata.
- **Le scadenze** (D25): entra nel registro tutto ciò che condiziona la possibilità di far circolare
  il mezzo, **patente e CQC di chi guida comprese**; le scadenze prendono un intestatario di tre
  specie, e nasce una rubrica minima degli autisti — `Vehicle.driverName` diventa `driverId`.
- **L'archiviazione** (D26): mezzi, sedi e luoghi si archiviano con `archivedAt`, non si cancellano
  quando lo storico li cita.
- **Il futuro del database** (D27): non si sceglie. **Electron non si anticipa.** I dati personali
  restano nel backup e l'esportazione lo dichiara.

**Il 19 agosto, una decisione in più del committente**, presa prima che il blocco 4 cominciasse:
sulle **tratte (`legs`)** e sul motivo del ripiego di `VehicleRoute` — vedi
[D32](00-decisioni-tecniche.md). `legs` è entrato, il motivo del ripiego no, e lungo la strada è stata
**corretta la premessa** con cui la domanda era stata posta: nessuno dei due richiedeva una
migrazione dedicata.

**Il 19 agosto, due decisioni del committente prima del blocco 5**, in
[D33](00-decisioni-tecniche.md): il costo di usura ricavato dal registro **si affianca** a
`costPerKmExtra` invece di sostituirlo — un mezzo con le spese registrate a metà risulterebbe più
economico di uno per cui nessuno ha registrato niente — e nel conto entrano **tutte le voci
intestate al mezzo**, assicurazione, bollo e revisione comprese. Patenti, CQC e voci dell'azienda no.

**A valle dei blocchi**, in [D28](00-decisioni-tecniche.md), [D29](00-decisioni-tecniche.md),
[D30](00-decisioni-tecniche.md), [D31](00-decisioni-tecniche.md),
[D32](00-decisioni-tecniche.md) e [D33](00-decisioni-tecniche.md): le scelte di implementazione con i
loro limiti dichiarati. D31 è del blocco 3 e riguarda le due versioni e la catena; **D32 è del blocco
4**: la regola della cadenza, la data che per le persone si chiede invece di calcolarsi, il filtro
sugli archiviati, e l'odometro in chilometri come eccezione dichiarata a S1. **D33 è del blocco 5**:
la data di validità del prezzo con il suo ripiego, la separazione di `Settings`, `Powertrain`
separato da `FuelType`, e i 100 km di riferimento dell'ottimizzatore.

**Il 19 agosto, scrivendo il blocco 6**, in [D34](00-decisioni-tecniche.md) — sono scelte tecniche,
non domande al committente, e due nascono da una misura che ha smentito la lettura del codice:

- **La funzione obiettivo è il costo intero, non il €/km.** Il €/km lascia fuori costo fisso e
  autista, cioè le due voci che si pagano una volta per mezzo impiegato: con quelle fuori, aprire un
  giro nuovo sembrava gratis.
- **La costruzione greedy da sola non basta**, e la passata di miglioramento fra i giri vale il 20%
  su un viaggio dimostrativo.
- **Un'assegnazione non si invalida, si riverifica**: non ha una fotografia con cui confrontarsi come
  ce l'ha un percorso.
- **I mezzi si distinguono per lettera e peso del tratto, non per colore** — la casella dello Step 07
  chiedeva una tinta per mezzo, e D12 riserva il colore agli stati.
- **Il blocco di una tappa vive nella bozza, non in archivio**: è un'istruzione data a un calcolo,
  non una proprietà della tappa.

## Decisioni che aspettano ancora il committente

- **La domanda di [D27](00-decisioni-tecniche.md), che è la più importante di tutte:** _chi installa
  il programma e chi lo apre da un link devono vedere gli stessi dati?_ Da lì dipendono Electron,
  SQLite, la copia remota e lo Step 12.
- **Step 13:** se e quando introdurre account e aziende condivise. La raccomandazione era Supabase, e
  va **riletta contro i vincoli di D27** invece che presa com'è.
- **Step 15:** le voci di costo attive su un viaggio personale, e il profilo di percorso per i
  motocicli.
- **Step 17: chiusa.** Il committente ha deciso il 19 agosto che la manutenzione registrata **si
  affianca** a `costPerKmExtra` come confronto, e che nel conto entrano tutte le voci intestate al
  mezzo — [D33](00-decisioni-tecniche.md). L'indicatore è nella scheda del mezzo. Da qui dipende
  **17B**, i report della manutenzione del blocco 8: hanno un numero già definito da riusare.
- **Step 08, e resta aperta:** se le voci di costo si possano **sovrascrivere a consuntivo** con il
  valore reale, e con esse il confronto preventivo/consuntivo. Sono la stessa cosa vista da due lati,
  richiedono un modello del consuntivo e non un campo, e valgono da sole quanto il blocco 5.
- **Step 06:** il **motivo del ripiego** su `VehicleRoute` resta da fare, ma non è più una domanda di
  migrazione — è una casella di implementazione, e la sua parte difficile è distinguere le cause
  dentro `calculateRoute`. La domanda sulle tratte è **chiusa**: `legs` è entrato con il blocco 4.
- **Step 06:** se il riordino delle tappe a trascinamento serva davvero. La domanda è più tiepida di
  ieri: il riordino a frecce funziona, è accessibile da tastiera, e ora che la tappa ha una scheda
  propria il trascinamento è meno centrale di quanto sembrasse.
- ~~**Step 16:** i tre sbordi preesistenti.~~ **Chiusa dal blocco 6 bis**, e la risposta è stata più
  semplice di come la domanda era posta: il profilo comune non era `CardHeader`, era `touch:min-w-11`
  che toglie il `min-width: auto` a ogni pulsante. Due li ha chiusi `shrink-0` su `Button`, il terzo
  è rientrato perché non era un difetto — [D35](00-decisioni-tecniche.md).

## C'è un documento di proposte non ancora valutate

[proposte-da-valutare.md](proposte-da-valutare.md) contiene **cinquanta voci** prodotte da
un'analisi multiagente il 19 agosto, verificate contro il codice, con l'evidenza `file:riga` per
ciascuna. **Non sono piano**: sono materiale da cui il committente sceglie. Il blocco 2 bis ne ha
chiuse sei — 1, 8, 9, 10, 32, 33 — e metà della 31; il **blocco 3** ne ha chiuse altre tre — la 3, la
4 e la 5; il **blocco 4** le voci **6 e 7**, che avevano una finestra che si è chiusa con lui. Restano segnate «chiusa» in elenco invece di sparire, perché il numero è l'identificativo
con cui le sezioni si citano a vicenda.

Chi apre una sessione nuova non deve leggerlo tutto: serve quando ci si chiede «questa cosa l'ha già
notata qualcuno?».

---

---

## Prompt per la prossima sessione

Da incollare così com'è in una sessione nuova.

---

Progetto Truck Track. Oggi si fa il **blocco 6 ter**, e solo quello: **riordinare il piano di lavoro
e mettere nel repository gli strumenti che rendono ripetibile il metodo**. Non è lavoro sul prodotto,
e non si scrive nemmeno una riga di `src/` se non per correggere qualcosa che il riordino dimostra
essere sbagliato. Lavora fino in fondo senza chiedermi il permesso a ogni passo: fermati solo se una
decisione cambia davvero il piano.

## Leggi prima, e leggi tutto

Questo blocco ha un vincolo che gli altri non avevano: **va letto tutto prima di toccare qualcosa.**
È esattamente ciò che nei sette blocchi precedenti non è mai successo.

`CLAUDE.md` alla radice, `docs/regole-codice.md`, e poi **ogni** file di `docs/work-plan/` — sono
ventidue, README compreso, più i trentacinque ADR di `00-decisioni-tecniche.md` e le seicento righe
di `RIPRENDI-QUI.md`. Guarda anche `.claude/`: gli agenti `supervisor` e `critic`, l'hook
`guardrails.mjs`, e che cosa c'è già di configurato.

## Perché questo blocco viene ora

**Sette blocchi chiusi in due giorni.** Il piano è cresciuto per aggiunte: contatori corretti tre
volte, caselle nate durante il lavoro e mai riordinate, ADR che si rimandano a vicenda, un documento
di ripartenza che porta la storia di ogni blocco e non finisce mai. Nessuno l'ha mai riletto per
intero, e il blocco 7 — anagrafiche e cruscotti — è lavoro ampio: merita di partire da un piano
pulito, non da uno stratificato.

E c'è la seconda metà, che è la ragione vera: **il metodo di questo progetto funziona e non è scritto
da nessuna parte in forma eseguibile.** Ogni sessione riscrive a mano lo stesso frammento per
misurare lo sbordo nel browser, ricostruisce lo stesso elenco di controlli prima di chiudere, rilegge
la stessa tabella di soglie per decidere quando invocare il `critic`. Funziona perché il documento è
buono, non perché lo strumento esista.

## Che cosa comprende — prima metà: il piano

1. **Rileggi ogni casella contro il codice**, come fu fatto il 18 agosto e registrato in
   [D14](docs/work-plan/00-decisioni-tecniche.md). I contatori dicono «quante caselle sono davvero
   chiuse»: verifica che sia ancora vero dopo sette blocchi, e correggi i segni che non tornano.
   **Ogni verdetto che ribalta un segno va controverificato** — è il metodo di D14, ed è quello che
   ha impedito ai contatori di mentire.
2. **Riordina la sequenza dei blocchi rimanenti** — 7, 8, 9, 10, 11, 12 — con il criterio che il
   piano usa da sempre e con nessun altro: **togliere lavoro doppio**. Non «raggruppare per affinità»,
   non «prima le cose facili». Ogni spostamento risponde alla domanda _che cosa verrebbe fatto due
   volte se lasciassimo l'ordine di prima?_, e va scritto in D14 con la sua prova.
3. **Togli il doppio dai documenti.** Ci sono misure citate in tre posti che oggi divergono, storie
   di blocchi raccontate due volte, ADR che ripetono ciò che sta in `CLAUDE.md`. Decidi **dove vive
   ciascuna cosa** e lascia un rimando negli altri posti, invece di due copie che si allontanano.
4. **`RIPRENDI-QUI.md` è cresciuto oltre la sua funzione**: è il punto di ripartenza di una sessione,
   e porta la storia di sette blocchi. Decidi che cosa serve davvero a chi riparte e dove va il
   resto — un `docs/work-plan/storia.md`, o dentro i file degli step. La regola da rispettare è
   quella di `CLAUDE.md`: **niente memoria dell'agente, tutto in file Markdown versionati**.
5. **Registra in un ADR nuovo** che cosa hai riordinato e perché, con lo stesso taglio degli altri: la
   scelta e il motivo, non solo la scelta.

## Che cosa comprende — seconda metà: gli strumenti, dentro il repository

**Il vincolo è assoluto e viene dal committente: niente deve vivere nella memoria dell'agente né in
questo account.** Tutto sta in file dentro il repository, versionati in git, utili a chiunque —
persona o agente — apra questo progetto domani. È la stessa regola che `CLAUDE.md` già impone alla
documentazione, applicata agli strumenti.

Valuta — e implementa ciò che ha un ritorno vero, non tutto ciò che è possibile:

- **Skill di progetto in `.claude/skills/`.** Le candidate escono dal lavoro fatto, non
  dall'immaginazione: il giro di misura nel browser che ogni blocco riscrive da capo (sbordo secondo
  D22 su ogni contenitore che scorre, sbordo dipinto su ogni elemento, bersagli sotto misura alle
  cinque larghezze); la chiusura di un blocco, che è sempre la stessa sequenza — contatori, stato
  globale, ADR, `RIPRENDI-QUI.md`, prompt del blocco dopo; l'apertura di un blocco, che è sempre lo
  stesso ordine di letture. **Una skill che duplica ciò che il modello già fa bene è peso morto**:
  scrivila solo se toglie un lavoro che si è dovuto rifare a mano più di una volta, e dillo nel file.
- **L'hook `guardrails.mjs` copre H1, H4, H5 e H6.** H2 e H3 sono lasciati al `critic` perché come
  espressioni regolari darebbero falsi positivi — ma **H3 è un conteggio di righe**, non una regola
  ambigua. Verifica se sia davvero il caso di lasciarlo fuori, e se lo è, scrivi perché.
- **Un frammento di misura versionato** invece che riscritto ogni volta. Deve stare dove lo si trova:
  `scripts/`, oppure dentro la skill che lo usa.
- **`supervisor` e `critic` funzionano** — in questo blocco il supervisor ha corretto tre cose del
  piano e il critic ne ha trovate due nel codice. Guarda se le loro istruzioni hanno imparato
  qualcosa in sette blocchi che vale la pena scriverci dentro.

**Misura anche qui.** «Questo strumento serve» è un'affermazione verificabile: conta quante volte
negli ultimi sette blocchi si è rifatta a mano la cosa che vuoi automatizzare. Se la risposta è una,
non serve.

## Che cosa NON comprende, ed è deliberato

Nessuna funzionalità nuova. Nessuna schermata. Il blocco 7 — anagrafiche e cruscotti — **non si
inizia**, e i suoi tre numeri sono già misurati e scritti nel `README.md`: `depotRepo` ha zero
chiamanti in scrittura, `useVehicleStats` e `vehicleUsage` danno 15.618 € contro 16.031 € per lo
stesso mezzo, e il costo reale al km ricavato dal registro va **affiancato** a `costPerKmExtra`.
Niente memoria dell'agente, per nessun motivo.

## Quattro cose verificate che ti risparmiano un giro

1. **I contatori sono già stati rifatti una volta**, il 18 agosto, e il metodo è in D14: verifica
   ogni casella contro il codice e controverifica ogni verdetto che ribalta un segno. Non ripartire
   da zero, riparti da lì.
2. **`npm run lint` esce con un errore preesistente**: `src/services/assignment.ts:148`,
   `no-useless-spread`, entrato con il blocco 6. È l'unico, ed è una riga.
3. **Prettier passa su tutto**, documenti compresi, e le impostazioni non si cambiano senza rileggere
   D17. Dopo aver toccato un file Markdown, `npx prettier --write` su quel file.
4. **La numerazione dei blocchi non si rinumera**, e il motivo è scritto nel `README.md`: «6 ter»
   segue la convenzione di «2 bis» e «6 bis». Rinumerare costerebbe la riscrittura di ogni
   riferimento «blocco N» sparso in ventidue step e trentacinque ADR, e ogni riferimento non
   aggiornato diventerebbe un rimando sbagliato in silenzio.

## Disciplina

Il `supervisor` sul piano prima di scrivere, se tocchi più di 3 file — e qui li toccherai quasi tutti,
quindi va invocato. Il `critic` a fine lavoro su ciò che hai scritto in `.claude/` e in `scripts/`.

**Misura, non dedurre**, vale anche su un blocco che non tocca il prodotto: «questa casella è chiusa»
si verifica contro il codice, «questo strumento serve» si verifica contando le volte che è servito.

## Cosa NON rifare

I blocchi 1, 2, 2 bis, 3, 4, 5, 6 e 6 bis sono chiusi, e con loro gli Step 14 e 16 per intero.
Esistono e si usano, non si riscrivono: il modulo degli errori, la schermata di primo avvio, i moduli
fuori da Dexie, le tre catene di migrazione, lo stato delle scadenze, il calcolo dei costi, la
ripartizione e le conversioni di `src/lib/`.

## Fine sessione

Aggiorna lo stato globale in `README.md` e `RIPRENDI-QUI.md` con lo stato reale, e sostituisci questo
prompt con quello del **blocco 7** — anagrafiche e cruscotti, dagli Step 03, 04 e 05 — senza
iniziarlo, salvo che il riordino non dimostri che a venire prima debba essere un altro blocco: in quel
caso scrivi il prompt di quello, e nell'ADR il motivo dello spostamento.

---

## Storia: che cosa ha chiuso il blocco 2 bis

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

## Storia: che cosa ha chiuso il blocco 2

Tutte e otto le caselle di 16A. Due soglie sole ([D18](00-decisioni-tecniche.md)), la barra laterale
come pannello con trappola del focus, i bersagli a 44 px con la variante `touch:`
([D19](00-decisioni-tecniche.md)), l'elenco viaggi come struttura sola che va a capo
([D20](00-decisioni-tecniche.md)), e lo sbordo orizzontale portato da 113 px a zero — misurato su
`main` e non sul documento, che è la lezione di [D22](00-decisioni-tecniche.md).
