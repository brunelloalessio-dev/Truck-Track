# Step 04 — Cruscotto del mezzo

> Stato: **[x] Chiuso — 14/14 fatti** · Taglia: **M** · Dipende da: Step 03
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 7, **chiuso il 19 agosto 2026**.

## Obiettivo

Cliccando su un mezzo si apre la sua pagina: tutto quello che riguarda quel veicolo in un
colpo d'occhio.

## Task

### Struttura

- [x] Rotta `/fleet/:vehicleId` con intestazione: icona tipologia, nome, targa, stato, azioni rapide
- [x] Organizzazione a schede: Panoramica · Dati tecnici · Viaggi · Costi · Manutenzione. **La
      struttura reale non è cinque linguette separate**, ed è corretto così: i KPI e le nuove schede
      di Panoramica (prossimo viaggio, avviso di consumo) stanno **sempre visibili** sopra le
      linguette, non dietro un'ulteriore scheda; Costi vive dentro la linguetta «Scheda tecnica»,
      accanto ai dati tecnici, invece che in una propria. Le cinque aree concettuali della DoD sono
      tutte raggiungibili — è la forma a schermo che è diversa da come questa riga la immaginava, e
      si corregge qui invece di forzare cinque tab che romperebbero la densità della pagina

### Panoramica

- [x] Riquadri KPI: km totali, km del mese, costo carburante del mese, viaggi completati, costo
      medio al km. **Chiuso dal blocco 7**: `useVehicleStats` espone `completedTrips` (viaggi con
      `status === 'done'`, non tutti) e `fuelCostThisMonth`, distinti dai totali generali
- [x] Prossimo viaggio pianificato con anteprima di mappa. **Chiuso dal blocco 7**: `VehicleNextTrip`,
      primo viaggio con data futura e stato `planned`, con anteprima `MapView`
- [x] Avviso di consumo anomalo rispetto alla media dichiarata. **Chiuso dal blocco 7**:
      `src/services/consumptionAnomaly.ts` (funzione pura, soglia 15% dichiarata come costante),
      mostrato dentro `VehicleConsumptionComparison` invece che come un badge separato — è lo stesso
      confronto, non due viste indipendenti dello stesso numero

### Dati tecnici

- [x] Scheda completa in sola lettura con modifica in linea. **Chiusa riformulando la casella sul
      comportamento reale**, decisione del committente: il mezzo si modifica da un dialogo modale,
      lo stesso pattern usato in tutta l'applicazione (azienda, manutenzioni, tappe). Costruire una
      vera modifica in linea solo per questa schermata avrebbe introdotto un secondo pattern di
      editing, in contrasto con «cerca prima di creare» — non un'omissione, una scelta di coerenza
- [x] Riepilogo del profilo di routing che verrà usato per questo mezzo. La riga esisteva già ma
      mostrava solo un binario derivato («Mezzo pesante»/«Veicolo leggero»); **il blocco 7** l'ha
      corretta per mostrare il profilo vero (`vehicleType(vehicle.typeId).routingProfile`)

### Viaggi

