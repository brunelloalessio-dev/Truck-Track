# Step 06 — Pianificazione percorso per singolo mezzo

> Stato: **[~] In corso — 14/21 punti completati** · Taglia: **L** · Dipende da: Step 04, Step 05

## Obiettivo
Il cuore dell'applicazione: creare un viaggio, aggiungere tappe, ottenere l'itinerario reale
calcolato sul profilo del mezzo scelto.

## Task

### Gestione viaggi
- [x] Elenco viaggi della company con filtri per stato, data e mezzo
- [x] Creazione viaggio: nome, data, mezzo assegnato, sede di partenza e di arrivo
- [x] Stati del viaggio: bozza, pianificato, in corso, completato, annullato
- [ ] Duplicazione di un viaggio (le consegne ricorrenti sono la norma)

### Editor delle tappe
- [x] Interfaccia a due pannelli: elenco tappe a sinistra, mappa a destra, in sincronia
- [x] Aggiunta tappa da ricerca indirizzo, da rubrica o con clic diretto sulla mappa
- [ ] Riordino delle tappe con trascinamento
- [ ] Dettaglio tappa: carico in kg e m³, tempo di servizio, finestra oraria, priorità, note
- [ ] Campo "tipologia di mezzo richiesta" sulla singola tappa (usato nello Step 07)
- [x] Selezione incrociata: evidenziare una tappa nell'elenco la evidenzia sulla mappa
- [x] Eliminazione tappa con possibilità di annullare

### Calcolo dell'itinerario
- [x] Client di routing con interfaccia astratta e implementazione OpenRouteService
- [x] Costruzione del profilo veicolo dai dati del mezzo: peso, altezza, larghezza, lunghezza, assi, merci pericolose
- [x] Chiamata al profilo mezzi pesanti con i vincoli corretti
- [x] Decodifica della geometria e disegno del percorso sulla mappa
- [ ] Riepilogo per tratta: distanza, durata, orario di arrivo previsto
- [x] Ricalcolo automatico alla modifica delle tappe, con antirimbalzo
- [ ] Opzioni: evitare pedaggi, evitare traghetti, evitare autostrade
- [ ] Indicazioni stradali passo-passo in un pannello richiudibile
- [x] Ripiego su stima in linea d'aria quando il servizio non è disponibile, con avviso esplicito
- [x] Salvataggio del percorso calcolato per non ricalcolarlo a ogni apertura

## Definizione di completato
Si crea un viaggio con cinque tappe reali, si assegna un camion, e l'applicazione mostra
l'itinerario percorribile con distanza e durata credibili. Riaprendo il viaggio, il percorso
è già lì senza nuove chiamate al servizio.

## Note
Questo è il primo momento in cui l'applicazione è realmente utile. Vale la pena fermarsi qui
e usarla su casi veri prima di procedere: gli step successivi sono molto più solidi se
costruiti su un modulo di pianificazione già collaudato sul campo.
