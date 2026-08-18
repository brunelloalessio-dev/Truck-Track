# Step 08 — Costi, carburante e impostazioni

> Stato: **[~] In corso — 12/22 punti completati** · Taglia: **M** · Dipende da: Step 06

## Obiettivo
Trasformare chilometri e ore in euro, con un rendiconto per viaggio e per mezzo.

## Task

### Impostazioni globali
- [x] Pagina impostazioni con sezioni: carburanti, generali, servizi esterni, dati
- [x] Prezzo al litro per tipo di carburante: gasolio, benzina, GPL, metano, AdBlue
- [ ] Storico dei prezzi con data di validità (un viaggio di marzo va valorizzato al prezzo di marzo)
- [ ] Valuta, unità di distanza, formato date
- [x] Costo orario autista predefinito e stima pedaggi al km
- [x] Inserimento e verifica della chiave API del servizio di routing
- [ ] Parametri di ottimizzazione predefiniti: durata massima turno, orario di lavoro

### Motore di calcolo
- [x] Modulo puro di calcolo costi, completamente testabile
- [x] Carburante: `distanza ÷ km/l × prezzo al litro`, con il prezzo storicizzato alla data del viaggio
- [x] Costo al km aggiuntivo per usura, pneumatici e manutenzione
- [x] Costo fisso per viaggio
- [x] Costo autista sulle ore effettive, guida più tempi di servizio
- [x] Stima pedaggi
- [ ] Possibilità di sovrascrivere manualmente qualsiasi voce con il valore reale a consuntivo

### Rendiconto viaggio
- [x] Riepilogo costi del viaggio, con ripartizione per voce
- [ ] Dettaglio per singolo mezzo nei viaggi multi-mezzo
- [ ] Costo per tappa e costo per consegna
- [ ] Confronto tra costo preventivato e costo a consuntivo
- [x] Indicatori: consumo stimato in litri, costo al km, emissioni CO₂ stimate

### Test
- [ ] Test del calcolo con valori noti verificati a mano
- [ ] Test della selezione del prezzo storico corretto in base alla data
- [ ] Test dei casi limite: consumo mancante, distanza nulla, mezzo elettrico

## Definizione di completato
Un viaggio di 300 km con un camion da 3,5 km/l e gasolio a 1,75 €/l riporta un costo
carburante di circa 150 €, e il rendiconto mostra chiaramente da dove viene ogni voce.

### Motorizzazioni ibride e plug-in
- [ ] Aggiungere **ibrido** e **ibrido plug-in** alle motorizzazioni
- [ ] Modellare le **due fonti di energia** del plug-in: autonomia elettrica in km, consumo
      elettrico in kWh/100 km e consumo del motore termico in km/l
- [ ] Calcolo costi a due tratti: finché la tratta resta dentro l'autonomia elettrica si paga
      l'energia, oltre si paga il carburante
- [ ] Emissioni CO₂ coerenti con la ripartizione fra i due tratti
- [ ] Test dei casi limite: tratta interamente elettrica, tratta interamente termica, e la
      tratta che attraversa il punto di passaggio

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
