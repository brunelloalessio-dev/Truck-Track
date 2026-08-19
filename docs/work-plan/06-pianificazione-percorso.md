# Step 06 — Pianificazione percorso per singolo mezzo

> Stato: **[~] In corso — 17/25 fatti, 6 a metà** · Taglia: **L** · Dipende da: Step 04, Step 05
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 3, **eseguito il 19 agosto
> 2026**. L'editor delle tappe è chiuso; restano aperte le caselle del calcolo dell'itinerario, che
> non erano di questo blocco. Il blocco 6 ter le ha riassegnate: **due vanno al blocco 7**, la terza
> dichiara la condizione che la farebbe entrare in un blocco — vedi la sezione sull'itinerario.

## Obiettivo

Il cuore dell'applicazione: creare un viaggio, aggiungere tappe, ottenere l'itinerario reale
calcolato sul profilo del mezzo scelto.

## Task

### Gestione viaggi

> **Le rifiniture del pianificatore non hanno un blocco, e la condizione è quella che questo step
> scrive da sé nelle Note:** «vale la pena fermarsi qui e usarla su casi veri prima di procedere».
> Sono i filtri dell'elenco viaggi, i campi del viaggio nuovo, l'annullamento di una tappa
> cancellata, il ricalcolo con antirimbalzo, le opzioni di percorso e le indicazioni passo-passo:
> **si aprono all'uso**, e la loro priorità la decide chi il pianificatore lo usa, non chi lo
> pianifica. Il riordino a trascinamento ha una condizione propria, ed è scritta nelle Note.
> Fanno eccezione, e hanno un blocco, le tre caselle dell'itinerario reale e il riepilogo per
> tratta — [D36](00-decisioni-tecniche.md).

- [~] Elenco viaggi della company con filtri per stato, data e mezzo
- [~] Creazione viaggio: nome, data, mezzo assegnato, sede di partenza e di arrivo
- [x] Stati del viaggio: bozza, pianificato, in corso, completato, annullato
- [x] Duplicazione di un viaggio (le consegne ricorrenti sono la norma). Il pulsante sta
      nell'intestazione del pianificatore, accanto all'eliminazione, come nell'intestazione del
      mezzo. **La copia tiene il mezzo del viaggio** — un giro che si ripete lo fa di solito con lo
      stesso camion — e azzera l'assegnazione delle **singole tappe**, che è il risultato di una
      ripartizione e va rifatta. Le due scritture sono ora in transazione: finché la funzione non
      aveva chiamanti un fallimento a metà non lo vedeva nessuno, adesso lascerebbe un viaggio
      senza le proprie tappe

### Editor delle tappe

- [x] Interfaccia a due pannelli: elenco tappe a sinistra, mappa a destra, in sincronia
- [x] Aggiunta tappa da ricerca indirizzo, da rubrica o con clic diretto sulla mappa
- [~] Riordino delle tappe con trascinamento
- [x] Dettaglio tappa: carico in kg e m³, tempo di servizio, finestra oraria, priorità, note.
      `StopDetailDialog` è il **primo chiamante di `stopRepo.update`** dell'intero progetto: fino a
      ieri una tappa si poteva solo creare, spostare e cancellare. `timeWindow` è in **minuti dalla
      mezzanotte** e `priority` si salva **solo quando non è normale** — l'assenza del campo _è_ la
      priorità normale, e le ragioni di entrambe stanno in [D31](00-decisioni-tecniche.md)
- [x] **Carico in bancali** sulla tappa: `Stop.demandPallets`, **opzionale**, nello stesso dialogo e
      nella stessa migrazione degli altri due campi — [D24](00-decisioni-tecniche.md). Il campo
      gemello `Vehicle.capacityPallets` è stato aperto insieme, nello
      [Step 03](03-company-flotta.md); il vincolo che li confronta resta nello
      [Step 07](07-ottimizzazione-vrp.md), e si applica **solo quando entrambi i lati hanno il
      dato**. I dati dimostrativi dichiarano i bancali su **una sola** delle due aziende, apposta:
      con un caso solo la regola dei due lati non si vedrebbe
- [x] Campo "tipologia di mezzo richiesta" sulla singola tappa (usato nello Step 07). È una voce
      dello stesso dialogo: il campo esisteva nel modello e non aveva un modo di essere compilato
