# Step 09 — Report e grafici

> Stato: **[~] In corso — 9/18 punti completati** · Taglia: **L** · Dipende da: Step 08

## Obiettivo
Rispondere alle domande gestionali: quanto spendo, dove vado più spesso, dove posso
ottimizzare.

## Task

### Infrastruttura
- [x] Livello di aggregazione che interroga il database e produce le serie temporali
- [ ] Filtri globali del cruscotto: intervallo di date, company, mezzi selezionati
- [ ] Cache dei risultati aggregati, invalidata quando cambiano i viaggi
- [x] Configurazione condivisa dei grafici: palette coerente, formattazione, tema chiaro e scuro

### Cruscotto analitico
- [x] Riquadri di sintesi del periodo: costo totale, km totali, viaggi, consegne, costo medio per consegna
- [x] Variazione rispetto al periodo precedente, con indicazione della direzione
- [x] Andamento mensile dei costi, suddiviso per voce
- [x] Andamento mensile dei chilometri per mezzo
- [x] Confronto tra mezzi: costo al km, consumo reale, utilizzo
- [x] Classifica delle tappe più visitate, con frequenza e costo associato
- [x] Distribuzione dei viaggi per giorno della settimana
- [ ] Mappa di calore geografica delle consegne

### Suggerimenti di ottimizzazione
- [ ] Individuazione di tappe visitate più volte nella stessa settimana in viaggi diversi
- [ ] Segnalazione di mezzi con basso fattore di riempimento
- [ ] Segnalazione di percorsi ripetuti che potrebbero essere accorpati
- [ ] Confronto tra consumo dichiarato e consumo effettivo, per individuare anomalie

### Esportazione
- [ ] Esportazione dei dati di ogni grafico in CSV
- [ ] Stampa del cruscotto in PDF

## Definizione di completato
Con almeno tre mesi di viaggi registrati, il cruscotto mostra andamenti coerenti, i filtri
sono reattivi, e almeno un suggerimento di ottimizzazione risulta effettivamente sensato
alla verifica manuale.

## Note
I suggerimenti devono essere pochi e affidabili. Un cruscotto che segnala venti
"opportunità" generiche viene ignorato dopo due giorni; uno che ne segnala una vera al mese
viene guardato ogni lunedì.
