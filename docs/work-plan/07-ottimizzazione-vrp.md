# Step 07 — Ottimizzazione multi-mezzo (VRP)

> Stato: **[ ] Da fare — 0/25, 6 a metà** · Taglia: **L** · Dipende da: Step 06 (dettaglio tappa), Step 08 (costo in euro)
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 6.

## Obiettivo

Dato un elenco generico di consegne e la flotta disponibile di una company, ripartire
automaticamente le tappe tra i mezzi e ordinarle, minimizzando il costo complessivo.

## Il problema

È un _Heterogeneous Capacitated Vehicle Routing Problem_: flotta con mezzi diversi tra loro,
vincoli di capacità, e in più il vincolo di compatibilità tappa-mezzo richiesto dal
committente ("mezzo pesante per carico pesante al posto di un furgone"). Non esiste una
soluzione esatta in tempi utili oltre poche decine di tappe: si usa un'euristica.

## Task

### Preparazione

- [~] Modalità "viaggio generico": tappe non assegnate a nessun mezzo specifico
- [ ] Selezione dei mezzi della company da includere nell'ottimizzazione
- [ ] Matrice distanze e tempi tra tutti i punti, tramite l'endpoint dedicato del servizio
- [ ] Cache della matrice, invalidata solo quando cambiano i punti
- [ ] Strategia di suddivisione quando i punti superano il limite di una singola chiamata

### Motore di ottimizzazione

- [ ] Web Worker dedicato, con comunicazione tipizzata verso l'interfaccia
- [~] Funzione di costo in euro: `distanza / consumo × prezzo carburante + costo al km × distanza + costo fisso + costo autista × ore`
- [ ] Costruzione iniziale con algoritmo Clarke-Wright savings
- [~] Miglioramento intra-percorso: 2-opt e Or-opt
- [ ] Miglioramento inter-percorso: relocate e swap tra mezzi diversi
- [~] Vincoli rigidi: capacità in kg, capacità in m³, tipologia di mezzo richiesta dalla tappa
- [ ] **Vincolo dei bancali, condizionale** — [D24](00-decisioni-tecniche.md): si applica solo
      quando la tappa dichiara `demandPallets` **e** il mezzo dichiara `capacityPallets`
- [ ] **Il terzo canale di `AssignmentResult`.** Quando la tappa dichiara i bancali e il mezzo no,
      la decisione del committente è **assegnare e segnalare il dato mancante**
      ([D24](00-decisioni-tecniche.md)). Oggi il tipo ha due canali — assegnazioni e tappe non
      assegnabili con la motivazione — e ne serve un terzo: le assegnazioni fatte con una verifica
      che non si è potuta eseguire. **Va aggiunto al tipo, non all'interfaccia:** se non esiste lì,
      la segnalazione non ha dove passare e finirà per non essere mostrata
- [ ] Vincoli morbidi con penalità: finestre orarie, durata massima del turno
- [~] Gestione delle tappe non assegnabili, con motivazione esplicita all'utente
- [ ] Segnalazione dello stato di avanzamento e possibilità di interrompere il calcolo

### Interfaccia

- [ ] Pannello di ottimizzazione: mezzi inclusi, obiettivo, vincoli attivi
- [ ] Visualizzazione del risultato: un colore per mezzo su mappa, elenco raggruppato per mezzo
- [~] Confronto prima/dopo: costo, km e durata totali della soluzione manuale contro quella ottimizzata
- [ ] Modifica manuale del risultato: spostare una tappa da un mezzo all'altro con ricalcolo immediato
- [ ] Blocco di assegnazioni decise dall'utente, che l'algoritmo deve rispettare
- [ ] Accettazione del risultato: genera i viaggi effettivi per ciascun mezzo

### Test

- [ ] Casi di prova con soluzione ottima nota, per verificare la qualità dell'euristica
- [ ] Verifica che i vincoli rigidi non vengano mai violati
- [ ] Prova di carico con 100 tappe e 10 mezzi, misurando il tempo di calcolo

## Definizione di completato

