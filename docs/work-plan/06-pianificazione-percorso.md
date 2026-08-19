# Step 06 — Pianificazione percorso per singolo mezzo

> Stato: **[~] In corso — 14/22 fatti, 6 a metà** · Taglia: **L** · Dipende da: Step 04, Step 05
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 3, **eseguito il 19 agosto
> 2026**. L'editor delle tappe è chiuso; restano aperte le caselle del calcolo dell'itinerario, che
> non erano di questo blocco.

## Obiettivo

Il cuore dell'applicazione: creare un viaggio, aggiungere tappe, ottenere l'itinerario reale
calcolato sul profilo del mezzo scelto.

## Task

### Gestione viaggi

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
- [ ] Riepilogo per tratta: distanza, durata, orario di arrivo previsto
- [~] Ricalcolo automatico alla modifica delle tappe, con antirimbalzo
- [~] Opzioni: evitare pedaggi, evitare traghetti, evitare autostrade
- [ ] Indicazioni stradali passo-passo in un pannello richiudibile
- [x] Ripiego su stima in linea d'aria quando il servizio non è disponibile, con avviso esplicito
- [x] Salvataggio del percorso calcolato per non ricalcolarlo a ogni apertura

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

**Sul trascinamento:** il riordino a frecce è accessibile da tastiera e c'è già l'ottimizzazione
automatica dell'ordine. Il trascinamento richiede una dipendenza nuova e va reso utilizzabile anche
al tocco. Vale la pena chiedersi se serve davvero prima di prenderlo.

## Note

Questo è il primo momento in cui l'applicazione è realmente utile — e **da oggi lo è davvero**,
perché una tappa si può descrivere. Vale la pena fermarsi qui
e usarla su casi veri prima di procedere: gli step successivi sono molto più solidi se
costruiti su un modulo di pianificazione già collaudato sul campo.
