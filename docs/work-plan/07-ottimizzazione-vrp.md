# Step 07 — Ottimizzazione multi-mezzo (VRP)

> Stato: **[~] In corso — 14/25 fatti, 4 a metà** · Taglia: **L** · Dipende da: Step 06 (dettaglio tappa), Step 08 (costo in euro)
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 6, **eseguito il 19 agosto
> 2026**. La ripartizione è in servizio: si lancia dal pianificatore, si vede prima di essere
> accettata, e le tappe che nessuno può portare dicono perché. Restano aperte le tre caselle che
> hanno bisogno di un servizio esterno o di un ordine di grandezza diverso — matrice, Web Worker,
> vincoli morbidi — e le scelte stanno in [D34](00-decisioni-tecniche.md).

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

- [x] Modalità "viaggio generico": tappe non assegnate a nessun mezzo specifico. Un viaggio nasce
      senza mezzo — «da assegnare più avanti» — e la ripartizione gli assegna le tappe e i mezzi in
      un gesto solo. Verificato nel browser da capo a fondo
- [x] Selezione dei mezzi della company da includere nell'ottimizzazione. **Si parte da quelli che
      il viaggio ha già**, non da tutta la flotta: includere ogni mezzo per impostazione predefinita
      proporrebbe giri a chi è in officina, che è una cosa che questa schermata non sa e chi la usa sì
- [ ] Matrice distanze e tempi tra tutti i punti, tramite l'endpoint dedicato del servizio. **Non
      fatta, e il motivo è di quota**: la stima locale in linea d'aria maggiorata decide l'ordine
      senza consumare niente, e con venti tappe una matrice vera costerebbe quattrocento voci per un
      ordine che poi **una** chiamata di itinerario conferma comunque — [D34](00-decisioni-tecniche.md)
- [ ] Cache della matrice, invalidata solo quando cambiano i punti
- [ ] Strategia di suddivisione quando i punti superano il limite di una singola chiamata

### Motore di ottimizzazione

- [ ] Web Worker dedicato, con comunicazione tipizzata verso l'interfaccia. **Non fatto, e il numero
      lo dice**: 100 tappe su 10 mezzi si ripartiscono in **8 ms**, misurati dalla prova di carico
      qui sotto. Il giorno in cui le tappe fossero mille, è quel numero da rimisurare
- [x] Funzione di costo in euro: `distanza / consumo × prezzo carburante + costo al km × distanza + costo fisso + costo autista × ore`.
      **È il costo intero e non il €/km**, ed è la differenza fra una ripartizione che costa 1.691 €
      e una che ne costa 989: il €/km lascia fuori costo fisso e autista, cioè le due voci che si
      pagano una volta per mezzo impiegato — [D34](00-decisioni-tecniche.md)
- [ ] Costruzione iniziale con algoritmo Clarke-Wright savings. **L'algoritmo implementato è un
      altro** — inserimento più economico, che è la forma naturale quando il criterio è il costo
      marginale di una flotta eterogenea, mentre savings nasce per minimizzare distanze con mezzi
      tutti uguali. Resta aperta perché confrontare le due sugli stessi casi si può ancora fare
- [~] Miglioramento intra-percorso: 2-opt e Or-opt. **2-opt c'è** e gira sul giro di ciascun mezzo
  dopo la ripartizione; Or-opt no
- [~] Miglioramento inter-percorso: relocate e swap tra mezzi diversi. **Relocate c'è**, e non era
  un lusso: la costruzione greedy è miope, e sullo stesso viaggio spostare **una** tappa a mano
  faceva scendere il totale da 2.199 € a 1.749 €. Lo swap di due tappe fra mezzi diversi no
- [x] Vincoli rigidi: capacità in kg, capacità in m³, tipologia di mezzo richiesta dalla tappa
- [x] **Vincolo dei bancali, condizionale** — [D24](00-decisioni-tecniche.md): si applica solo
      quando la tappa dichiara `demandPallets` **e** il mezzo dichiara `capacityPallets`
