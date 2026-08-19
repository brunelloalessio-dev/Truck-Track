# Step 05 — Mappa, ricerca luoghi e rubrica

> Stato: **[~] In corso — 9/20 fatti, 6 a metà** · Taglia: **L** · Dipende da: Step 02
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

- [~] Elenco dei luoghi salvati per company, con ricerca e categorie
- [x] Salvataggio di un risultato di ricerca come luogo ricorrente
- [~] Campi: etichetta, indirizzo, coordinate, contatto, tempo di servizio predefinito, note
- [x] Riutilizzo immediato della rubrica nella pianificazione delle tappe
- [ ] Correzione manuale della posizione trascinando il marcatore

### Sedi e magazzini

> **È l'unico posto in cui questo lavoro è scritto**, dal blocco 6 ter. Lo Step 03 ne portava una
> casella gemella e ora rimanda qui: era un conteggio doppio, non lavoro doppio — i due step sono
> lo stesso blocco. Sta sotto `## Task` e non fra i rilievi perché è **la dipendenza dichiarata del
> blocco 7**: senza sede il viaggio non ha punto di partenza, e la «sede base» del mezzo dello
> [Step 03](03-company-flotta.md) non ha su cosa poggiare. [D36](00-decisioni-tecniche.md)

- [ ] Pagina di gestione delle sedi: elenco, creazione, modifica, eliminazione. `Depot`,
      `depotSchema` e `depotRepo` esistono completi — con `dependents` già pronto per il gesto
      archivia-o-cancella-a-zero-dipendenti di [D26](00-decisioni-tecniche.md) — e **nessun
      componente li chiama in scrittura**: è lavoro di sola interfaccia
- [ ] Scelta della posizione della sede sulla mappa. È lo stesso selettore che serve alla casella
      «Correzione manuale della posizione trascinando il marcatore» qui sopra: si scrive una volta
      e lo usano tutte e due

## Definizione di completato

Si cerca "Via Roma 1, Milano", si sceglie un risultato, il marcatore compare nel punto
giusto e il luogo si salva in rubrica per essere riusato in un viaggio.

## Rilievi della verifica del 18 agosto 2026

- **La gestione delle sedi dalla UI non esiste**, e in questo documento non c'era nemmeno una casella.
  `depotRepo` ha zero chiamanti: i depositi nascono solo dal seed e dall'interfaccia si possono
  soltanto scegliere da una tendina. È il buco più grosso dello step, perché senza deposito il
  pianificatore non ha punto di partenza. Le caselle sono ora sotto `## Task`, nella sezione
  «Sedi e magazzini». _Il blocco 6 ter le ha risalite lì dalla coda del documento, e ha scoperto che
  una terza casella per lo stesso lavoro esisteva già nello [Step 03](03-company-flotta.md): questo
  rilievo fu scritto senza accorgersene._
- **La casella del colore per mezzo contraddiceva [D12](00-decisioni-tecniche.md).** Riformulata:
  si distingue per tratteggio e spessore. Implementarla come scritta prima avrebbe violato S4.
- **Gli errori non arrivano all'utente.** Nessuno dei tre casi previsti (nessun risultato, servizio
  irraggiungibile, quota superata) produce un messaggio.
- **Le categorie della rubrica esistono solo come campo**: nessun filtro, nessuna visualizzazione,
  nessun modo di sceglierle.

## Note

La cache del geocoding non è un'ottimizzazione facoltativa: con un free tier a richieste
limitate, ricercare dieci volte lo stesso magazzino consuma quota inutilmente. La cache va
scritta insieme al client, non dopo.