- [x] Elenco dei viaggi del mezzo con data, tappe, km, durata e costo. **Chiuso dal blocco 7**:
      colonne Tappe e Durata aggiunte a `VehicleTripHistory` (data, distanza, costo e il link
      diretto al viaggio c'erano già)
- [x] Filtro per intervallo di date, accesso diretto al dettaglio viaggio. **Chiuso dal blocco 7**:
      filtro data aggiunto; l'accesso diretto al viaggio esisteva già

### Costi

> **Chiusa per intero dal blocco 7, il 19 agosto 2026.** La prima casella era la premessa delle
> altre tre — aggiunta dal blocco 6 ter rileggendo il piano, perché tutte e quattro si appoggiavano
> a un'aggregazione per mezzo che esisteva **due volte** e dava due numeri diversi.

- [x] **Un'aggregazione per mezzo sola.** Il bug era esattamente quello misurato: `useVehicleStats`
      non passava `serviceMinutes` a `computeCost` (e non importava nemmeno gli stop del viaggio),
      `vehicleUsage` in `analytics.ts` sì — 15.618 € contro 16.031 € sullo stesso mezzo. **Chiuso**:
      `src/services/vehicleCosts.ts` esporta `sumServiceMinutes(stops)`, unica implementazione della
      riduzione, usata ora nei sei punti che la ripetevano (`analytics.ts` ×2, `useTripPlanner.ts`,
      `assignmentRun.ts` ×3, `assignment.ts`) e nel settimo che la ometteva (`useVehicleStats`, ora
      corretto). Test puro in `vehicleCosts.test.ts`. Verificato dal `critic`: nessun rilievo
- [x] Andamento mensile del costo carburante di questo mezzo. **Chiuso dal blocco 7**:
      `VehicleFuelTrend`, grafico Recharts su `stats.history` (ora corretto dal punto sopra)
- [x] Confronto tra consumo dichiarato e consumo effettivo ricavato dai viaggi. **Chiuso dal blocco
      7**: `VehicleConsumptionComparison`, gemella di `VehicleCostComparison` (che confronta invece
      il costo di usura, D33 — sono due confronti diversi, non lo stesso esteso)
- [x] Ripartizione dei costi: carburante, costo al km, pedaggi, autista. **Chiuso dal blocco 7**:
      `VehicleCostBreakdown`

### Manutenzione

Le due caselle che stavano qui — «Registro interventi e scadenze» e «Avvisi: scadenze in arrivo» —
**sono passate allo [Step 17](17-manutenzioni-scadenze.md)**, che le costruisce insieme al modello
che le rende possibili. Lì è il blocco 4, qui è il blocco 7: quando questa pagina verrà scritta, il
registro esisterà già e a lei resterà **mostrarlo filtrato su questo mezzo**. Contarle in entrambi i
documenti sarebbe lo stesso lavoro contato due volte, che è precisamente ciò che il criterio di
[D14](00-decisioni-tecniche.md) esiste per evitare.

- [x] Scheda «Manutenzione» del mezzo: lo storico e le scadenze dello Step 17, filtrati su questo
      veicolo. _Il segno è stato alzato dalla rilettura del blocco 6 ter, non da lavoro nuovo:_ la
      linguetta esiste in `VehicleDetailPage` e monta `VehicleMaintenance`, che riusa gli stessi due
      elenchi della zona manutenzione filtrati su questo mezzo. Era rimasta `[ ]` perché il blocco 4
      l'aveva costruita passando dallo Step 17 e nessuno era tornato a spuntarla qui

## Definizione di completato

La pagina di un mezzo con viaggi già registrati mostra KPI corretti e coerenti con i dati,
e la navigazione tra le schede è fluida senza ricaricamenti.

## Rilievi della verifica del 18 agosto 2026

> **Chiusi dal blocco 7.** I difetti che questa sezione elencava — KPI senza carburante del mese e
> senza distinzione viaggi completati, scheda tecnica senza modifica in linea (riformulata, non
> costruita — vedi sopra), storico viaggi senza tappe né durata — sono stati tutti corretti o
> deliberatamente reinterpretati. Il testo originale resta per il racconto di dove si partiva.

Il contatore diceva 4/13. Delle quattro caselle spuntate solo la prima regge: i KPI non hanno il
carburante del mese e contano tutti i viaggi invece dei soli completati, la scheda tecnica non ha la
modifica in linea (si passa da un dialogo modale), lo storico viaggi non mostra né tappe né durata.

Il documento diceva `/vehicles/:id`; la rotta reale è `/fleet/:vehicleId`. Corretto qui, perché è il
documento a essere in ritardo sul codice.

**Le tre caselle dei Costi sono più vicine di quanto sembri:** `computeCost` restituisce già
`fuelLiters`, `kmCost`, `tollCost` e `driverCost`, e `src/features/reports/analytics.ts` fa già il
raggruppamento mensile per voce a livello aziendale. Manca lo stesso calcolo filtrato su un mezzo.
La **Manutenzione** invece richiede una tabella Dexie nuova, quindi migrazione e `critic` obbligatorio.

## Note

Alcuni riquadri resteranno vuoti finché non esistono viaggi reali (Step 06) e costi
calcolati (Step 08). Vanno previsti stati vuoti curati fin da subito, non aggiunti dopo.