- [x] Selezione incrociata: evidenziare una tappa nell'elenco la evidenzia sulla mappa
- [~] Eliminazione tappa con possibilità di annullare

### Calcolo dell'itinerario

- [x] Client di routing con interfaccia astratta e implementazione OpenRouteService
- [x] Costruzione del profilo veicolo dai dati del mezzo: peso, altezza, larghezza, lunghezza, assi, merci pericolose
- [x] Chiamata al profilo mezzi pesanti con i vincoli corretti
- [x] Decodifica della geometria e disegno del percorso sulla mappa
- [x] Riepilogo per tratta: distanza, durata, orario di arrivo previsto. **Chiuso dal blocco 7**:
      `RouteLegsSummary` legge `route.legs` — che `VehicleRoute.legs` scriveva dal blocco 4 senza che
      nessun componente lo leggesse mai (D32) — e mostra distanza/durata per tratta, con l'orario di
      arrivo cumulato quando il viaggio ha `startTimeMinutes` (nuovo campo, opzionale, valorizzato dal
      form di creazione viaggio); senza, mostra solo distanza e durata, degradazione esplicita invece
      di un orario inventato
- [~] Ricalcolo automatico alla modifica delle tappe, con antirimbalzo
- [~] Opzioni: evitare pedaggi, evitare traghetti, evitare autostrade
- [ ] Indicazioni stradali passo-passo in un pannello richiudibile
- [x] Ripiego su stima in linea d'aria quando il servizio non è disponibile, con avviso esplicito
- [x] Salvataggio del percorso calcolato per non ricalcolarlo a ogni apertura

### Il percorso deve seguire le strade, e la spiegazione deve stare dove si guarda

> **Domanda del committente, 19 agosto 2026: «l'itinerario mostra una linea retta fra le tappe, ma
> dovrebbe seguire le strade — è possibile?»** La risposta misurata è **sì, ed è già costruito**:
> `calculateRoute` interroga OpenRouteService, decodifica la geometria stradale e passa al profilo
> `driving-hgv` i vincoli veri del mezzo — altezza, larghezza, lunghezza, massa, carico per asse,
> merci pericolose. La linea retta è il **ripiego dichiarato** di `src/services/routing.ts`, che
> scatta quando manca la chiave del servizio, e la scheda «Servizio di calcolo itinerari» delle
> impostazioni lo spiega già per esteso, con il collegamento per richiederne una gratuita.
>
> **Quindi non c'è un difetto nel calcolo. Ce ne sono tre attorno**, e sono le tre caselle qui
> sotto: la spiegazione sta dove l'utente non sta guardando, il ripiego confonde cause che vogliono
> risposte diverse, e chi inserisce la chiave **non riottiene** i percorsi già salvati.

> **Le tre caselle qui sotto erano orfane, e il blocco 6 ter le ha riassegnate.** La terza era
> appuntata «al blocco 6, con la politica di quota»; le altre due non hanno mai avuto un blocco. Il
> motivo per cui la terza l'ha perso è più netto di «il blocco si è chiuso senza farla»: era
> agganciata alla **matrice distanze**, e [D34](00-decisioni-tecniche.md) ha deciso di **non
> costruirla**, con il numero che lo giustifica. La premessa che rendeva «blocco 6» la casa giusta
> non è mai venuta al mondo.
>
> **L'ordine fra le prime due è interno e va rispettato:** il motivo del ripiego lo **produce** la
> seconda, la prima lo **mostra**. Scritte al contrario, la pastiglia porterebbe a una spiegazione
> che nessuno sa ancora dare.

- [x] **Dal pianificatore si arriva alla chiave.** **Chiuso dal blocco 7**: la pastiglia «Stima» del
      riepilogo ora è un collegamento a `/settings` — ma **solo** quando il motivo è `no_api_key` o
      `quota_exceeded`, cioè quando inserire una chiave risolve davvero qualcosa. Per
      `service_unreachable` (temporaneo) e `no_route_for_vehicle` (una risposta di dominio, non un
      guasto) il collegamento non compare, e il testo lo dice esplicitamente