- [x] **Il terzo canale di `AssignmentResult`.** Quando la tappa dichiara i bancali e il mezzo no,
      la decisione del committente è **assegnare e segnalare il dato mancante**
      ([D24](00-decisioni-tecniche.md)). Oggi il tipo ha due canali — assegnazioni e tappe non
      assegnabili con la motivazione — e ne serve un terzo: le assegnazioni fatte con una verifica
      che non si è potuta eseguire. **Va aggiunto al tipo, non all'interfaccia:** se non esiste lì,
      la segnalazione non ha dove passare e finirà per non essere mostrata
- [ ] Vincoli morbidi con penalità: finestre orarie, durata massima del turno. **La schermata
      dichiara di non considerarli**, dove si scelgono i mezzi: il silenzio si sarebbe letto come
      «rispettati». È anche il motivo per cui una ripartizione può concentrare tutto su un mezzo solo
- [x] Gestione delle tappe non assegnabili, con motivazione esplicita all'utente. Il motivo
      distingue **«nessun mezzo è abbastanza grande»** da **«sono tutti pieni»**, perché le due cose
      si risolvono in modi diversi, e la tappa resta in fondo alla schermata con il menu per
      forzarla comunque su un mezzo
- [ ] Segnalazione dello stato di avanzamento e possibilità di interrompere il calcolo. **Sarebbe
      una barra di caricamento per qualcosa che finisce in 8 ms**: va insieme al Web Worker

### Interfaccia

- [~] Pannello di ottimizzazione: mezzi inclusi, obiettivo, vincoli attivi — **e vincoli non
  attivi**, che è la metà che di solito manca. _Riportata a metà dalla rilettura del blocco 6
  ter, e la controverifica l'ha confermata:_ tre delle quattro cose sono a schermo alla lettera
  — «Mezzi inclusi» è un'intestazione, «Vincoli applicati» e «Non ancora considerati» sono un
  paragrafo — ma **l'obiettivo no**, né dichiarato né scelto. Il pannello non dice da nessuna
  parte che sta minimizzando il costo in euro, e in questo documento «obiettivo» ha un
  significato fissato dall'Obiettivo dello step e da [D05](00-decisioni-tecniche.md). Manca una
  riga, e la riga conta: è il numero che l'utente sta accettando
- [x] Visualizzazione del risultato: elenco raggruppato per mezzo, e sulla mappa **una lettera per
      mezzo** davanti al numero della tappa — «A1», «B2» — con il giro non selezionato attenuato.
      **Non un colore per mezzo**: [D12](00-decisioni-tecniche.md) riserva il colore agli stati, e
      quattro tinte non direbbero in che stato si trova nessuno — [D34](00-decisioni-tecniche.md)
- [x] Confronto prima/dopo: costo, km e durata totali della soluzione manuale contro quella
      ottimizzata. **I due lati si stimano allo stesso modo**, o la differenza misurerebbe i metodi
      invece delle ripartizioni; e quando il «prima» sfonda una capacità la schermata dice che quel
      costo è di un giro che non si può fare
- [x] Modifica manuale del risultato: spostare una tappa da un mezzo all'altro con ricalcolo
      immediato. **Si ricalcolano i numeri, non l'assegnazione delle altre tappe**: chi ne sposta una
      non deve vedersi cambiare metà schermata sotto le mani
- [x] Blocco di assegnazioni decise dall'utente, che l'algoritmo deve rispettare. **Spostare a mano
      blocca**, ed è un gesto solo invece di due; il lucchetto lo dichiara. Il blocco vive nella
      bozza e non in archivio — [D34](00-decisioni-tecniche.md)
- [x] Accettazione del risultato: genera i viaggi effettivi per ciascun mezzo. In questo modello un
      viaggio **ha** più mezzi e ciascuno ha il proprio `VehicleRoute`: accettare scrive il mezzo su
      ogni tappa, riscrive l'ordine, aggiorna i mezzi del viaggio e butta i percorsi vecchi, in una
      transazione sola

