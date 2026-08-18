# Truck Track — convenzioni di progetto

Regole vincolanti per chiunque (persona o agente) lavori su questo repository.

## Memoria e documentazione

- **Non salvare mai nulla nella memoria dell'agente per questo progetto.** Ogni informazione
  che deve sopravvivere alla sessione va scritta in un file Markdown dentro il repository.
- Il piano di lavoro vive in `docs/work-plan/`. Le caselle vanno spuntate man mano che il
  lavoro avanza, e lo stato globale in `docs/work-plan/README.md` va tenuto allineato.
- Le decisioni architetturali si registrano in `docs/work-plan/00-decisioni-tecniche.md`,
  con il motivo della scelta e non solo la scelta.

## Struttura dei file

- **Un componente per file.** Mai dichiarare più componenti React nello stesso file, nemmeno
  quelli piccoli o usati una volta sola. Il nome del file coincide con il nome del componente.
- **Massimo 350 righe per file.** Oltre quella soglia il file va spezzato: si estraggono
  sottocomponenti, hook o funzioni di utilità in moduli separati.
- I file `index.ts` servono solo a riesportare (barrel). Non contengono logica né componenti.
- Organizzazione per funzionalità, non per tipo di file: tipo, form, lista e logica di un
  dominio stanno nella stessa cartella `src/features/<dominio>/`.

## Codice

- TypeScript in modalità `strict`. Nessun `any` implicito, nessun `@ts-ignore` senza commento
  che ne spieghi il motivo.
- Gli hook di lettura dati stanno in `src/app/data.ts` e usano `useLiveQuery` di Dexie.
- L'interfaccia non parla mai direttamente con Dexie: passa sempre dai repository in
  `src/db/repositories.ts`. È questa astrazione che renderà possibile il passaggio a un
  server senza riscrivere la UI.
- Le funzioni di dominio (calcolo costi, ottimizzazione, geometria) sono pure e testabili,
  senza dipendenze da React o dal database.

## Unità di misura

Nel database e nel codice si usano sempre unità di base: metri, secondi, chilogrammi, metri
cubi, euro, date ISO 8601. La conversione in unità leggibili avviene solo in fase di
visualizzazione, tramite gli helper di `src/lib/format.ts`.

## Servizi esterni a quota limitata

Ogni chiamata di rete verso geocoding, routing o matrice distanze deve passare da
`src/services/cache.ts`. Le regole sono tre: deduplicare le richieste già in volo, servire
dalla cache persistente quando possibile, e limitare la frequenza delle chiamate reali. Le
chiavi di cache contengono solo i parametri che influenzano davvero il risultato, così due
richieste equivalenti condividono la stessa voce.

## Lingua

Interfaccia e commenti in italiano. Nomi di variabili, funzioni, tipi e file in inglese.

## Guardrail (ID stabili)

Gli ID servono a citare la regola invece di riparafrasarla: li usano l'hook, il subagent
`critic` e chi corregge.

| ID | Tipo | Regola |
|----|------|--------|
| H1 | HARD | Nessun `any` esplicito (`: any`, `as any`, `<any>`) né `@ts-ignore` senza commento che ne spieghi il motivo |
| H2 | HARD | Un solo componente React per file; il nome del file coincide con quello del componente |
| H3 | HARD | Massimo 350 righe per file |
| H4 | HARD | Import di `dexie` o di `src/db/db.ts` vietato fuori da `src/db/**`: la UI passa dai repository |
| H5 | HARD | Chiamate a geocoding, routing o matrice distanze solo attraverso `src/services/cache.ts` |
| S1 | SOFT | Unità non di base nel modello di dominio, o formattazione fatta fuori da `src/lib/format.ts` |
| S2 | SOFT | Lingua: interfaccia e commenti in italiano, identificatori in inglese |
| S3 | SOFT | Funzioni di dominio (costi, ottimizzazione, geometria) che importano React o Dexie |

Una violazione HARD è bloccante e non è discrezionale. Le SOFT si valutano nel contesto e
non superano mai la severità intermedia.

L'hook `.claude/hooks/guardrails.mjs` intercetta automaticamente H1, H4 e H5 sul testo
appena scritto. H2 e H3 restano al `critic`: come espressioni regolari darebbero troppi
falsi positivi.

## Soglie di revisione multiagente

| Momento | Condizione | Azione |
|---------|------------|--------|
| Prima di implementare | il piano tocca più di 3 file, cambia lo schema Dexie, o introduce un nuovo layer | invoca il subagent `supervisor` sul riepilogo del piano |
| Fine implementazione | più di 2 file toccati, oppure più di 80 righe complessive | invoca il subagent `critic`, oppure lancia `/review` |
| Sempre | tocchi `src/db/`, `src/services/cache.ts` o una funzione di calcolo costi o di ottimizzazione | invoca il subagent `critic`, a prescindere dalla dimensione |

Sotto soglia si procede senza cerimonia: il costo del flusso multiagente deve restare
proporzionato al rischio della modifica.

## Regole di codice estese

Le regole operative complete — tipi, correttezza React, confini dei layer, asincronia e
gestione errori — sono in [docs/regole-codice.md](docs/regole-codice.md). Vanno lette una
volta e poi consultate quando il `critic` cita un gruppo.
