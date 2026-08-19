# Step 08 — Costi, carburante e impostazioni

> Stato: **[~] In corso — 23/28 fatti, 1 a metà** · Taglia: **L** · Dipende da: Step 06
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 5, **chiuso il 19 agosto 2026**
> per la parte che il blocco comprendeva — [D33](00-decisioni-tecniche.md). La casella del dettaglio
> per singolo mezzo era stata lasciata aperta apposta per il blocco 6, e il blocco 6 l'ha chiusa.
>
> **Le caselle sono 28 e non 27**: il blocco ne ha aggiunta una — «una formula sola» — che non era
> nel piano e che nasce dal rilievo della verifica sull'ottimizzatore. Le cinque ancora aperte hanno
> ciascuna il motivo scritto accanto, e tre di esse appartengono ad altri blocchi.

## Obiettivo

Trasformare chilometri e ore in euro, con un rendiconto per viaggio e per mezzo.

## Task

### Impostazioni globali

- [x] Pagina impostazioni con sezioni: carburanti, generali, servizi esterni, dati
- [x] Prezzo al litro per tipo di carburante: gasolio, benzina, GPL, metano. **AdBlue non c'è**;
      al suo posto è stato modellato l'elettrico, in €/kWh, che il piano non prevedeva. **Da oggi
      sono per azienda** e non una riga sola per tutte — [D33](00-decisioni-tecniche.md)
- [x] **Storico dei prezzi con data di validità** (un viaggio di marzo va valorizzato al prezzo di
      marzo). Tabella `fuelPrices`, `priceAt` di `src/services/fuelPrices.ts`, e un elenco con
      aggiunta ed eliminazione nelle impostazioni. **La regola che va conosciuta è il ripiego**: un
      viaggio più vecchio di tutto lo storico prende il prezzo **più vecchio conosciuto**, e non
      quello di oggi — che è il difetto da togliere — né zero, che farebbe crollare in silenzio un
      consuntivo chiuso
- [ ] Valuta, unità di distanza, formato date. **Non fatta, e il motivo va scritto**: la valuta è
      `'EUR'` letterale in tutto il modello e in `format.ts`, e un selettore che non converte nulla
      sarebbe un campo che promette ciò che non fa. Le unità di distanza sono una scelta di progetto
      dichiarata (metri nel modello, chilometri in lettura), non una preferenza. Si riapre quando
      esiste una seconda valuta vera
- [x] Costo orario autista predefinito e stima pedaggi al km. **Anche questi per azienda** da oggi
- [x] Inserimento e verifica della chiave API del servizio di routing. **Chiuso dal blocco 7**: il
      pulsante «Verifica» in `RoutingServiceCard` fa una vera chiamata di prova a ORS (geocoding, il
      più economico in quota fra gli endpoint utili — 1000/giorno a 100/min contro i 2000/giorno a
      40/min delle direzioni), cancellabile con `AbortController`, con tre esiti distinti (valida, non
      valida, irraggiungibile) invece del solo controllo «stringa non vuota» di prima
- [ ] Parametri di ottimizzazione predefiniti: durata massima turno, orario di lavoro · _fuori
      sequenza: si aprono insieme ai vincoli morbidi dello [Step 07](07-ottimizzazione-vrp.md), che
      sono il loro unico consumatore_. Era «rimandata al blocco 6», e il blocco 6 ha deciso di **non**
      fare i vincoli morbidi ([D34](00-decisioni-tecniche.md)): la casella è rimasta senza casa
      insieme a loro, ed è il blocco 6 ter ad averlo notato. Scritti prima del proprio consumatore
      sarebbero campi che nessuno legge, cioè l'errore che [D16](00-decisioni-tecniche.md) ha appena
      finito di togliere con `Company.color`

### Motore di calcolo

- [x] Modulo puro di calcolo costi, completamente testabile — **e ora collaudato davvero**: 21 casi
      in `src/services/costs.test.ts`
- [x] Carburante: `distanza ÷ km/l × prezzo al litro`, **con il prezzo storicizzato alla data del
      viaggio**. `CostInput` riceve `date`, ed è obbligatoria: un valore predefinito a «oggi» avrebbe
      lasciato il difetto in piedi per ogni chiamante distratto, cioè nel modo in cui era già successo
- [x] Costo al km aggiuntivo per usura, pneumatici e manutenzione. **Affiancato dal costo reale
      ricavato dal registro** — decisione del committente, [D33](00-decisioni-tecniche.md): è un
      confronto, non un ingrediente del calcolo
- [x] Costo fisso per viaggio
- [x] Costo autista sulle ore effettive, guida più tempi di servizio
- [x] Stima pedaggi
- [x] **Una formula sola.** `optimizer.costPerKm` non ricalcola più carburante e pedaggi per conto
      suo: chiama `computeCost`. Era il rilievo più insidioso della verifica — l'ottimizzatore
      assegnava le tappe a costi diversi da quelli poi rendicontati
