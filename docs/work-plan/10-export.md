# Step 10 — Esportazione e condivisione

> Stato: **[ ] Da fare** · Taglia: **M** · Dipende da: Step 06, Step 08

## Obiettivo
Portare il percorso fuori dall'applicazione: sul navigatore dell'autista, in un foglio di
viaggio cartaceo, o dentro un altro sistema.

## Task

### Formati geografici
- [ ] GPX con punti di interesse e traccia, compatibile con i navigatori più diffusi
- [ ] KML/KMZ per Google Earth e Google My Maps
- [ ] GeoJSON del percorso completo, per interoperabilità tecnica

### Formati tabellari
- [ ] CSV delle tappe: sequenza, indirizzo, coordinate, orario previsto, carico, note
- [ ] CSV del rendiconto costi
- [ ] Esportazione completa in JSON di un viaggio, reimportabile

### Documenti
- [ ] Foglio di viaggio in PDF: intestazione company, dati mezzo e autista, elenco tappe con orari, spazio per le firme
- [ ] PDF con mappa statica del percorso
- [ ] Riepilogo costi in PDF

### Condivisione rapida
- [ ] Generazione di un collegamento Google Maps con le tappe in sequenza
- [ ] Collegamento Waze per la tappa successiva
- [ ] Copia negli appunti dell'elenco indirizzi
- [ ] Codice QR del percorso, da inquadrare con il telefono dell'autista

## Definizione di completato
Il GPX esportato si apre correttamente in un'applicazione di navigazione, il PDF del foglio
di viaggio è stampabile e leggibile, e il collegamento Google Maps apre l'itinerario con
tutte le tappe nell'ordine giusto.

## Note
Google Maps limita a poche tappe per collegamento: per percorsi lunghi va suddiviso in più
collegamenti, oppure si privilegia il GPX. Da verificare il limite corrente in fase di
implementazione.
