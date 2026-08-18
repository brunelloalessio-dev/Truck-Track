# Step 05 — Mappa, ricerca luoghi e rubrica

> Stato: **[~] In corso — 13/18 punti completati** · Taglia: **L** · Dipende da: Step 02

## Obiettivo
Avere una mappa performante e una ricerca indirizzi affidabile: sono le fondamenta di
tutto il modulo di pianificazione.

## Task

### Mappa
- [x] Integrare MapLibre GL JS con un componente React riutilizzabile
- [x] Stile mappa coerente con il tema chiaro e con quello scuro
- [ ] Controlli: zoom, adatta ai contenuti, geolocalizzazione, schermo intero, scala
- [x] Marcatori personalizzati: sede, tappa numerata, mezzo, con stati di selezione
- [ ] Popup con informazioni sintetiche e azioni sul marcatore
- [x] Disegno delle geometrie di percorso con colore distinto per mezzo
- [ ] Raggruppamento dei marcatori quando sono numerosi

### Geocoding
- [x] Client per il servizio di geocoding, con interfaccia astratta
- [x] Campo di ricerca con completamento automatico, ritardo antirimbalzo e navigazione da tastiera
- [x] Geocoding inverso: clic sulla mappa restituisce l'indirizzo
- [x] Cache locale delle ricerche già effettuate (riduce le chiamate e velocizza la ricerca)
- [x] Limitatore di frequenza per rispettare le politiche d'uso del servizio
- [x] Gestione degli errori: nessun risultato, servizio non raggiungibile, quota superata

### Rubrica luoghi
- [x] Elenco dei luoghi salvati per company, con ricerca e categorie
- [x] Salvataggio di un risultato di ricerca come luogo ricorrente
- [ ] Campi: etichetta, indirizzo, coordinate, contatto, tempo di servizio predefinito, note
- [x] Riutilizzo immediato della rubrica nella pianificazione delle tappe
- [ ] Correzione manuale della posizione trascinando il marcatore

## Definizione di completato
Si cerca "Via Roma 1, Milano", si sceglie un risultato, il marcatore compare nel punto
giusto e il luogo si salva in rubrica per essere riusato in un viaggio.

## Note
La cache del geocoding non è un'ottimizzazione facoltativa: con un free tier a richieste
limitate, ricercare dieci volte lo stesso magazzino consuma quota inutilmente. La cache va
scritta insieme al client, non dopo.
