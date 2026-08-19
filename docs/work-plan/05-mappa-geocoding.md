# Step 05 — Mappa, ricerca luoghi e rubrica

> Stato: **[~] In corso — 14/20 fatti, 4 a metà** · Taglia: **L** · Dipende da: Step 02
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 7.

## Obiettivo

Avere una mappa performante e una ricerca indirizzi affidabile: sono le fondamenta di
tutto il modulo di pianificazione.

## Task

### Mappa

- [x] Integrare MapLibre GL JS con un componente React riutilizzabile
- [x] Stile mappa coerente con il tema chiaro e con quello scuro
- [~] Controlli: zoom, adatta ai contenuti, geolocalizzazione, schermo intero, scala
- [~] Marcatori personalizzati: sede, tappa numerata, mezzo, con stati di selezione
- [ ] Popup con informazioni sintetiche e azioni sul marcatore
- [~] Disegno delle geometrie di percorso, con **un mezzo distinguibile dall'altro per tratteggio e
  spessore, non per tinta**: il colore è riservato agli stati ([D12](00-decisioni-tecniche.md)).
  Oggi si disegna un solo percorso alla volta
- [ ] Raggruppamento dei marcatori quando sono numerosi

### Geocoding

- [x] Client per il servizio di geocoding, con interfaccia astratta
- [x] Campo di ricerca con completamento automatico, ritardo antirimbalzo e navigazione da tastiera
- [x] Geocoding inverso: clic sulla mappa restituisce l'indirizzo
- [x] Cache locale delle ricerche già effettuate (riduce le chiamate e velocizza la ricerca)
- [x] Limitatore di frequenza per rispettare le politiche d'uso del servizio
- [~] Gestione degli errori: nessun risultato, servizio non raggiungibile, quota superata

### Rubrica luoghi

- [x] Elenco dei luoghi salvati per company, con ricerca e categorie. **Chiuso dal blocco 7**: filtro
      a discesa per categoria in `PlacesPage.tsx` (Cliente/Fornitore/Deposito/Altro)
- [x] Salvataggio di un risultato di ricerca come luogo ricorrente
- [x] Campi: etichetta, indirizzo, coordinate, contatto, tempo di servizio predefinito, note.
      **Chiuso dal blocco 7**: `PlaceFormDialog`, il primo dialogo di modifica di un luogo — prima
      un `Place` nasceva solo da una ricerca indirizzo e non si poteva più correggere
- [x] Riutilizzo immediato della rubrica nella pianificazione delle tappe
- [x] Correzione manuale della posizione trascinando il marcatore. **Chiuso dal blocco 7**: lo stesso
      `LocationPicker` usato dalle sedi (vedi sotto), con trascinamento del marcatore via
      `draggableMarkerId`/`onMarkerDragEnd` su `MapView`

### Sedi e magazzini

> **Chiusa per intero dal blocco 7, il 19 agosto 2026** — la prima fase del blocco, perché senza
> sede il viaggio non ha punto di partenza e la «sede base» del mezzo dello
> [Step 03](03-company-flotta.md) non aveva su cosa poggiare. [D36](00-decisioni-tecniche.md)

- [x] Pagina di gestione delle sedi: elenco, creazione, modifica, eliminazione. **Chiuso**:
      `src/features/depots/` (`DepotsPage`, `DepotRow`, `DepotFormDialog`), rotta `/depots`, voce
      di navigazione «Sedi». `depotRepo` era già completo — con `dependents` pronto per il gesto
      archivia-o-cancella-a-zero-dipendenti di [D26](00-decisioni-tecniche.md) — mancava solo chi lo
      chiamasse in scrittura
- [x] Scelta della posizione della sede sulla mappa. **Chiuso**: `src/components/LocationPicker.tsx`
      — ricerca indirizzo (`StopSearchBox`), clic sulla mappa e trascinamento del marcatore — è lo
      stesso componente riusato dalla correzione di posizione della rubrica luoghi qui sopra, come
      previsto: si è scritto una volta e lo usano entrambe

## Definizione di completato

Si cerca "Via Roma 1, Milano", si sceglie un risultato, il marcatore compare nel punto
giusto e il luogo si salva in rubrica per essere riusato in un viaggio.

## Rilievi della verifica del 18 agosto 2026

- ~~**La gestione delle sedi dalla UI non esiste**~~ **Chiusa dal blocco 7** — vedi «Sedi e
  magazzini» sopra. _Il blocco 6 ter aveva risalito le caselle dalla coda del documento, e scoperto
  che una terza casella per lo stesso lavoro esisteva già nello [Step 03](03-company-flotta.md):
  questo rilievo fu scritto senza accorgersene._
- **La casella del colore per mezzo contraddiceva [D12](00-decisioni-tecniche.md).** Riformulata:
  si distingue per tratteggio e spessore. Implementarla come scritta prima avrebbe violato S4.
- **Gli errori non arrivano all'utente.** Nessuno dei tre casi previsti (nessun risultato, servizio
  irraggiungibile, quota superata) produce un messaggio. Non toccato dal blocco 7: è la casella
  «Gestione degli errori» qui sopra, ancora a metà.
- ~~**Le categorie della rubrica esistono solo come campo**~~ **Chiuso dal blocco 7**: filtro,
  visualizzazione e selezione esistono ora — vedi «Elenco dei luoghi» e «Campi» sopra.

## Note

La cache del geocoding non è un'ottimizzazione facoltativa: con un free tier a richieste
limitate, ricercare dieci volte lo stesso magazzino consuma quota inutilmente. La cache va
scritta insieme al client, non dopo.
