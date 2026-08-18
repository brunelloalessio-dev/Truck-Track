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

## Regole grafiche

L'interfaccia è **monocromatica**. La decisione e il suo perché stanno in D12 di
[docs/work-plan/00-decisioni-tecniche.md](docs/work-plan/00-decisioni-tecniche.md).

### Colore

- **Il colore comunica uno stato, mai altro.** Scadenza superata, mezzo fermo, costo in aumento,
  errore di validazione. Se una cosa è colorata e non sta dicendo *in che stato si trova*, il colore
  va tolto.
- Tutto il resto — logo, pulsanti, chiamate all'azione, KPI, tabelle, grafici, icone, bordi, stati
  attivi e selezionati — vive di `--primary`, dei grigi e del contrasto.
- `--primary` è quasi nero sul tema chiaro e quasi bianco su quello scuro. Non è una tinta: è il
  contrasto massimo disponibile.
- I soli colori ammessi sono `--success`, `--warn`, `--danger` e `--info`, e si usano **solo** dalle
  utility corrispondenti. Nessun valore esadecimale scritto nei componenti.
- Quando due cose vanno distinte e nessuna delle due è uno stato, si distinguono per **peso, valore
  o forma** — mai inventando una tinta. Il nome nel logo ne è l'esempio: `truck` in grassetto e pieno,
  `track` in tondo e attenuato.

### Tipografia

Le dimensioni si scrivono in pixel espliciti, come già fa tutto il progetto. La scala è questa e non
si allarga senza motivo:

| Misura | Uso |
|---|---|
| `text-[12px]` | solo dove lo spazio non concede altro |
| `text-[13px]` | etichette, badge, suggerimenti, didascalie, intestazioni di tabella |
| `text-[14px]` | testo secondario dentro riquadri densi |
| `text-[15px]` | **testo di corpo**, il valore più frequente dell'applicazione |
| `text-[16px]` | testo di corpo in evidenza |
| `text-[17px]` | titolo di una finestra di dialogo |
| `text-[19px]` | titolo di sezione, marchio |
| `text-[24px]` | titolo di pagina |
| `text-[28px]` | valore di un KPI |

Le classi nominate di Tailwind (`text-sm`, `text-xs`) non si usano: la scala è una sola ed è questa.
Pesi: `font-medium` per etichette e voci attive, `font-semibold` per i titoli. Nient'altro.
I numeri che stanno in colonna vogliono `.tnum`, altrimenti le cifre ballano fra una riga e l'altra.

### Spazio e densità

È un gestionale, non una pagina di presentazione: la densità è una funzionalità.

- Distanze: `gap-2` fra elementi affini, `gap-3` fra gruppi, `gap-4` fra sezioni.
- Altezza dei controlli: `h-9.5` per quelli normali, `h-8` per quelli compatti. Un controllo
  cliccabile non scende mai sotto i 24 px per lato.
- Raggi: `rounded-lg` per i controlli, `rounded-xl` per gli elementi di elenco, `rounded-[14px]` per
  le schede, `rounded-2xl` per le finestre di dialogo, `rounded-full` solo per pastiglie e pallini.
- Le ombre passano dai token `--shadow-sm/md/lg`, che cambiano con il tema. Le utility `shadow-*` di
  Tailwind vengono compilate a valori fissi e nel tema scuro non si scuriscono: non si usano.

### Movimento

Un'animazione si giustifica **solo quando comunica un cambiamento**: qualcosa che compare, che si
carica, un valore che sale. Un'animazione decorativa in uno strumento usato otto ore al giorno è
rumore che si paga tutti i giorni.

- Durate fra 150 e 250 ms. Oltre, si nota di essere in attesa.
- `transition-colors` per gli stati al passaggio del mouse, `.animate-in` per ciò che entra in scena.
- Niente animazioni al caricamento di dati che erano già a schermo.
- **Su un componente Radix che compare e scompare, l'animazione va agganciata allo stato aperto**
  (`data-[state=open]:animate-in`), mai applicata sempre. Radix aspetta la fine dell'animazione
  prima di smontare l'elemento: un'animazione con `fill-mode: both` che resta attiva anche da
  chiuso lo lascia nel documento per sempre, invisibile all'uso ma presente.

### Le due eccezioni dichiarate

Sono di leggibilità, non di gusto, e non se ne aggiungono altre senza registrarle nell'ADR.

- **La traccia sulla mappa** è un tratto scuro dentro un bordo chiaro, e l'opposto nel tema scuro.
  Le tile di OpenStreetMap sono beige, grigie e verdi: una linea di un solo colore vi si perde
  dentro. I valori stanno in `src/components/mapPalette.ts`. Deposito e tappa si distinguono per
  **forma** — tessera contro cerchio — non per colore.
- **Le serie dei grafici** usano la rampa `--chart-1..5`, che si inverte nel tema scuro. Quattro
  serie sono il massimo: oltre, i grigi non si distinguono più. La legenda tiene il campione
  **attaccato** al proprio nome, così l'occhio non deve trasportare una tonalità da una parte
  all'altra della schermata.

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
| S4 | SOFT | Colore usato per decorare invece che per comunicare uno stato; valori esadecimali scritti nei componenti invece dei token |
| S5 | SOFT | Dimensione tipografica, spaziatura, raggio o altezza di controllo fuori dalla scala documentata in *Regole grafiche*; utility `shadow-*` di Tailwind al posto dei token d'ombra |
| S6 | SOFT | Animazione che non comunica un cambiamento di stato, o più lunga di 250 ms |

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
