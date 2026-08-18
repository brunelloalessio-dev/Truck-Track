# Step 04 — Cruscotto del mezzo

> Stato: **[~] In corso — 4/13 punti completati** · Taglia: **M** · Dipende da: Step 03

## Obiettivo
Cliccando su un mezzo si apre la sua pagina: tutto quello che riguarda quel veicolo in un
colpo d'occhio.

## Task

### Struttura
- [x] Rotta `/vehicles/:id` con intestazione: icona tipologia, nome, targa, stato, azioni rapide
- [ ] Organizzazione a schede: Panoramica · Dati tecnici · Viaggi · Costi · Manutenzione

### Panoramica
- [x] Riquadri KPI: km totali, km del mese, costo carburante del mese, viaggi completati, costo medio al km
- [ ] Prossimo viaggio pianificato con anteprima di mappa
- [ ] Avvisi: scadenze in arrivo, consumo anomalo rispetto alla media dichiarata

### Dati tecnici
- [x] Scheda completa in sola lettura con modifica in linea
- [ ] Riepilogo del profilo di routing che verrà usato per questo mezzo

### Viaggi
- [x] Elenco dei viaggi del mezzo con data, tappe, km, durata e costo
- [ ] Filtro per intervallo di date, accesso diretto al dettaglio viaggio

### Costi
- [ ] Andamento mensile del costo carburante di questo mezzo
- [ ] Confronto tra consumo dichiarato e consumo effettivo ricavato dai viaggi
- [ ] Ripartizione dei costi: carburante, costo al km, pedaggi, autista

### Manutenzione
- [ ] Registro interventi e scadenze, con aggiunta di nuove voci

## Definizione di completato
La pagina di un mezzo con viaggi già registrati mostra KPI corretti e coerenti con i dati,
e la navigazione tra le schede è fluida senza ricaricamenti.

## Note
Alcuni riquadri resteranno vuoti finché non esistono viaggi reali (Step 06) e costi
calcolati (Step 08). Vanno previsti stati vuoti curati fin da subito, non aggiunti dopo.
