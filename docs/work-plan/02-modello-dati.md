# Step 02 — Modello dati e persistenza

> Stato: **[~] In corso — 6/15 fatti, 6 a metà** · Taglia: **M** · Dipende da: Step 01
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** Fase A · residuo distribuito nei blocchi 1, 3 e 7.

## Obiettivo

Definire il dominio una volta sola e bene, e costruire il livello di accesso ai dati che
permetterà di passare da IndexedDB a un server senza toccare l'interfaccia.

## Entità

| Entità              | Ruolo                                                                               |
| ------------------- | ----------------------------------------------------------------------------------- |
| `Company`           | Azienda proprietaria di mezzi e viaggi. Radice di tutti i dati.                     |
| `Depot`             | Sede o magazzino: punto di partenza e ritorno dei viaggi                            |
| `Vehicle`           | Mezzo: dati anagrafici, tecnici, consumo, capacità, costi                           |
| `VehicleType`       | Tipologia standard con icona: furgone, camion, bilico, frigo, cisterna, autovettura |
| `Place`             | Luogo salvato in rubrica, riutilizzabile tra viaggi                                 |
| `Trip`              | Viaggio: insieme di tappe da servire in una data                                    |
| `Stop`              | Tappa: luogo, carico, tempo di servizio, finestra oraria, mezzo richiesto           |
| `VehicleRoute`      | Percorso calcolato di un mezzo: sequenza tappe, geometria, distanza, durata, costi  |
| `Settings`          | Impostazioni globali: prezzi carburante, valuta, chiave API, parametri di default   |
| `MaintenanceRecord` | Scadenze e interventi: revisione, assicurazione, bollo, tagliando                   |

## Task

### Definizione del dominio

- [~] Scrivere i tipi TypeScript di tutte le entità in `src/entities/`
- [~] Schema Zod per ogni entità, usato sia nella validazione dei form sia in import/export
- [x] Catalogo dei tipi di mezzo con icona, valori di default di capacità, consumo e dimensioni
- [~] Enum e costanti condivise: tipo carburante, stato viaggio, stato tappa, unità di misura

### Database

- [x] Configurare Dexie con lo schema e gli indici (per company, per data, per mezzo)
- [~] Sistema di versioning e migrazioni dello schema
- [~] Repository per entità, con interfaccia astratta e implementazione Dexie
- [x] Hook React per la lettura reattiva tramite `useLiveQuery`

### Dati e sicurezza

- [x] Dati dimostrativi realistici: due company, sei mezzi, una rubrica di luoghi italiani
- [x] Export completo del database in JSON, con versione dello schema
- [~] Import con validazione Zod, anteprima delle differenze e conferma prima di sovrascrivere
- [x] Funzione di ripristino ai dati dimostrativi

### Test

- [ ] Test dei repository su database in memoria
- [ ] Test del ciclo export → import (i dati devono tornare identici)
- [ ] Test di migrazione da versione precedente dello schema

## Definizione di completato

I dati dimostrativi si caricano, si leggono da tutte le pagine e sopravvivono al ricaricamento
della pagina. L'export produce un JSON che, reimportato in un database vuoto, ricostruisce
esattamente lo stato precedente.

## Rilievi della verifica del 18 agosto 2026

- **`MaintenanceRecord` non esiste.** La tabella delle entità qui sopra lo elenca, il codice ha solo
  `revisionDue` e `insuranceDue` come due campi su `Vehicle`. O si implementa (nuova tabella Dexie,
  quindi migrazione e passaggio dal `critic`) o si toglie dalla tabella.
- **Nemmeno la finestra oraria su `Stop` esiste.** Il glossario la registra come `timeWindow`, il
  modello no. Vale lo stesso: si aggiunge insieme al dettaglio tappa del blocco 3, o si toglie.
- **L'interfaccia astratta dei repository non c'è.** I repository sono oggetti `const` concreti. È il
  punto dichiarato del layer — senza un tipo che una futura `HttpRepository` possa implementare, la
  promessa di [D04](00-decisioni-tecniche.md) resta verbale.
- **Le migrazioni non esistono.** C'è solo `SCHEMA_VERSION` e il rifiuto dei backup più nuovi:
  nessun `db.version(n).upgrade()`. La prima migrazione vera arriva con il **blocco 4**, lo
  [Step 17](17-manutenzioni-scadenze.md): due tabelle nuove, e i due campi di scadenza che lasciano
  `Vehicle` per diventare scadenze vere ([D23](00-decisioni-tecniche.md)). Il documento diceva
  «arriva con il proprietario esplicito dello Step 15»: quel proprietario è stato cancellato, e la
  prima migrazione è ora molto più vicina di quanto qui si prevedesse.
- **`src/app/data.ts` interroga Dexie direttamente**, in tredici punti, senza passare dai repository.
  Vedi [D15](00-decisioni-tecniche.md): è la terza violazione H4, e non era censita.
- **I test mancano tutti e tre**, e prima ancora manca l'infrastruttura: nessun `fake-indexeddb`,
  nessuna sezione `test` con `environment` in `vite.config.ts`.

## Note

L'export/import non è un extra: IndexedDB vive nel profilo del browser e sparisce se
l'utente svuota i dati del sito. Finché non esiste il server dello Step 12, il backup
manuale è l'unica rete di sicurezza.
