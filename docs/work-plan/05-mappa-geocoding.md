# Step 05 — Mappa, ricerca luoghi e rubrica

> Stato: **[~] In corso — 9/20 fatti, 6 a metà** · Taglia: **L** · Dipende da: Step 02
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 6.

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
- [~] Elenco dei luoghi salvati per company, con ricerca e categorie
- [x] Salvataggio di un risultato di ricerca come luogo ricorrente
- [~] Campi: etichetta, indirizzo, coordinate, contatto, tempo di servizio predefinito, note
- [x] Riutilizzo immediato della rubrica nella pianificazione delle tappe
- [ ] Correzione manuale della posizione trascinando il marcatore

## Definizione di completato
Si cerca "Via Roma 1, Milano", si sceglie un risultato, il marcatore compare nel punto
giusto e il luogo si salva in rubrica per essere riusato in un viaggio.

## Rilievi della verifica del 18 agosto 2026

- **La gestione delle sedi dalla UI non esiste**, e in questo documento non c'era nemmeno una casella.
  `depotRepo` ha zero chiamanti: i depositi nascono solo dal seed e dall'interfaccia si possono
  soltanto scegliere da una tendina. È il buco più grosso dello step, perché senza deposito il
  pianificatore non ha punto di partenza. Aggiunta la casella qui sotto.
- **La casella del colore per mezzo contraddiceva [D12](00-decisioni-tecniche.md).** Riformulata:
  si distingue per tratteggio e spessore. Implementarla come scritta prima avrebbe violato S4.
- **Gli errori non arrivano all'utente.** Nessuno dei tre casi previsti (nessun risultato, servizio
  irraggiungibile, quota superata) produce un messaggio.
- **Le categorie della rubrica esistono solo come campo**: nessun filtro, nessuna visualizzazione,
  nessun modo di sceglierle.

### Sedi e magazzini
- [ ] Pagina di gestione delle sedi: elenco, creazione, modifica, eliminazione
- [ ] Scelta della posizione della sede sulla mappa

## Note
La cache del geocoding non è un'ottimizzazione facoltativa: con un free tier a richieste
limitate, ricercare dieci volte lo stesso magazzino consuma quota inutilmente. La cache va
scritta insieme al client, non dopo.
