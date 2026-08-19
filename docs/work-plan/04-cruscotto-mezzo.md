# Step 04 — Cruscotto del mezzo

> Stato: **[~] In corso — 2/14 fatti, 6 a metà** · Taglia: **M** · Dipende da: Step 03
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 7.

## Obiettivo

Cliccando su un mezzo si apre la sua pagina: tutto quello che riguarda quel veicolo in un
colpo d'occhio.

## Task

### Struttura

- [x] Rotta `/fleet/:vehicleId` con intestazione: icona tipologia, nome, targa, stato, azioni rapide
- [~] Organizzazione a schede: Panoramica · Dati tecnici · Viaggi · Costi · Manutenzione

### Panoramica

- [~] Riquadri KPI: km totali, km del mese, costo carburante del mese, viaggi completati, costo medio al km
- [ ] Prossimo viaggio pianificato con anteprima di mappa
- [ ] Avviso di consumo anomalo rispetto alla media dichiarata

### Dati tecnici

- [~] Scheda completa in sola lettura con modifica in linea
- [~] Riepilogo del profilo di routing che verrà usato per questo mezzo

### Viaggi

- [~] Elenco dei viaggi del mezzo con data, tappe, km, durata e costo
- [~] Filtro per intervallo di date, accesso diretto al dettaglio viaggio

### Costi

> **La prima casella di questa sezione è nuova, ed è la premessa delle altre tre.** L'ha aggiunta il
> blocco 6 ter rileggendo il piano: le altre tre si appoggiano a un'aggregazione per mezzo che oggi
> esiste **due volte** e dà due numeri diversi.

- [ ] **Un'aggregazione per mezzo sola.** Oggi il costo di un mezzo si somma in due posti con due
      formule diverse: `useVehicleStats` (in `src/features/vehicles/`) non passa `serviceMinutes` a
      `computeCost`, `vehicleUsage` (in `src/features/reports/analytics.ts`) sì — e lo stesso mezzo
      mostra **15.618 €** nella propria scheda e **16.031 €** nella tabella di confronto. La
      divergenza è già misurata; quello che si paga due volte è **ogni estensione successiva**, e
      sono già cinque: le tre caselle qui sotto toccano una funzione, le due per mezzo dello
      [Step 09](09-report-grafici.md) toccano l'altra, e sono la stessa somma di `CostBreakdown`.
      Peggio del numero è il presente: la riduzione dei tempi di sosta è scritta in **tre** copie —
      `analytics.ts` due volte e `useTripPlanner.ts` una — più un'omissione in `useVehicleStats`.
      Quattro punti in cui la stessa regola è scritta o dimenticata.
      Va in `src/services/` come funzione pura (S3), non dentro una `feature`: è esattamente la
      ragione per cui oggi ne esistono due — [D36](00-decisioni-tecniche.md)
- [ ] Andamento mensile del costo carburante di questo mezzo
- [ ] Confronto tra consumo dichiarato e consumo effettivo ricavato dai viaggi
- [ ] Ripartizione dei costi: carburante, costo al km, pedaggi, autista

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