- [x] **Il ripiego distingue le proprie cause.** **Chiuso dal blocco 7**: `VehicleRoute.fallbackReason`
      (opzionale, non indicizzato — nessuna migrazione, come previsto) distingue `no_api_key`,
      `service_unreachable`, `quota_exceeded` (HTTP 429) e `no_route_for_vehicle` (codici ORS 2009
      «nessun percorso col profilo/vincoli del mezzo» e 2010 «punto non raggiungibile», verificati
      sulla documentazione ufficiale, non assunti) — categorizzati in `calculateRoute`
      (`src/services/routing.ts`) invece di convergere tutti sullo stesso `catch` generico
- [ ] **I percorsi già stimati si possono rifare** quando la chiave arriva · _fuori sequenza: si apre
      il giorno in cui esiste una chiave in uso e uno storico che valga la pena rivalorizzare, e va
      con la politica di quota_. Non ha un blocco, e non è una dimenticanza: costa **quota**, che è
      l'unica risorsa del progetto che non torna, e finché nessuno ha inserito la chiave non c'è
      niente da rifare. Resta il debito n. 1 di [RIPRENDI-QUI](RIPRENDI-QUI.md).
      Oggi `isStale` guarda solo se le tappe sono cambiate, e il ricalcolo
      automatico è spento apposta quando la chiave c'è, per non bruciare quota: ne segue che
      inserendo la chiave **lo storico resta stimato per sempre**, e con lui ogni costo e ogni serie
      dei report che ci poggiano sopra. Un ricalcolo di massa va offerto dichiarando prima quante
      chiamate costerà, e a lotti

> **Nota di sequenza — chiusa dal committente il 19 agosto 2026**, prima che il blocco 4 cominciasse,
> e con una premessa corretta lungo la strada. Il verdetto e il perché stanno in
> [D32](00-decisioni-tecniche.md).
>
> **`legs` è entrato**, e da oggi ogni percorso calcolato le conserva. **Il motivo del ripiego no.**
>
> **La premessa scritta qui sopra era sbagliata**, e va detto perché è quella che avrebbe deciso
> male: nessuno dei due campi sarebbe stato indicizzato né obbligatorio, quindi per
> [D31](00-decisioni-tecniche.md) **non richiedevano affatto una migrazione dedicata** — né una
> `version()` di Dexie né un passo nella catena del backup, né allora né oggi. Il motivo vero per
> farlo subito era un altro e migliore: `calculateRoute` le tratte le **calcola già**, in entrambi i
> rami, e `routeRepo.save` non aveva dove metterle. Ogni percorso salvato le perdeva, e riottenerle
> costa una chiamata di rete a quota limitata. Attrito di dati, non costo di migrazione.
>
> E i due campi non erano simmetrici, che è la parte che ha deciso: `legs` ha un produttore che
> esiste già e nasce pieno; il motivo del ripiego non ne ha nessuno finché `calculateRoute` non
> distingue le proprie cause — la casella qui sopra — quindi sarebbe nato vuoto, cioè sarebbe stato
> l'errore di `Company.color` che [D16](00-decisioni-tecniche.md) ha appena finito di togliere.

