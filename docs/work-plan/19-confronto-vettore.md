# Step 19 — Confronto fra vettore e mezzo proprio

> Stato: **[~] In corso — 6/21 fatti, 1 a metà** · il modello del vettore è fatto (blocco 10 bis, prima ondata), schermata e confronto no · Taglia: **L** · Dipende da: Step 03 (mezzi), Step 06 (itinerario), Step 08 (costi), Step 15 (comparatore)
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 10 bis, subito dopo l'export. Non dipende da [D27](00-decisioni-tecniche.md) né dal guscio desktop: nessuna casella di questo step tocca Electron, e il blocco 11 può precederlo senza conseguenze.

## Il punto

Oggi l'applicazione sa dire **quanto costa fare una consegna con un proprio mezzo** e **con quale dei
propri mezzi conviene**. Non sa dire la domanda che precede tutte e due: _conviene farla con un mezzo
nostro, o darla a un vettore?_

La domanda nasce da un foglio di calcolo che l'azienda usa oggi, sette fogli e circa mille formule,
tutte `IF`, `INDEX/MATCH` e somme. Non c'è nessun calcolo difficile da portare: **la difficoltà è che
metà del foglio descrive qualcosa che il modello dei dati non ha** — un fornitore di trasporto con un
listino per zona e fascia di peso — e l'altra metà esiste già e va **riusata, non riscritta**.

## Che cosa fa il foglio, e dove va

| Nel foglio                                                                           | Nel prodotto                                                                                           |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Anagrafica dei mezzi: portata, consumo, alimentazione                                | **Esiste**: `Vehicle` (`capacityKg`, `consumptionKmPerL`, `fuelType`). Il consumo si inserisce in km/L |
| Gasolio = litri × prezzo                                                             | **Esiste**: `computeCost` e `FuelPrice` datato                                                         |
| Usura al chilometro                                                                  | **Esiste**: `Vehicle.costPerKmExtra`                                                                   |
| Autista = (guida + sosta) × costo orario                                             | **Esiste**: `driverCostPerHour`, `Stop.serviceMinutes`, `durationS`                                    |
| Viaggio di andata e ritorno dalla sede                                               | **Esiste**: `Depot` e `Trip.returnToDepot`                                                             |
| Peso contro portata                                                                  | **Esiste**: `Stop.demandKg` e `assignmentConstraints.ts`                                               |
| «Il mezzo più economico e di quanto»                                                 | **Esiste**: `compareVehicles`, pura, riceve l'itinerario già calcolato                                 |
| Tariffa del vettore: forfait, €/q.le per fascia, accessori, IVA                      | **Non esiste.** È il cuore dello step                                                                  |
| Località → zona tariffaria del vettore                                               | **Non esiste.** `Place` e `Stop` non hanno regione; il geocoder la restituisce e non viene salvata     |
| Pedaggio reale per destinazione                                                      | **Approssimato**: `distanceKm × tollPerKm`, tariffa piatta                                             |
| Limite di ore della giornata, con l'avviso «servono pernottamento o secondo autista» | **Non esiste**                                                                                         |
| Contrassegno sì/no                                                                   | **Non esiste**, e non deve diventare un campo di `Stop` senza una ragione in più                       |
| Costo per kg, vettore e mezzo proprio con e senza autista                            | **Non esiste** come schermata; i dati ci sono (`CostBreakdown.driverCost` è già separato)              |
| Tabella di tutti i capoluoghi per un peso e un mezzo («Consegne nostre»)             | **Non esiste.** Vuole i chilometri di tutte le destinazioni, quindi quota del servizio di routing      |

**Con gli input giusti `computeCost` riproduce i numeri del foglio**, salvo due differenze da
dichiarare e non da nascondere: il foglio usa **pedaggi reali** e una **velocità fissa di 85 km/h**,
il prodotto un pedaggio a tariffa piatta e la durata dell'itinerario calcolato.

## Decisioni da prendere prima di scrivere codice

**Prese il 9 novembre 2026: le cinque raccomandazioni, come scritte** ([D43](00-decisioni-tecniche.md)). Restano qui sotto con il loro motivo.

1. **Zona = regione, sempre?** Nel foglio sì. Se il vettore un giorno raggruppa per altro («Nord-Est»,
   «isole»), la zona diventa un insieme di regioni. _Raccomandazione:_ il listino mappa **regioni a una
   zona**, con la regione come identità predefinita — costa una colonna in più e non vincola.
2. **Un vettore o più?** Il foglio ne ha uno. _Raccomandazione:_ il modello ne ammette più di uno
   (una tabella, non una riga), la schermata ne mostra uno finché non ne esiste un secondo. Il costo è
   lo stesso; il rimedio dopo, con un solo vettore cablato, sarebbe una migrazione.
3. **Il listino è datato come il carburante, o si sovrascrive?** L'offerta ha una data e una validità.
   _Raccomandazione:_ **riga che si aggiunge**, come `FuelPrice` — [D33](00-decisioni-tecniche.md).
   Per un confronto che non si registra non serve; serve il giorno in cui lo si registra, ed è
   l'ultima casella di questo step.
