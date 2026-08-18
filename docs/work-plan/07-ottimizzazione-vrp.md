# Step 07 — Ottimizzazione multi-mezzo (VRP)

> Stato: **[ ] Da fare** · Taglia: **XL** · Dipende da: Step 06

## Obiettivo
Dato un elenco generico di consegne e la flotta disponibile di una company, ripartire
automaticamente le tappe tra i mezzi e ordinarle, minimizzando il costo complessivo.

## Il problema
È un *Heterogeneous Capacitated Vehicle Routing Problem*: flotta con mezzi diversi tra loro,
vincoli di capacità, e in più il vincolo di compatibilità tappa-mezzo richiesto dal
committente ("mezzo pesante per carico pesante al posto di un furgone"). Non esiste una
soluzione esatta in tempi utili oltre poche decine di tappe: si usa un'euristica.

## Task

### Preparazione
- [ ] Modalità "viaggio generico": tappe non assegnate a nessun mezzo specifico
- [ ] Selezione dei mezzi della company da includere nell'ottimizzazione
- [ ] Matrice distanze e tempi tra tutti i punti, tramite l'endpoint dedicato del servizio
- [ ] Cache della matrice, invalidata solo quando cambiano i punti
- [ ] Strategia di suddivisione quando i punti superano il limite di una singola chiamata

### Motore di ottimizzazione
- [ ] Web Worker dedicato, con comunicazione tipizzata verso l'interfaccia
- [ ] Funzione di costo in euro: `distanza / consumo × prezzo carburante + costo al km × distanza + costo fisso + costo autista × ore`
- [ ] Costruzione iniziale con algoritmo Clarke-Wright savings
- [ ] Miglioramento intra-percorso: 2-opt e Or-opt
- [ ] Miglioramento inter-percorso: relocate e swap tra mezzi diversi
- [ ] Vincoli rigidi: capacità in kg, capacità in m³, tipologia di mezzo richiesta dalla tappa
- [ ] Vincoli morbidi con penalità: finestre orarie, durata massima del turno
- [ ] Gestione delle tappe non assegnabili, con motivazione esplicita all'utente
- [ ] Segnalazione dello stato di avanzamento e possibilità di interrompere il calcolo

### Interfaccia
- [ ] Pannello di ottimizzazione: mezzi inclusi, obiettivo, vincoli attivi
- [ ] Visualizzazione del risultato: un colore per mezzo su mappa, elenco raggruppato per mezzo
- [ ] Confronto prima/dopo: costo, km e durata totali della soluzione manuale contro quella ottimizzata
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

## Note
La funzione obiettivo in euro anziché in chilometri è la scelta che distingue questo modulo
da un ottimizzatore generico. Con un furgone che fa 12 km/l e un bilico che ne fa 3, il
percorso più corto e quello più economico sono spesso due cose diverse.
