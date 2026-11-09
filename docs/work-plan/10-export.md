# Step 10 — Esportazione e condivisione

> Stato: **[~] In corso — 0/15, 9 con generatore e senza interfaccia** · Taglia: **M** · Dipende da: Step 06, Step 08
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 10.

## Obiettivo

Portare il percorso fuori dall'applicazione: sul navigatore dell'autista, in un foglio di
viaggio cartaceo, o dentro un altro sistema.

## Task

### Formati geografici

- [~] GPX con punti di interesse e traccia, compatibile con i navigatori più diffusi — generatore puro in `src/services/export/`, manca l'interfaccia
- [~] KML/KMZ per Google Earth e Google My Maps — generatore puro in `src/services/export/`, manca l'interfaccia
- [~] GeoJSON del percorso completo, per interoperabilità tecnica — generatore puro in `src/services/export/`, manca l'interfaccia

### Formati tabellari

- [~] CSV delle tappe: sequenza, indirizzo, coordinate, orario previsto, carico, note — generatore puro in `src/services/export/`, manca l'interfaccia
- [~] CSV del rendiconto costi — generatore puro in `src/services/export/`, manca l'interfaccia
- [~] Esportazione completa in JSON di un viaggio, reimportabile — generatore puro in `src/services/export/`, manca l'interfaccia

### Dai report (arrivate dallo [Step 09](09-report-grafici.md), vedi [D14](00-decisioni-tecniche.md))

- [~] Esportazione dei dati di ogni grafico in CSV — generatore puro in `src/services/export/`, manca l'interfaccia
- [ ] Stampa del cruscotto in PDF

### Documenti

- [ ] Foglio di viaggio in PDF: intestazione company, dati mezzo e autista, elenco tappe con orari, spazio per le firme
- [ ] PDF con mappa statica del percorso
- [ ] Riepilogo costi in PDF

### Condivisione rapida

- [~] Generazione di un collegamento Google Maps con le tappe in sequenza — generatore puro in `src/services/export/`, manca l'interfaccia
- [~] Collegamento Waze per la tappa successiva — generatore puro in `src/services/export/`, manca l'interfaccia
- [ ] Copia negli appunti dell'elenco indirizzi
- [ ] Codice QR del percorso, da inquadrare con il telefono dell'autista

## Definizione di completato

Il GPX esportato si apre correttamente in un'applicazione di navigazione, il PDF del foglio
di viaggio è stampabile e leggibile, e il collegamento Google Maps apre l'itinerario con
tutte le tappe nell'ordine giusto.

## Nota di sequenza

Le due caselle di esportazione dei report stavano anche nello Step 09. Erano lo stesso lavoro contato
due volte, e per questo non veniva fatto in nessuno dei due piani. **Il generatore CSV va scritto una
volta sola** — tappe, rendiconto costi e serie dei grafici sono tre chiamanti dello stesso modulo — e
lo stesso vale per il PDF.

## Note

Google Maps limita a poche tappe per collegamento: per percorsi lunghi va suddiviso in più
collegamenti, oppure si privilegia il GPX. Da verificare il limite corrente in fase di
implementazione.