- [ ] Possibilità di sovrascrivere manualmente qualsiasi voce con il valore reale a consuntivo ·
      _fuori sequenza, con la casella gemella del rendiconto qui sotto_. Vale da sola quanto un
      blocco intero — serve un **modello del consuntivo**, non un campo — e le due si fanno insieme
      o non si fanno. La condizione che le farebbe entrare in un blocco è una decisione del
      committente, ed è la sola domanda ancora aperta di questo step

### Rendiconto viaggio

- [x] Riepilogo costi del viaggio, con ripartizione per voce. Su un plug-in la voce si chiama
      «Carburante ed energia» e mostra **litri e kilowattora**, perché il conto comprende entrambi
- [x] Dettaglio per singolo mezzo nei viaggi multi-mezzo. **Chiuso dal blocco 6**, che è dove un
      viaggio ha più di un mezzo davvero. Non è il totale spartito: è `computeCost` sul percorso di
      quel mezzo, con il suo consumo, la sua motorizzazione e il suo costo orario. Nel riepilogo del
      pianificatore compare **solo quando i mezzi sono più di uno** — con un mezzo solo ripeterebbe
      il totale riga per riga
- [~] Costo per tappa e costo per consegna
- [ ] Confronto tra costo preventivato e costo a consuntivo. Vedi la casella del consuntivo manuale:
      sono la stessa cosa vista da due lati, e si fanno insieme o non si fanno
- [x] Indicatori: consumo stimato in litri **e in kWh**, costo al km, emissioni CO₂ stimate — con la
      CO₂ ripartita fra i due tratti del plug-in, perché la corrente non emette allo scarico

### Test

- [x] Test del calcolo con valori noti verificati a mano. `src/services/costs.test.ts`: i 150 € della
      definizione di completato, la somma delle cinque voci, i tempi di servizio, il ripiego sulla
      tariffa dell'azienda. **I valori attesi sono calcolati a mano nei commenti** e non ripresi dal
      codice: un test che rifà la stessa formula verifica solo che la funzione sia sé stessa
- [x] Test della selezione del prezzo storico corretto in base alla data. `fuelPrices.test.ts`, 15
      casi: le tre regole, il giorno stesso della validità, i giorni contro gli istanti, la parità
      sciolta dal `createdAt`, l'indipendenza dall'ordine — su **entrambi** i rami della regola. Più `pricingMigration.test.ts`, che
      verifica la proprietà che conta: **dopo la migrazione un viaggio passato costa quanto costava**
- [x] Test dei casi limite: consumo mancante, distanza nulla, mezzo elettrico — più il carburante
      senza prezzo, e i tre casi del plug-in

## Definizione di completato

Un viaggio di 300 km con un camion da 3,5 km/l e gasolio a 1,75 €/l riporta un costo
carburante di circa 150 €, e il rendiconto mostra chiaramente da dove viene ogni voce.

### Motorizzazioni ibride e plug-in

Questa sezione **assorbe le caselle che stavano anche nello [Step 03](03-company-flotta.md)**: erano
lo stesso lavoro scritto in due documenti e contato due volte. Il perché in
[D14](00-decisioni-tecniche.md). Nello Step 03 resta il solo contrassegno visivo, che non dipende dal
modello dei costi.

- [x] Aggiungere **ibrido** e **ibrido plug-in** alle motorizzazioni. **Non a `FuelType`**: è nato
      `Powertrain`, perché un ibrido non si rifornisce di ibrido e un prezzo dell'ibrido non esiste —
      [D33](00-decisioni-tecniche.md)
- [x] Modellare le **due fonti di energia** del plug-in: `electricRangeKm`,
      `consumptionKwhPer100Km` e `consumptionKmPerL`. L'ipotesi dichiarata è che il mezzo **parta
      carico a ogni percorso**, perché si ricarica alla sede fra un giro e l'altro
- [x] Calcolo costi a due tratti: finché la tratta resta dentro l'autonomia elettrica si paga
      l'energia, oltre si paga il carburante. `CostBreakdown` guadagna `energyKwh`, e `fuelLiters`
      torna a significare **solo litri**
- [x] Emissioni CO₂ coerenti con la ripartizione fra i due tratti: escono solo dai chilometri
      termici. Verificato a mano — 200 km con 60 di autonomia bruciano 14 litri e emettono 36,96 kg,
      contro i 52,8 kg dello stesso mezzo senza parte elettrica
- [x] Test dei casi limite: tratta interamente elettrica, tratta interamente termica, e la
      tratta che attraversa il punto di passaggio — più il caso esatto al punto di passaggio

## Che cosa ha chiuso il blocco 5, e che cosa resta

