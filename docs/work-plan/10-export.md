# Step 10 — Esportazione e condivisione

> Stato: **[~] In corso — 5/15 fatti, 9 a metà** · Taglia: **M** · Dipende da: Step 06, Step 08
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 10.

## Obiettivo

Portare il percorso fuori dall'applicazione: sul navigatore dell'autista, in un foglio di
viaggio cartaceo, o dentro un altro sistema.

## Task

### Formati geografici

- [~] GPX con punti di interesse e traccia, compatibile con i navigatori più diffusi — menu «Esporta» del pianificatore (`src/features/export/`); il download è provato nel browser, **il file non è stato aperto in un navigatore reale**
- [~] KML/KMZ per Google Earth e Google My Maps — menu «Esporta» del pianificatore; **non aperti in Google Earth né in My Maps**
- [x] GeoJSON del percorso completo, per interoperabilità tecnica — menu «Esporta» del pianificatore

### Formati tabellari

- [x] CSV delle tappe: sequenza, indirizzo, coordinate, orario previsto, carico (senza note: D49) — menu «Esporta» del pianificatore
- [x] CSV del rendiconto costi — per viaggio dal menu del pianificatore, per mese dal menu dei report
- [~] Esportazione completa in JSON di un viaggio, reimportabile — l'esportazione c'è nel menu; **manca l'importazione** (il lettore `parseTripExport` esiste, la schermata e la scrittura in `src/db/` no). Si chiude con l'importazione

### Dai report (arrivate dallo [Step 09](09-report-grafici.md), vedi [D14](00-decisioni-tecniche.md))

- [x] Esportazione dei dati di ogni grafico in CSV — menu «Esporta» dei report, stessi dati filtrati dei grafici (heatmap e manutenzione esclusi: non sono serie)
- [~] Stampa del cruscotto in PDF — pulsante «Stampa» (`window.print()`, il PDF lo dà «Salva come PDF»); layout verificato a video con le regole simulate, **la finestra di stampa vera e i grafici sulla carta non sono verificati**

### Documenti

- [~] Foglio di viaggio in PDF: intestazione company, dati mezzo e autista, elenco tappe con orari, spazio per le firme — dalla stampa del browser; documento verificato a video (nero su bianco), **`window.print()` non provato né in un browser con stampante né in Electron**
- [ ] PDF con mappa statica del percorso — **si apre quando serve un'immagine della mappa senza rete**: costa tasselli di Carto fuori dalla CSP o un rendering su canvas. Finché la stampa è del solo elenco, non si fa
- [~] Riepilogo costi in PDF — dalla stampa del browser, con le voci attive (D39) e la data dei prezzi (D33); stesso limite del foglio di viaggio: **stampa vera non provata**

### Condivisione rapida

- [~] Generazione di un collegamento Google Maps con le tappe in sequenza — elenco di collegamenti nel menu, diviso se il giro è lungo; **mai aperto in Google Maps**
- [~] Collegamento Waze per la tappa successiva — un collegamento per tappa (il modello non sa qual è la «successiva»); **mai aperto in Waze**
- [x] Copia negli appunti dell'elenco indirizzi — `navigator.clipboard` con ripiego sulla selezione; errore via `showError`
- [~] Codice QR del percorso, da inquadrare con il telefono dell'autista — `uqr` 0.1.3 (3,9 kB gzip, niente `eval`), un QR a richiesta per ogni collegamento nel dialogo; **manca la prova con uno scanner reale** (libreria scelta dal committente, D49)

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

**Privacy dei file (D49).** Le note delle tappe e il nome dell'autista compaiono nel foglio di viaggio stampato e **non** nei file: CSV delle tappe e del rendiconto, GPX, KML, KMZ, GeoJSON, JSON del viaggio. Il JSON resta di formato 1 (`drivers` vuoto, `notes` assente): i file scritti prima si leggono ancora. Restano nel JSON le note del viaggio, dei mezzi e delle sedi, che la decisione non nomina.

Google Maps limita a poche tappe per collegamento: per percorsi lunghi va suddiviso in più
collegamenti, oppure si privilegia il GPX. Da verificare il limite corrente in fase di
implementazione.
