# Glossario di dominio

Terminologia usata in modo coerente nel codice, nell'interfaccia e in questi documenti.
I nomi nel codice sono in inglese, l'interfaccia è in italiano.

| Italiano           | Codice                | Significato                                                                                                                                                |
| ------------------ | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Azienda / Company  | `Company`             | Entità proprietaria di mezzi, luoghi e viaggi                                                                                                              |
| Sede / Deposito    | `Depot`               | Punto di partenza e ritorno dei viaggi                                                                                                                     |
| Mezzo / Veicolo    | `Vehicle`             | Singolo veicolo della flotta                                                                                                                               |
| Tipologia mezzo    | `VehicleType`         | Categoria standard con icona e valori predefiniti                                                                                                          |
| Luogo              | `Place`               | Indirizzo salvato in rubrica, riutilizzabile                                                                                                               |
| Viaggio            | `Trip`                | Insieme di tappe da servire, con data e mezzi assegnati                                                                                                    |
| Tappa              | `Stop`                | Singola fermata di un viaggio                                                                                                                              |
| Percorso mezzo     | `VehicleRoute`        | Sequenza ordinata di tappe assegnate a un mezzo, con geometria e costi                                                                                     |
| Tratta             | `Leg`                 | Segmento tra due tappe consecutive                                                                                                                         |
| Carico             | `demand`              | Quantità da consegnare, in kg e m³                                                                                                                         |
| Tempo di servizio  | `serviceMinutes`      | Minuti di sosta previsti presso la tappa                                                                                                                   |
| Finestra oraria    | `timeWindow`          | Intervallo entro cui la tappa deve essere servita                                                                                                          |
| Profilo di routing | `RoutingProfile`      | Parametri del mezzo passati al servizio di calcolo itinerario                                                                                              |
| Matrice distanze   | `DistanceMatrix`      | Distanze e tempi tra tutte le coppie di punti                                                                                                              |
| Ottimizzazione     | `Optimization`        | Ripartizione automatica delle tappe tra i mezzi                                                                                                            |
| Rendiconto         | `CostReport`          | Riepilogo dei costi di un viaggio o di un mezzo                                                                                                            |
| Consumo            | `consumptionKmPerL`   | Chilometri percorsi con un litro di carburante                                                                                                             |
| Intervento         | `MaintenanceRecord`   | Quello che è **successo**: manutenzione, riparazione o pagamento già avvenuto, con data e importo — [Step 17](17-manutenzioni-scadenze.md)                 |
| Scadenza           | `MaintenanceSchedule` | Quello che **deve succedere**: assicurazione, bollo, revisione, tagliando, con la propria cadenza                                                          |
| Incombenza         | —                     | Una scadenza che cade entro trenta giorni o è già passata. Non è un'entità: è uno **stato** in cui una scadenza si trova, e per questo il colore può dirlo |
| Cadenza            | `recurrence`          | Ogni quanto una scadenza si ripete: in mesi, oppure in chilometri                                                                                          |

## Convenzioni sulle unità di misura

Nel database e nel codice si usano **sempre** unità di base, senza eccezioni:

- distanze in **metri** (`distanceM`)
- durate in **secondi** (`durationS`)
- pesi in **chilogrammi** (`kg`)
- volumi in **metri cubi** (`m3`)
- dimensioni in **metri** (`m`)
- importi in **euro** con due decimali
- date in **ISO 8601 UTC**

La conversione in unità leggibili (km, ore e minuti) avviene solo nel momento della
visualizzazione, tramite gli helper di formattazione. Mescolare unità nel database è la
causa più comune di errori difficili da individuare in questo tipo di applicazione.
