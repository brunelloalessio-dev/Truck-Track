# Step 09 — Report e grafici

> Stato: **[x] Completato — 16/18, 2 rientrate** · Taglia: **L** · Dipende da: Step 08 (prezzo storicizzato)
>
> **Chiuso dal blocco 8, il 19 agosto 2026.**
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 8.
>
> ~~Un difetto censito il 19 agosto, dal blocco 6~~ — **chiuso dal blocco 6 bis**, e non da qui.
> Guardato su un telefono si è capito che non era un'etichetta che sborda di 6 px: era **una cifra
> in meno**, «4k €» al posto di 14.000 €, a ogni larghezza. La trappola resta scritta in
> `CLAUDE.md` e in [D35](00-decisioni-tecniche.md): un margine sinistro negativo con una `YAxis` a
> larghezza fissa taglia in silenzio la cifra più significativa, e si vede solo provando
> l'etichetta **più lunga** che quel grafico può produrre.

## Obiettivo

Rispondere alle domande gestionali: quanto spendo, dove vado più spesso, dove posso
ottimizzare.

## Task

### Infrastruttura

- [x] Livello di aggregazione che interroga il database e produce le serie temporali
- [x] Filtri globali del cruscotto: intervallo di date, company, mezzi selezionati.
      **Il filtro per company resta sulla sola azienda attiva** — [D38](00-decisioni-tecniche.md):
      senza il contrassegno di specie di [D23](00-decisioni-tecniche.md), che nasce nel blocco 9,
      non c'è un secondo titolare da poter scegliere, esattamente come questa casella prevedeva. I
      mezzi selezionati includono il viaggio intero (D38), non ne spaccano il costo
- [x] Cache dei risultati aggregati, invalidata quando cambiano i viaggi — `src/services/reportCache.ts`,
      per identità di riferimento e non per hash di contenuto (D38); il beneficio vero è l'aggiunta
      di un viaggio, non il cambio di filtro — corretto dopo la revisione del `critic`
- [x] Configurazione condivisa dei grafici: palette coerente, formattazione, tema chiaro e scuro

### Cruscotto analitico

- [x] Riquadri di sintesi del periodo: costo totale, km totali, viaggi, consegne, costo medio per consegna
- [x] Variazione rispetto al periodo precedente, con indicazione della direzione
- [x] Andamento mensile dei costi, suddiviso per voce
- [x] Andamento mensile dei chilometri per mezzo — `VehicleKmTrendChart`, fino a quattro serie: i
      mezzi selezionati se sono al massimo quattro, altrimenti i quattro con più chilometri
- [x] Confronto tra mezzi: costo al km, consumo reale, utilizzo — `VehicleUsageTable` guadagna la
      colonna «Consumo reale», riusando `consumptionAnomaly` già scritta dal blocco 7
- [x] Classifica delle tappe più visitate, con frequenza e costo associato
- [x] Distribuzione dei viaggi per giorno della settimana
- [x] Mappa di calore geografica delle consegne — `DeliveryHeatmap`, layer `heatmap` nativo di
      MapLibre esteso in `MapView`/`mapLayers.ts`, rampa monocromatica (D12)

### Suggerimenti di ottimizzazione

- [x] Individuazione di tappe visitate più volte nella stessa settimana in viaggi diversi
- [x] Segnalazione di mezzi con basso fattore di riempimento — solo quando sia `capacityPallets` sia
      `demandPallets` sono noti (D24); un mezzo senza il dato si esclude, non entra come zero
- [x] Segnalazione di percorsi ripetuti che potrebbero essere accorpati
- [x] Confronto tra consumo dichiarato e consumo effettivo, per individuare anomalie — riusa
      `consumptionAnomaly` del blocco 7 su tutta la flotta invece di riscriverla. **Limite
      dichiarato, verificato e non nuovo:** su un mezzo a combustione il "reale" coincide sempre col
      dichiarato per come `computeCost` calcola i litri (distanza/consumo dichiarato) — lo
      scostamento può emergere solo su un plug-in hybrid. È la stessa nota dei rilievi del 18
      agosto qui sotto, non un difetto di questo blocco

### Esportazione

**Spostata allo [Step 10](10-export.md)**, dove vivono già CSV e PDF. Erano lo stesso lavoro in due
piani diversi, e per questo non veniva fatto in nessuno dei due. Motivo in
[D14](00-decisioni-tecniche.md).

- [-] ~~Esportazione dei dati di ogni grafico in CSV~~ → Step 10
- [-] ~~Stampa del cruscotto in PDF~~ → Step 10

## Definizione di completato

Con almeno tre mesi di viaggi registrati, il cruscotto mostra andamenti coerenti, i filtri
sono reattivi, e almeno un suggerimento di ottimizzazione risulta effettivamente sensato
alla verifica manuale.

## Rilievi della verifica del 18 agosto 2026 — chiusi dal blocco 8

**Quattro caselle su cinque della sezione "Suggerimenti" non erano implementabili, non solo non
implementate.** Vero il 18 agosto: mancavano i dati a monte. Il blocco 6/7 ha aggiunto
`Stop.demandPallets`/`Vehicle.capacityPallets` (D24) e la scheda del mezzo ha già
`consumptionAnomaly`; il blocco 8 li riusa invece di aspettare un'entità di rifornimento che
resta comunque assente — per questo il confronto consumo dichiarato/effettivo ha il limite
dichiarato scritto sopra, e non è più "non implementabile" ma "implementato con un limite noto".

**Il periodo era fisso a otto mesi.** Risolto: `ReportFilters`/`useReportFilters` scrivono
l'intervallo nell'indirizzo, `defaultMonthRange` resta il valore predefinito solo quando l'utente
non ha scelto nulla.

**`useReportData` è usato anche fuori dai report** — vero e rimasto tale: la home costruisce i suoi
KPI sullo stesso hook. La cache di `reportCache.ts` non copre quel caso (limite dichiarato in D38:
ogni montaggio apre una propria sottoscrizione `useLiveQuery`, con un riferimento diverso anche a
parità di contenuto); copre invece l'aggiunta di un viaggio all'interno dello stesso montaggio.

**Campo calcolato e mai mostrato:** `VehicleUsage.hours` viene calcolato e non arriva in tabella; la
stessa quantità è ricalcolata in `useVehicleStats.ts`, dove invece si vede. C'è duplicazione di
logica fra le due cartelle. **Aggiornato dal blocco 6 ter:** la duplicazione ha ora una casella
propria, ed è nello [Step 04](04-cruscotto-mezzo.md) in testa alla sezione Costi, dove vivono i
suoi primi consumatori e la schermata che oggi mostra il numero sbagliato — 15.618 € contro
16.031 € per lo stesso mezzo. Qui restano le **due caselle che vi si appoggiano**, e la casella è
contata una volta sola.

## Note

I suggerimenti devono essere pochi e affidabili. Un cruscotto che segnala venti
"opportunità" generiche viene ignorato dopo due giorni; uno che ne segnala una vera al mese
viene guardato ogni lunedì.