4. **Dove si apre?** Da una tappa del pianificatore, da una voce di navigazione propria, o da tutte e
   due. _Raccomandazione:_ **un ingresso solo** nella prima versione, dalla tappa: è lì che il peso e
   la destinazione esistono già.
5. **Solo titolari aziendali.** Un garage personale non ha merci da spedire. _Raccomandazione:_ la
   voce non compare per `kind: 'personal'`, e lo dice la specie come per `activeCostItems`, **non** un
   controllo a parte.

## Task

### Il modello del vettore

- [x] **Entità `Carrier` e listino per zona**: nome, validità, e per ogni zona il forfait fino alla soglia, il €/q.le della seconda fascia e quello oltre. **Un campo vuoto è ammesso** — la zona senza forfait esiste davvero — e vuol dire «tariffa mancante», non zero
- [x] **Soglie e voci accessorie come parametri del listino**: fine del forfait, fine della seconda fascia, adeguamento carburante in percentuale sul solo trasporto, diritto fisso per DDT, assicurazione al kg, contrassegno fisso, aliquota IVA. Nessuna costante nel codice: il foglio documenta che alcune di queste voci stanno in fattura e **non** nell'offerta
- [x] **Persistenza**: le tabelle nuove con la propria `version(n)` di Dexie, **il passo in `src/db/backupUpgrades.ts` con l'innalzamento di `BACKUP_SCHEMA_VERSION`**, e il test che apre un backup esportato prima — [D31](00-decisioni-tecniche.md). I due numeri di versione sono diversi apposta
- [x] **Repository e hook di lettura**: `carrierRepo` in `src/db/repositories.ts`, l'hook in `src/app/data.ts`, il vettore archiviabile come le altre anagrafiche ([D32](00-decisioni-tecniche.md)). L'interfaccia non importa mai Dexie (H4)
- [x] **`carrierCost`, funzione pura** in `src/services/`: il prezzo al quintale si applica a **tutto** il peso, non a scaglioni; voce per voce; una tariffa mancante è uno **stato**, non un numero. Test sui valori che la fattura ha confermato (390 kg in Toscana a 0,29 €/kg = 113,10 €; 550 kg in Puglia = 159,50 €)
- [x] **L'avviso di soglia non continua lo restituisce la funzione**, non lo decide l'interfaccia: in alcune zone 201 kg costano meno di 200 kg (Toscana 58,29 € contro 60 €, Puglia 64,32 € contro 80 €) e lo stesso accade fra 500 e 501. Il vettore va interpellato; l'applicazione deve almeno dirlo

### La zona

- [~] **La regione del geocoder si salva** (campo opzionale su `Place` e su `Stop`: nessuna riga esistente risponderebbe male senza, quindi nessuna migrazione — criterio di [D39](00-decisioni-tecniche.md)), il listino la mappa a una zona, e **quando manca si sceglie a mano**. Un luogo senza regione non deve dare una tariffa inventata
  - _A metà:_ fatti il campo su `Place` e `Stop`, la regione **canonica** nel risultato del geocoder (`src/entities/carrierRegions.ts`, Pelias `macroregion`, Nominatim `address.state`), la mappa regione → zona e lo stato `no_region` di `carrierCost`. Mancano la scelta a mano e il **salvataggio**: le schermate che costruiscono tappe e luoghi dal risultato del geocoder (`StopSearchBox`, `TripPlannerPage`, `PlacesPage`, `LocationPicker`) non passano ancora `region`, quindi in archivio non arriva — seconda ondata

### Il confronto

- [ ] **La schermata**: località, peso, contrassegno sì/no, mezzo; in uscita tre righe — vettore, mezzo proprio, mezzo proprio con autista — con costo, costo al kg e **quale conviene e di quanto**, in euro e in percentuale
- [ ] **Una formula sola per il mezzo proprio**: `compareVehicles` e `computeCost`, nessuna copia. È la regola per cui `costPerKm` fu tolto da `optimizer.ts` ([D34](00-decisioni-tecniche.md)): due schermate che sullo stesso viaggio dicono due numeri
- [ ] **La portata esclude, e dice perché**: un mezzo che non porta il peso non entra nel «più economico» e mostra «oltre portata». Il vincolo è quello di `assignmentConstraints.ts`, **condiviso** con la ripartizione e la riverifica — non una copia scritta qui
- [ ] **Costo al kg e autista mostrato incluso ed escluso**: `CostBreakdown.driverCost` è già separato, quindi è una presentazione e non un calcolo
- [ ] **Il pedaggio parte dalla stima e si può sovrascrivere con l'importo noto**, e la schermata dice quale dei due sta usando: «stimato» e «inserito» non sono la stessa cosa e il foglio ha sempre avuto il secondo
- [ ] **Il limite di ore della giornata** (parametro per azienda in `CompanySettings`, predefinito dieci) e l'avviso quando durata più sosta lo supera: «servono pernottamento o secondo autista, costi non inclusi». **Un parametro per azienda, non in `Settings`**: se cambiando azienda la risposta cambia, non va lì
- [ ] **L'IVA è dichiarata sulla schermata**: il vettore si mostra esclusa e inclusa, e il confronto avviene sull'**imponibile**, perché il costo del mezzo proprio è senza IVA. Confrontare un lordo con un netto darebbe ragione al mezzo proprio in silenzio
- [ ] **Il caso del foglio come test**: il viaggio dal punto di partenza a Firenze, 737 kg, furgone da 1.820 kg di portata — vettore 224,08 € imponibile, mezzo proprio 266,65 €, con autista 403,83 €. Il test riceve **chilometri e ore del foglio** e il pedaggio come importo inserito: deve tornare al centesimo, e dichiara perché con un itinerario calcolato non lo farà
- [ ] **I dati reali si caricano dall'interfaccia**: mezzi, sedi e listino del foglio **non entrano nel seed dimostrativo**. Contengono targhe e prezzi di un'azienda vera, e il repository non è il posto

