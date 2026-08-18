# Step 02 — Modello dati e persistenza

> Stato: **[~] In corso — 9/15 punti completati** · Taglia: **M** · Dipende da: Step 01

## Obiettivo
Definire il dominio una volta sola e bene, e costruire il livello di accesso ai dati che
permetterà di passare da IndexedDB a un server senza toccare l'interfaccia.

## Entità

| Entità | Ruolo |
|---|---|
| `Company` | Azienda proprietaria di mezzi e viaggi. Radice di tutti i dati. |
| `Depot` | Sede o magazzino: punto di partenza e ritorno dei viaggi |
| `Vehicle` | Mezzo: dati anagrafici, tecnici, consumo, capacità, costi |
| `VehicleType` | Tipologia standard con icona: furgone, camion, bilico, frigo, cisterna, autovettura |
| `Place` | Luogo salvato in rubrica, riutilizzabile tra viaggi |
| `Trip` | Viaggio: insieme di tappe da servire in una data |
| `Stop` | Tappa: luogo, carico, tempo di servizio, finestra oraria, mezzo richiesto |
| `VehicleRoute` | Percorso calcolato di un mezzo: sequenza tappe, geometria, distanza, durata, costi |
| `Settings` | Impostazioni globali: prezzi carburante, valuta, chiave API, parametri di default |
| `MaintenanceRecord` | Scadenze e interventi: revisione, assicurazione, bollo, tagliando |

## Task

### Definizione del dominio
- [x] Scrivere i tipi TypeScript di tutte le entità in `src/entities/`
- [ ] Schema Zod per ogni entità, usato sia nella validazione dei form sia in import/export
- [x] Catalogo dei tipi di mezzo con icona, valori di default di capacità, consumo e dimensioni
- [x] Enum e costanti condivise: tipo carburante, stato viaggio, stato tappa, unità di misura

### Database
- [x] Configurare Dexie con lo schema e gli indici (per company, per data, per mezzo)
- [ ] Sistema di versioning e migrazioni dello schema
- [x] Repository per entità, con interfaccia astratta e implementazione Dexie
- [x] Hook React per la lettura reattiva tramite `useLiveQuery`

### Dati e sicurezza
- [x] Dati dimostrativi realistici: due company, sei mezzi, una rubrica di luoghi italiani
- [x] Export completo del database in JSON, con versione dello schema
- [ ] Import con validazione Zod, anteprima delle differenze e conferma prima di sovrascrivere
- [x] Funzione di ripristino ai dati dimostrativi

### Test
- [ ] Test dei repository su database in memoria
- [ ] Test del ciclo export → import (i dati devono tornare identici)
- [ ] Test di migrazione da versione precedente dello schema

## Definizione di completato
I dati dimostrativi si caricano, si leggono da tutte le pagine e sopravvivono al ricaricamento
della pagina. L'export produce un JSON che, reimportato in un database vuoto, ricostruisce
esattamente lo stato precedente.

## Note
L'export/import non è un extra: IndexedDB vive nel profilo del browser e sparisce se
l'utente svuota i dati del sito. Finché non esiste il server dello Step 12, il backup
manuale è l'unica rete di sicurezza.