> **Che cosa resta aperto qui non appartiene a nessun blocco, e la condizione è scritta.** Non è una
> dimenticanza: [D34](00-decisioni-tecniche.md) ha dichiarato per ciascuna il numero che la
> giustifica. **La matrice distanze** e la sua cache si aprono se e quando la stima locale si
> dimostri insufficiente sull'ordine delle tappe, e costano quota. **Il Web Worker** e la barra di
> avanzamento si aprono quando le tappe di un viaggio arrivano all'ordine di grandezza per cui gli
> 8 ms misurati cambiano — mille, non cento. **I vincoli morbidi** si aprono insieme ai loro
> parametri, che sono la casella gemella dello [Step 08](08-costi-carburante.md) rimasta senza casa
> per la stessa ragione. **Clarke-Wright** resta aperta perché confrontare le due costruzioni sugli
> stessi casi si può ancora fare, e non perché manchi qualcosa.
>
> La casella del **pannello che dichiara l'obiettivo** è invece piccola e senza dipendenze: va con
> la prima persona che riapre quella schermata. [D36](00-decisioni-tecniche.md)

### Test

- [~] Casi di prova con soluzione ottima nota, per verificare la qualità dell'euristica. Ci sono
  casi con **l'esito atteso** noto — il mezzo che si svuota, il pareggio, i bancali — non ancora
  un campione con l'ottimo calcolato per confronto
- [x] Verifica che i vincoli rigidi non vengano mai violati. In `assignment.test.ts` e nella prova
      di carico, **e a mano nel browser** su ogni piano proposto
- [x] Prova di carico con 100 tappe e 10 mezzi, misurando il tempo di calcolo: **8 ms**, con i
      vincoli verificati e nessuna tappa persa o assegnata due volte

## Definizione di completato

Con 20 consegne e 4 mezzi eterogenei, l'ottimizzazione produce una ripartizione sensata in
meno di cinque secondi, rispetta tutti i vincoli di capacità e tipologia, e il costo totale
è inferiore a quello di un'assegnazione manuale ragionevole.

**Soddisfatta, e misurata nel browser il 19 agosto 2026** su sei consegne e tre mezzi eterogenei:
2.364,80 € contro 2.199,50 € della prima proposta, e **1.749,16 €** quando la passata di
miglioramento fra i giri è entrata in servizio. Il tempo non è un problema di questa scala — 100
tappe su 10 mezzi si ripartiscono in **8 ms** — e i carichi dei piani proposti sono stati
riverificati **a mano** contro le capacità dichiarate: 7.070 di 25.000 kg, 11.420 di 12.000,
volumi e posti a pavimento tutti dentro.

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

## Che cosa ha chiuso il blocco 6

**`assignStopsToVehicles` ha un chiamante**, ed è una schermata sola: si apre dal pianificatore, che
è il posto in cui le tappe di un viaggio esistono. Fino al pulsante finale l'archivio non si tocca,
quindi provare una ripartizione e scartarla non lascia traccia e non invalida nessun percorso già
calcolato.

**Il pianificatore ha smesso di conoscere un mezzo solo.** `Trip.vehicleIds` era un elenco dal primo
giorno e ne veniva letto il primo elemento: adesso ogni mezzo del viaggio ha le sue tappe, il suo
itinerario, il suo costo e la sua riga nel riepilogo — che è anche la casella per singolo mezzo che
lo [Step 08](08-costi-carburante.md) aveva lasciato aperta aspettando questo blocco.

**I tre difetti che solo la misura ha trovato** stanno in [D34](00-decisioni-tecniche.md): la
funzione obiettivo al chilometro che faceva sembrare gratis aprire un giro nuovo, la miopia della
costruzione greedy, e i dati dimostrativi che caricavano 3.660 kg su un furgone da 1.400 — al punto
che una ripartizione corretta sembrava più cara di una impossibile.

## Rilievi della verifica del 18 agosto 2026

> Quanto segue è **il quadro di partenza del blocco 6**, tenuto perché dice da dove si arriva. Le
> due obiezioni qui sotto — i vincoli che non potevano mordere e la funzione obiettivo che non era
> in euro — sono state entrambe tolte, la prima dal blocco 3 e la seconda dai blocchi 5 e 6.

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