### Fuori sequenza, con la condizione che le farebbe entrare in un blocco

- [ ] **Pedaggio sui soli chilometri a pedaggio e per classe del mezzo** — condizione: il committente sceglie le proposte [24](proposte-da-valutare.md) e [37](proposte-da-valutare.md). Il confronto di questo step regge senza: sulle tratte autostradali lunghe la tariffa piatta cade vicino al reale, sbaglia sulle corte e urbane
- [ ] **Il vettore come mezzo virtuale nella ripartizione, con costo per tappa** — condizione: la prima versione è in uso e dice che si vuole decidere **tappa per tappa** dentro un giro. Vuole una decisione nuova su [D34](00-decisioni-tecniche.md): il vettore non paga costo fisso né autista e si paga a consegna, quindi `marginalCost` non lo descrive
- [ ] **Listino interno: il costo di tutte le destinazioni per un peso e un mezzo** (il foglio «Consegne nostre») — condizione: servono i chilometri di ogni destinazione, o come tabella calcolata una volta per sede, o a una chiamata di routing per destinazione, che costa **quota** — [R02](rischi-e-note.md)
- [ ] **Registrare il confronto come decisione e confrontarlo col consuntivo**, con il listino alla data — condizione: la risposta del committente sul consuntivo dello [Step 08](08-costi-carburante.md), che è la stessa cosa vista da due lati
- [ ] **Importare destinazioni e listino da CSV o foglio** — condizione: esiste un lettore CSV, cioè la proposta [47](proposte-da-valutare.md). Il lato lettura va progettato sapendo che il blocco 10 ne scrive il lato scrittura

## Che cosa il blocco non fa, ed è deliberato

- **Non decide quali tappe di un giro dare al vettore.** È un altro problema, con un'altra unità di conto: il vettore si paga a consegna, il mezzo a giro. È la quarta casella fuori sequenza.
- **Non riscrive il calcolo del mezzo proprio.** Se un numero non torna con il foglio, la domanda è se la differenza è una di quelle dichiarate — pedaggio, durata — prima di toccare `computeCost`.
- **Non porta i km «da Treviso più sei» del foglio.** Il foglio parte dal centro di una città e aggiunge a mano i chilometri fino alla sede, perché il calcolatore online non partiva da lì. Nel prodotto la sede **è** il punto di partenza: la correzione sparisce.
- **Non porta il coefficiente 1,2 fra consumo reale e libretto.** Si inserisce il consumo già moltiplicato in `actualConsumptionKmPerL`. Distinguere un consumo **stimato** da uno **confermato** è la proposta [35](proposte-da-valutare.md), e non è di questo step.

## Da confermare, fuori dal codice

I dati che il foglio dichiara incerti sono rischio e non lavoro: stanno in [R09](rischi-e-note.md), con
la condizione che li chiude. Se restano incerti il confronto funziona lo stesso, ma **deve dirlo**.

## Definizione di completato

Con i dati reali caricati dall'interfaccia, la schermata dà per il caso del foglio gli stessi tre
numeri del foglio — uguali al centesimo quando i chilometri e il pedaggio sono quelli inseriti — e dice
quale conviene e di quanto. Un mezzo che non porta il peso non compare fra i candidati e lo dice. Una
zona senza tariffa dice «tariffa mancante» invece di zero. Il test sul backup esportato **prima** del
blocco passa, e l'applicazione non cambia comportamento per un titolare senza vettori.

## Disciplina

Il `supervisor` sul piano **prima** di scrivere: tocca più di tre file, cambia lo schema Dexie e porta
un'entità nuova. Il `critic` a fine lavoro, comunque: tocca `src/db/` e un calcolo di costi. La
schermata si misura con la skill `measure-screen` alle cinque larghezze, e il blocco si chiude con
`close-block`.
