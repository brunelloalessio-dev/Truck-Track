# Step 08 — Costi, carburante e impostazioni

> Stato: **[~] In corso — 8/27 fatti, 5 a metà** · Taglia: **L** · Dipende da: Step 06
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 5.

## Obiettivo

Trasformare chilometri e ore in euro, con un rendiconto per viaggio e per mezzo.

## Task

### Impostazioni globali

- [x] Pagina impostazioni con sezioni: carburanti, generali, servizi esterni, dati
- [~] Prezzo al litro per tipo di carburante: gasolio, benzina, GPL, metano. **AdBlue non c'è**;
  al suo posto è stato modellato l'elettrico, in €/kWh, che il piano non prevedeva
- [ ] Storico dei prezzi con data di validità (un viaggio di marzo va valorizzato al prezzo di marzo)
- [ ] Valuta, unità di distanza, formato date
- [x] Costo orario autista predefinito e stima pedaggi al km
- [~] Inserimento e verifica della chiave API del servizio di routing
- [ ] Parametri di ottimizzazione predefiniti: durata massima turno, orario di lavoro

### Motore di calcolo

- [x] Modulo puro di calcolo costi, completamente testabile
- [~] Carburante: `distanza ÷ km/l × prezzo al litro`, con il prezzo storicizzato alla data del viaggio
- [x] Costo al km aggiuntivo per usura, pneumatici e manutenzione
- [x] Costo fisso per viaggio
- [x] Costo autista sulle ore effettive, guida più tempi di servizio
- [x] Stima pedaggi
- [ ] Possibilità di sovrascrivere manualmente qualsiasi voce con il valore reale a consuntivo

### Rendiconto viaggio

- [x] Riepilogo costi del viaggio, con ripartizione per voce
- [ ] Dettaglio per singolo mezzo nei viaggi multi-mezzo
- [~] Costo per tappa e costo per consegna
- [ ] Confronto tra costo preventivato e costo a consuntivo
- [~] Indicatori: consumo stimato in litri, costo al km, emissioni CO₂ stimate

### Test

- [ ] Test del calcolo con valori noti verificati a mano
- [ ] Test della selezione del prezzo storico corretto in base alla data
- [ ] Test dei casi limite: consumo mancante, distanza nulla, mezzo elettrico

## Definizione di completato

Un viaggio di 300 km con un camion da 3,5 km/l e gasolio a 1,75 €/l riporta un costo
carburante di circa 150 €, e il rendiconto mostra chiaramente da dove viene ogni voce.

### Motorizzazioni ibride e plug-in

Questa sezione **assorbe le caselle che stavano anche nello [Step 03](03-company-flotta.md)**: erano
lo stesso lavoro scritto in due documenti e contato due volte. Il perché in
[D14](00-decisioni-tecniche.md). Nello Step 03 resta il solo contrassegno visivo, che non dipende dal
modello dei costi.

- [ ] Aggiungere **ibrido** e **ibrido plug-in** alle motorizzazioni
- [ ] Modellare le **due fonti di energia** del plug-in: autonomia elettrica in km, consumo
      elettrico in kWh/100 km e consumo del motore termico in km/l
- [ ] Calcolo costi a due tratti: finché la tratta resta dentro l'autonomia elettrica si paga
      l'energia, oltre si paga il carburante
- [ ] Emissioni CO₂ coerenti con la ripartizione fra i due tratti
- [ ] Test dei casi limite: tratta interamente elettrica, tratta interamente termica, e la
      tratta che attraversa il punto di passaggio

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

**La verifica della chiave API è solo formale:** si controlla che la stringa non sia vuota, non si fa
alcuna chiamata di prova.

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