Con 20 consegne e 4 mezzi eterogenei, l'ottimizzazione produce una ripartizione sensata in
meno di cinque secondi, rispetta tutti i vincoli di capacità e tipologia, e il costo totale
è inferiore a quello di un'assegnazione manuale ragionevole.

## Una cosa che sembra un difetto e non lo è

**Il controllo di capacità come somma cumulativa è corretto, e va commentato nel codice.**
`assignStopsToVehicles` verifica `loadKg[mezzo] + stop.demandKg > vehicle.capacityKg`, cioè somma i
carichi assegnati senza guardare dove sono le tappe. È giusto **perché in questo dominio una tappa è
sempre una consegna**: si carica tutto alla sede, si scarica lungo la strada, si rientra, quindi il
carico non fa che diminuire e il picco è alla partenza. La decisione e le parole del committente
stanno in [D24](00-decisioni-tecniche.md).

Va scritto lì dove sta il codice, perché è precisamente il genere di riga che un lettore futuro
«aggiusta» credendo di aver trovato un difetto: con i ritiri il vincolo cambierebbe natura — non più
la somma finale ma il massimo lungo la sequenza — e chi lo riscrivesse così, oggi, aggiungerebbe
complessità per un caso che non esiste.

## Rilievi della verifica del 18 agosto 2026

**Quanto c'è già, per davvero.** `src/services/optimizer.ts` esporta tre funzioni. `optimizeOrder`
ha un chiamante ed è il pulsante "Ottimizza ordine" del pianificatore. `costPerKm` è usata solo
internamente. **`assignStopsToVehicles` ha zero chiamanti**: è la ripartizione fra i mezzi, con i
vincoli di kg, m³ e tipologia già implementati e le motivazioni delle tappe non assegnabili già
scritte, e non la usa nessuno. È codice morto che aspetta un'interfaccia.

**Ma non basta collegarlo, e per due motivi misurati:**

1. **I vincoli non possono mordere.** Ogni tappa creata dall'interfaccia ha `demandKg` 0, `demandM3`
   0 e `requiredTypeId` indefinito, perché `stopRepo.update` non ha chiamanti (vedi
   [Step 06](06-pianificazione-percorso.md)). Un'ottimizzazione con capacità infinita e nessun
   vincolo di tipologia non è l'ottimizzazione descritta qui.
2. **La funzione obiettivo non è in euro.** `routeLength` somma metri, e `twoOpt` confronta metri.
   La formula in euro esiste in `src/services/costs.ts`, ma `optimizer.ts` non importa `costs.ts`:
   ha una propria `costPerKm` che duplica la logica carburante + pedaggi e **ignora il costo fisso e
   il costo autista**. È esattamente il tratto che le Note qui sotto indicano come distintivo del
   modulo, e non è realizzato. Peggio: le due formule possono divergere, e allora l'ottimizzatore
   assegnerebbe le tappe a costi diversi da quelli poi rendicontati.

**Il Web Worker non esiste.** `src/workers/` è una cartella vuota; non c'è nessun `new Worker` nel
progetto e il calcolo gira sul thread principale. **La matrice distanze nemmeno**: gli unici endpoint
usati sono `/v2/directions` e `/geocode/*`. La `estimatedMatrix` locale dà solo distanze in linea
d'aria, senza tempi. Il tipo di cache `matrix` è dichiarato in tre punti e non è mai popolato.

**Nota sulla complessità, da tenere presente prima di alzare il numero di tappe:** `twoOpt`
ricalcola l'intera lunghezza del percorso per ogni candidato invece di valutare il delta, quindi è
O(n⁴) per passata. Regge sulle poche tappe di un viaggio singolo, non sulle cento della prova di
carico prevista qui sotto.

**Taglia rivista da XL a L.** L'algoritmo di base c'è, i vincoli rigidi ci sono, e la parte più
costosa — dare un valore vero a carichi e tipologia richiesta — è stata spostata nel blocco 3 dove
serve comunque.

## Note

La funzione obiettivo in euro anziché in chilometri è la scelta che distingue questo modulo
da un ottimizzatore generico. Con un furgone che fa 12 km/l e un bilico che ne fa 3, il
percorso più corto e quello più economico sono spesso due cose diverse.