> **Correzione alla risposta al committente qui sopra — stessa giornata, 19 agosto 2026.** «Non c'è
> un difetto nel calcolo» era incompleto: c'era. `calculateRoute` mandava a ORS `instructions:
> false`, e con quel parametro ORS **non restituisce affatto `segments`** — non solo gli step di
> navigazione, il campo intero. Il codice leggeva comunque `route.segments.map(...)` per costruire
> `legs`: ogni chiamata reale, **anche riuscita con HTTP 200**, falliva subito dopo con un
> `TypeError`, il `catch` generico la etichettava `service_unreachable`, e il percorso ricadeva
> sempre sulla stima in linea d'aria. Con una chiave valida l'itinerario mostrato **non è mai stato
> quello stradale**, non per la funzionalità mancante ma per un difetto che la faceva fallire ogni
> volta dopo il successo della chiamata. Riprodotto su un viaggio reale (rete: 200 da
> `api.openrouteservice.org`; console: l'eccezione dentro `fetcher` di `routing.ts`) e confermato
> chiamando l'API ORS direttamente con la stessa chiave, con e senza `instructions`. Corretto
> passando a `instructions: true`.
>
> **Bug gemello trovato nella stessa verifica, in "Ottimizza ordine".** Con «rientro al deposito»
> attivo, `optimizeOrder` include il punto di rientro nell'ordine restituito, e
> `useTripPlanner.ts` filtrava solo il deposito di partenza (`index > 0`), non quello di arrivo: un
> indice fuori dai limiti di `part.stops` faceva fallire il riordino con un `TypeError` su ogni
> viaggio con quell'opzione attiva. Corretto aggiungendo il limite superiore al filtro (`index <=
> part.stops.length`).

## Definizione di completato

Si crea un viaggio con cinque tappe reali, si assegna un camion, e l'applicazione mostra
l'itinerario percorribile con distanza e durata credibili. Riaprendo il viaggio, il percorso
è già lì senza nuove chiamate al servizio.

## Che cosa ha chiuso il blocco 3, il 19 agosto 2026

Quattro caselle: il dettaglio della tappa, i bancali, la tipologia richiesta e la duplicazione del
viaggio. I rilievi qui sotto restano scritti perché descrivono **da dove si partiva**, ed è la parte
che si dimentica per prima.

**Misurato nel browser, non dedotto.** Un file di backup v1 importato dall'interfaccia vera; i campi
salvati e poi **svuotati**, controllando le chiavi in IndexedDB — `undefined` cancella davvero la
proprietà, e la riga torna esattamente alle chiavi che aveva; persistenza dopo ricaricamento;
duplicazione; esportazione a `schemaVersion: 2`; zero sbordo dentro il dialogo a 375, 768 e 1024 px.

**Una cosa è emersa solo guardando:** la notifica della duplicazione diceva «il mezzo è da
assegnare», e non era vero — il viaggio copiato **tiene** il proprio mezzo, mentre ad azzerarsi è
l'assegnazione delle singole tappe. Il messaggio è stato corretto sul comportamento, non il
contrario: tenere il mezzo è la cosa giusta per una consegna che si ripete.

## Rilievi della verifica del 18 agosto 2026

**Il tema di questo step è il divario fra modello e interfaccia.** Il modello `Stop` è completo —
`demandKg`, `demandM3`, `serviceMinutes`, `requiredTypeId`, `assignedVehicleId`, `notes` — gli schemi
Zod lo validano e l'ottimizzatore già lo legge. Ma **`stopRepo.update` non ha un solo chiamante in
tutto il progetto**: dall'interfaccia una tappa si può soltanto creare, spostare su e giù, e
cancellare. Ogni tappa nasce con carico 0 kg, 0 m³ e 20 minuti di sosta e resta così per sempre; i
dati realistici si vedono solo perché li genera il seed.

È la ragione per cui questo step precede lo Step 07 nella nuova sequenza: far girare l'ottimizzatore
su tappe che pesano tutte zero significa costruire un pannello i cui vincoli non possono mai
mordere, e riscriverlo quando arrivano i carichi veri. Un solo dialogo di dettaglio tappa sblocca
tre caselle qui e i vincoli rigidi là.

**Stesso divario per la duplicazione del viaggio:** `tripRepo.duplicate` è scritta e collaudata —
copia le tappe, azzera `assignedVehicleId`, forza lo stato a bozza, aggiunge " (copia)" al nome — e
non è raggiungibile da nessuna parte. Manca il pulsante, e il modello da cui copiarlo esiste già
nell'intestazione del mezzo. **Chiuso il 19 agosto.**

**Le tratte (`legs`) sono già calcolate e restituite** dal client di routing, e poi scartate perché
`VehicleRoute` non ha il campo. La casella "Riepilogo per tratta" richiede quindi una migrazione
dello schema Dexie, non solo un componente: da mettere a preventivo insieme alle altre.
**Aggiornato il 19 agosto:** il campo c'è, lo scrive `routeRepo.save`, e la migrazione non serviva —
il campo è opzionale e non indicizzato. Resta il solo componente.

**Sul trascinamento:** il riordino a frecce è accessibile da tastiera e c'è già l'ottimizzazione
automatica dell'ordine. Il trascinamento richiede una dipendenza nuova e va reso utilizzabile anche
al tocco. Vale la pena chiedersi se serve davvero prima di prenderlo.

## Note

Questo è il primo momento in cui l'applicazione è realmente utile — e **da oggi lo è davvero**,
perché una tappa si può descrivere. Vale la pena fermarsi qui
e usarla su casi veri prima di procedere: gli step successivi sono molto più solidi se
costruiti su un modulo di pianificazione già collaudato sul campo.
