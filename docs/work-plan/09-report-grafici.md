# Step 09 — Report e grafici

> Stato: **[~] In corso — 7/18 fatti, 3 a metà, 2 rientrate** · Taglia: **L** · Dipende da: Step 08 (prezzo storicizzato)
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
- [ ] Filtri globali del cruscotto: intervallo di date, company, mezzi selezionati.
      **Attenzione al filtro per company, ed è l'unico punto del progetto in cui serve:** oggi ogni
      lettura dei report parte dall'azienda attiva e una sola, quindi il garage personale dello
      [Step 15](15-area-personale.md) non può finire dentro una somma aziendale **per costruzione**.
      Questo filtro è il primo posto in cui più titolari entrerebbero nello stesso totale, e
      [D23](00-decisioni-tecniche.md) dice che il garage non ci va. Se il contrassegno di specie non
      esiste ancora, il filtro resta sull'azienda attiva e non diventa multi-titolare
- [~] Cache dei risultati aggregati, invalidata quando cambiano i viaggi
- [x] Configurazione condivisa dei grafici: palette coerente, formattazione, tema chiaro e scuro

### Cruscotto analitico

- [x] Riquadri di sintesi del periodo: costo totale, km totali, viaggi, consegne, costo medio per consegna
- [x] Variazione rispetto al periodo precedente, con indicazione della direzione
- [x] Andamento mensile dei costi, suddiviso per voce
- [~] Andamento mensile dei chilometri per mezzo
- [~] Confronto tra mezzi: costo al km, consumo reale, utilizzo
- [x] Classifica delle tappe più visitate, con frequenza e costo associato
- [x] Distribuzione dei viaggi per giorno della settimana
- [ ] Mappa di calore geografica delle consegne

### Suggerimenti di ottimizzazione

- [ ] Individuazione di tappe visitate più volte nella stessa settimana in viaggi diversi
- [ ] Segnalazione di mezzi con basso fattore di riempimento
- [ ] Segnalazione di percorsi ripetuti che potrebbero essere accorpati
- [ ] Confronto tra consumo dichiarato e consumo effettivo, per individuare anomalie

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

## Rilievi della verifica del 18 agosto 2026

**Quattro caselle su cinque della sezione "Suggerimenti" non sono implementabili, non solo non
implementate.** Mancano i dati a monte: per il confronto fra consumo dichiarato ed effettivo serve
un'entità di rifornimento che non esiste; per il fattore di riempimento serve un carico per tappa,
che oggi è sempre zero perché non è modificabile dall'interfaccia (vedi
[Step 06](06-pianificazione-percorso.md)). Vanno lasciate ferme finché quei dati non esistono.

**Il periodo è fisso a otto mesi** e il sottotitolo lo scrive a mano. La DoD chiede filtri reattivi:
non è verificabile finché non esiste alcun filtro.

**`useReportData` è usato anche fuori dai report** — la home costruisce i suoi KPI sullo stesso hook,
e ogni pagina ricalcola tutto per conto proprio a ogni montaggio. Questo rende la casella della cache
più rilevante di quanto sembri.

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