**Chiuso il 19 agosto 2026.** Il perché di ogni scelta sta in [D33](00-decisioni-tecniche.md); qui
c'è solo che cosa è successo alle caselle.

**Il prezzo storicizzato c'è, e non ha cambiato un numero già mostrato.** Misurato nel browser prima
e dopo la migrazione, sugli stessi otto mesi di dati dimostrativi: 60.218 € su 40 viaggi e 59.259 €
su 50, con le righe di confronto fra mezzi e le tappe più visitate **identiche al centesimo**. Poi,
aggiungendo un prezzo del gasolio a 1,20 € dal 1° gennaio, il totale è sceso a 53.579 € ed è tornato
a 60.218 € togliendolo.

**I quattro rilievi della verifica del 18 agosto sono chiusi tutti e quattro:** il prezzo storicizzato
esiste davvero, i test sul calcolo costi sono 21 più 13 sulla selezione del prezzo, la doppia formula
dell'ottimizzatore è sparita. La verifica **formale** della chiave API era rimasta, e non era di
questo blocco — **il blocco 7 l'ha chiusa** con una vera chiamata di prova.

**Le cinque caselle ancora aperte hanno ciascuna il proprio motivo scritto accanto**, e tre
appartengono ad altri blocchi: il dettaglio per mezzo nei viaggi multi-mezzo e i parametri di
ottimizzazione sono del blocco 6, la valuta non ha un secondo caso d'uso. Il consuntivo manuale e il
confronto preventivo/consuntivo sono la stessa cosa vista da due lati, e valgono da soli quanto
questo blocco.

**Una cosa non prevista dal piano è entrata**, ed è la risposta del committente alla domanda che
[D21](00-decisioni-tecniche.md) aveva lasciato aperta: il costo di usura ricavato dal registro
**si affianca** a `costPerKmExtra` invece di sostituirlo, e si vede nella scheda del mezzo con il
periodo e i chilometri su cui è calcolato.

## Rilievi della verifica del 18 agosto 2026

Il contatore diceva 12/22, ma le caselle sono 27 — la sezione sulle motorizzazioni era stata aggiunta
senza aggiornare il totale — e le spuntate meritate sono 8.

**Il buco più grave è il prezzo storicizzato, ed era segnato come fatto.** La casella recita "con il
prezzo storicizzato alla data del viaggio", ma `CostInput` non riceve nemmeno una data: il prezzo
letto è sempre quello corrente. La conseguenza non resta dentro questo step:
`src/features/reports/analytics.ts` costruisce le serie mensili **rivalorizzando ogni viaggio passato
al prezzo di oggi**, che è esattamente ciò che le Note qui sotto indicano come motivo per cui la
funzionalità serve. È la ragione per cui questo blocco precede il resto dei report nella nuova
sequenza.

**Zero test sul calcolo dei costi**, benché la casella "modulo puro, completamente testabile" sia
spuntata — e lo è a ragione, il modulo è puro davvero: unico import di soli tipi. È il debito più
economico da estinguere di tutto il progetto: un solo file chiude tre caselle, e `CLAUDE.md` impone
comunque il `critic` su ogni modifica al calcolo costi.

**Attenzione a una duplicazione che morde:** `src/services/optimizer.ts` ha una propria `costPerKm`
che ricalcola carburante e pedaggi per conto suo. Introdurre qui il prezzo storicizzato o il plug-in
senza toccare anche quella significa far assegnare all'ottimizzatore le tappe a costi diversi da
quelli poi rendicontati. La correzione giusta è far chiamare `computeCost` all'ottimizzatore, non
allineare due formule a mano. I chiamanti di `computeCost` da aggiornare insieme sono già quattro.

~~**La verifica della chiave API è solo formale:** si controlla che la stringa non sia vuota, non si
fa alcuna chiamata di prova.~~ **Chiuso dal blocco 7** — vedi sopra.

## Note

Il prezzo carburante storicizzato è il dettaglio che rende utile la sezione grafici: senza,
tutti i viaggi passati verrebbero rivalorizzati al prezzo di oggi e i confronti mensili
perderebbero significato.

**Il plug-in non è un valore in più nell'elenco delle motorizzazioni.** Un mezzo a gasolio si
descrive con un consumo (`km/l`) e un prezzo (`€/l`); un plug-in ne ha due di ciascuno e un punto
in cui passa dall'uno all'altro. Il tipo `FuelType` e i campi `consumptionKmPerL` e
`fuelPrices` del modello dati oggi assumono una sola fonte di energia: aggiungere `plugin` senza
toccare quella struttura produrrebbe costi sbagliati in silenzio, che è il peggior modo di
sbagliare per un'applicazione che serve proprio a calcolare i costi. L'ibrido semplice, invece,
si può rappresentare con un consumo medio unico: è il plug-in a richiedere il modello a due
tratti, perché è l'unico che si ricarica dalla rete.
