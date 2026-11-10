# Truck Track — convenzioni di progetto

Regole vincolanti per chiunque (persona o agente) lavori su questo repository.

**Questo file è il prefisso di ogni richiesta, quindi si paga a ogni richiesta.** Porta la **regola**
e il numero che la rende azionabile; il **racconto** di come è stata trovata sta nell'ADR, e il
rimando è lì per chi ne ha bisogno. Chi aggiunge una regola aggiunge una riga, non una pagina.

## Memoria e documentazione

- **Non salvare mai nulla nella memoria dell'agente per questo progetto.** Ogni informazione che
  deve sopravvivere alla sessione va scritta in un file Markdown dentro il repository.
- Il piano di lavoro vive in `docs/work-plan/`. Le caselle si spuntano man mano, e lo stato globale
  in `docs/work-plan/README.md` va tenuto allineato.
- Le decisioni architetturali si registrano in `docs/work-plan/00-decisioni-tecniche.md`, con il
  **motivo** della scelta e non solo la scelta. Quel file ha un indice in testa: si salta al punto.

**Ogni cosa vive in un posto solo, e gli altri rimandano** — due copie della stessa cosa si
allontanano, e quattro numeri su sei erano già divergenti quando le copie erano tre ([D36]).

| Che cosa                                           | Dove vive                                 |
| -------------------------------------------------- | ----------------------------------------- |
| Le **regole** vincolanti                           | questo file                               |
| Le regole **operative** di codice                  | `docs/regole-codice.md`                   |
| Il **motivo** di una scelta, con la sua prova      | `docs/work-plan/00-decisioni-tecniche.md` |
| Lo stato **per casella**                           | il file dello step                        |
| Lo stato **globale** e le **misure** del codice    | `docs/work-plan/README.md`, e nient'altro |
| La **storia** dei blocchi chiusi                   | `docs/work-plan/storia.md`                |
| Il punto di **ripartenza** di una sessione         | `docs/work-plan/RIPRENDI-QUI.md`, corto   |
| I **rischi** aperti e i limiti dei servizi esterni | `docs/work-plan/rischi-e-note.md`         |
| Le proposte **non ancora scelte** dal committente  | `docs/work-plan/proposte-da-valutare.md`  |

**Ogni casella aperta o è dentro un blocco, o dichiara la condizione che ce la porterebbe.** Non
esiste un terzo stato: una casella che non è di nessuno non la fa nessuno ([D36]).

## Struttura dei file

- **Un componente per file**, nemmeno quelli piccoli o usati una volta sola. Il nome del file
  coincide con il nome del componente.
- **Massimo 350 righe per file.** Oltre, si estraggono sottocomponenti, hook o utility.
- I file `index.ts` servono solo a riesportare (barrel). Nessuna logica, nessun componente.
- Organizzazione per funzionalità: tipo, form, lista e logica di un dominio stanno nella stessa
  cartella `src/features/<dominio>/`.

## Codice

- TypeScript `strict`. Nessun `any` implicito, nessun `@ts-ignore` senza commento che lo motivi.
- Gli hook di lettura dati stanno in `src/app/data.ts` e usano `useLiveQuery` di Dexie.
- **L'interfaccia non parla mai direttamente con Dexie**: passa dai repository in
  `src/db/repositories.ts`. È l'astrazione che rende possibile il passaggio a un server senza
  riscrivere la UI.
- Le funzioni di dominio (costi, ottimizzazione, geometria) sono pure e testabili, senza React né
  database.
- **Ciò che non deve finire nel file di backup non sta nelle tabelle Dexie**, ma dietro
  `src/lib/localValue.ts`: `exportAll()` esporta le tabelle, quindi l'esclusione è per costruzione e
  non per una lista da ricordare. Non è segretezza, è esclusione dal backup — [D28].
- **Una tabella nuova nel backup vuole un passo in `src/db/backupUpgrades.ts`**, applicato **prima**
  della validazione: `backupDataSchema` ha le tabelle come chiavi obbligatorie, quindi senza il
  passo ogni file esportato prima smette di aprirsi. Un test diventa rosso se se ne dimentica.
  **`BACKUP_SCHEMA_VERSION` non è `db.version(n)`** — il primo versiona la forma del _file_, il
  secondo gli _indici_ di questo browser, e divergono apposta: riallinearli sembra una correzione e
  non lo è — [D31].
- **Il costo di un viaggio si calcola alla data del viaggio.** `computeCost` riceve `date`, `rates` e
  `fuelPrices`; il prezzo lo sceglie `priceAt`. Chi aggiunge un chiamante gli passa la data del
  viaggio, mai «oggi». **Il ripiego va conosciuto:** un viaggio più vecchio di tutto lo storico
  prende il prezzo **più vecchio conosciuto** — non quello di oggi, e non zero — [D33].
- **Chi sceglie fra due mezzi guarda il €/km; chi decide se aprire un giro guarda il costo intero.**
  `costPerKm` lascia fuori costo fisso e autista — sono per viaggio e a tempo — ma sono anche le due
  voci che si pagano una volta per mezzo impiegato: la ripartizione confronta il costo del giro
  **con** e **senza** la tappa (`marginalCost`). Con il €/km, aprire un mezzo in più sembra gratis —
  [D34].
- **Un'assegnazione non si invalida, si riverifica.** `checkAssignment` ricalcola i vincoli contro le
  tappe di adesso a ogni lettura: è l'unico modo di vedere un carico cresciuto **dopo**
  l'assegnazione. Chi aggiunge un vincolo lo aggiunge in `assignmentConstraints.ts`, che
  ripartizione e riverifica condividono.
- **`Stop.assignedVehicleId` assente vuol dire due cose**, e la regola sta solo in
  `effectiveVehicleId`: con **un** mezzo significa quel mezzo, con **più** mezzi «non assegnata». Si
  spegne con `implicitSingleVehicle: false` dove «nessun mezzo» è una scelta appena fatta.
- **`Settings` è una riga sola per tutte le aziende**: ci sta solo `currency`, `theme` e
  `activeCompanyId`. Il criterio prima di aggiungere un campo: **se cambiando azienda la risposta
  cambia, non appartiene lì**. Tariffe in `companySettings`, prezzi in `fuelPrices`.
- **`FuelType` è ciò che si compra e ha un prezzo; come il mezzo si muove lo dice `Powertrain`.**
  «Ibrido» non è un carburante. `CostBreakdown.fuelLiters` sono **solo litri**, i kilowattora stanno
  in `energyKwh`, e il costo dei due resta una voce sola.
- **Si filtra dove una cosa si sceglie, non dove si conta.** Gli hook che leggono anagrafiche
  archiviabili nascondono gli archiviati; report, riepiloghi, registro e conteggi chiedono
  `includeArchived: true`. Un menu di scelta tiene dentro il valore già selezionato anche se
  archiviato — `src/lib/archivable.ts` — [D32].
- **Per cancellare un campo si passa `undefined` esplicito**, non si omette la chiave: `Table.update`
  tratta `undefined` come cancellazione, una chiave assente non è un'istruzione.
- **Un errore che l'utente deve vedere passa da `showError` di `src/app/errors.ts`**, e nient'altro.
  Le scritture non attese si chiudono con `.catch(reportFailure('…'))`: esiste un gestore di
  `unhandledrejection`, quindi una promessa dimenticata diventa una notifica generica. Un silenzio
  voluto si dichiara, come `bestEffort` in `src/services/cache.ts`.

## Unità di misura

Nel database e nel codice sempre unità di base: metri, secondi, chilogrammi, metri cubi, euro, date
ISO 8601. La conversione in unità leggibili avviene solo in visualizzazione, con `src/lib/format.ts`.

## Regole grafiche

L'interfaccia è **monocromatica** — [D12].

### Colore

- **Il colore comunica uno stato, mai altro**: scadenza superata, mezzo fermo, costo in aumento,
  errore di validazione. Se una cosa è colorata e non dice _in che stato si trova_, il colore va tolto.
- Tutto il resto — logo, pulsanti, KPI, tabelle, grafici, icone, bordi, stati attivi — vive di
  `--primary`, dei grigi e del contrasto. `--primary` non è una tinta: è il contrasto massimo.
- I soli colori ammessi sono `--success`, `--warn`, `--danger` e `--info`, e si usano **solo** dalle
  utility corrispondenti. Nessun esadecimale nei componenti.
- Quando due cose vanno distinte e nessuna è uno stato, si distinguono per **peso, valore o forma**.

### Tipografia

Dimensioni in pixel espliciti. La scala è questa e non si allarga senza motivo:

| Misura        | Uso                                                                 |
| ------------- | ------------------------------------------------------------------- |
| `text-[12px]` | solo dove lo spazio non concede altro                               |
| `text-[13px]` | etichette, badge, suggerimenti, didascalie, intestazioni di tabella |
| `text-[14px]` | testo secondario dentro riquadri densi                              |
| `text-[15px]` | **testo di corpo**, il valore più frequente                         |
| `text-[16px]` | testo di corpo in evidenza                                          |
| `text-[17px]` | titolo di una finestra di dialogo                                   |
| `text-[19px]` | titolo di sezione, marchio                                          |
| `text-[24px]` | titolo di pagina                                                    |
| `text-[28px]` | valore di un KPI                                                    |

Le classi nominate di Tailwind (`text-sm`, `text-xs`) non si usano. Pesi: `font-medium` per etichette
e voci attive, `font-semibold` per i titoli — con **una sola eccezione dichiarata**, l'iniziale
dell'azienda nel proprio quadratino pieno, che è `font-bold` ([D30]). I numeri in colonna vogliono
`.tnum`.

### Spazio e densità

È un gestionale: la densità è una funzionalità.

- Distanze: `gap-2` fra elementi affini, `gap-3` fra gruppi, `gap-4` fra sezioni.
- Controlli: `h-9.5` normali, `h-8` compatti, mai sotto i 24 px per lato. **Chi scrive un campo o un
  pulsante non dichiara l'altezza**: la prende da `CONTROL_CLASS` o da `Button`.
- **Una riga non è un controllo, e sta a `h-9`**: navigazione, voci di menu, selettore dell'azienda.
  Una riga si scorre con l'occhio, un controllo si centra col dito — [D30].
- Raggi: `rounded-lg` controlli, `rounded-xl` elementi di elenco, `rounded-[14px]` schede,
  `rounded-2xl` finestre di dialogo, `rounded-full` solo pastiglie e pallini.
- Ombre dai token `--shadow-sm/md/lg`. Le utility `shadow-*` di Tailwind si compilano a valori fissi
  e nel tema scuro non si scuriscono: non si usano.

### Soglie e schermi stretti

| Prefisso    | Da      | Che cos'è                                             |
| ----------- | ------- | ----------------------------------------------------- |
| _(nessuno)_ | 0 px    | **telefono**: è il caso di partenza, non l'eccezione  |
| `tablet:`   | 768 px  | tablet, e finestra stretta sulla scrivania            |
| `desktop:`  | 1024 px | scrivania                                             |
| `touch:`    | —       | puntatore grosso **oppure** larghezza sotto `desktop` |

I nomi predefiniti di Tailwind sono stati **rimossi** dal tema: una `md:` rimasta in giro non è un
errore, è **una classe che non esiste e non fa nulla, in silenzio**. Per questo è H6, bloccante — [D18].

**Si scrive prima il telefono.** La classe senza prefisso descrive lo schermo stretto, `tablet:` e
`desktop:` allargano.

**Le griglie.** Quattro casi, e non se ne inventano altri:

| Contenuto                 | Sotto la soglia                                             | Sopra                 |
| ------------------------- | ----------------------------------------------------------- | --------------------- |
| KPI e tessere numeriche   | `grid-cols-2`                                               | `desktop:grid-cols-N` |
| campi di un form          | `grid-cols-1`                                               | `tablet:grid-cols-N`  |
| schede di un elenco       | `grid-cols-[repeat(auto-fill,minmax(min(290px,100%),1fr))]` | la stessa             |
| pannelli grandi e grafici | una colonna                                                 | `desktop:grid-cols-N` |

**La soglia si sceglie sulla larghezza che la griglia ha davvero, non su cosa contiene**: una griglia
che _è_ la pagina aspetta `desktop:`, una dentro una scheda che a `tablet` occupa già tutta la pagina
passa a più colonne da `tablet:`. Il `min(290px,100%)` evita che una scheda sbordi invece di
stringersi. **L'unica eccezione alla colonna singola** sono i gruppi di campi numerici brevi con
etichetta breve, che restano a `grid-cols-2` perché si leggono confrontandoli.

**`min-w-0` sugli elementi di una griglia o di un contenitore flessibile**, o un grafico dentro una
scheda sfonda la colonna. `Card` lo porta già di suo.

**Bersagli toccabili: sotto `touch:` almeno 44 px per lato**, e si cresce davvero
(`touch:min-h-11`) invece di allargare l'area con uno pseudo-elemento — due aree allargate adiacenti
si sovrappongono e il bersaglio accanto torna sotto misura in silenzio. **Le eccezioni sono due**:
l'interruttore di `Switch`, il cui disegno è il suo significato, e il segnaposto sulla mappa, che a
44 px si coprirebbe con i vicini ([D19], [D35]). Chi ne aggiunge una terza la registra qui e nell'ADR.

**Un controllo con un `min-width` esplicito non si stringe da solo: vuole `shrink-0`.**
`touch:min-w-11` **sostituisce** il `min-width: auto`, quindi dentro una riga piena il pulsante si
schiaccia a 44 px e la sua etichetta viene **dipinta sopra i vicini**. `Button` porta `shrink-0`; chi
scrive un controllo che non passa da `Button` ci pensi, e dove il gruppo non ci sta **va a capo** —
[D35].

**I 24 px con il mouse si verificano sopra i 1024 px**: sotto quella larghezza `touch:` vale sempre e
nasconde il caso.

**Un controllo che compare al passaggio del mouse non esiste su un dito**: sotto `touch:` è sempre
visibile.

**Nessuno sbordo orizzontale a 375, 768 e 1024 px.** Una tabella larga scorre dentro il proprio
`overflow-x-auto`, non trascina la pagina. **Lo sbordo non si misura sul documento** ma su ogni
contenitore che scorre e su ogni elemento: la skill `measure-screen` lo fa già, con le sue trappole
scritte — [D22].

**Quando due pannelli non ci stanno insieme, si sceglie quale guardare** — è il pianificatore, e i
due pannelli restano **montati**: smontarli distruggerebbe l'istanza di MapLibre — [D35].

**Un contenitore a cui una libreria aggiunge classi non può ricevere una `className` che varia**:
React riscrive `class` e cancella ciò che la libreria ci aveva messo. Le classi di chi impagina
stanno su un elemento esterno. Una regola che deve valere su un elemento disegnato da una libreria si
scrive in `src/index.css` dentro `@variant touch { … }`.

### Movimento

Un'animazione si giustifica **solo quando comunica un cambiamento**. In uno strumento usato otto ore
al giorno, un'animazione decorativa è rumore che si paga tutti i giorni.

- Durate fra 150 e 250 ms, **grafici compresi**: hanno una durata propria e un valore predefinito
  della libreria (1500 ms), che va impostato e non ereditato — `chartAnimation()` di
  `src/features/reports/chartTheme.ts`.
- `transition-colors` per gli stati al passaggio del mouse, `.animate-in` per ciò che entra in scena.
  Niente animazioni al caricamento di dati che erano già a schermo.
- **`prefers-reduced-motion` si rispetta**: il movimento si riduce a una comparsa senza spostamento,
  e le animazioni **non** si azzerano del tutto perché Radix aspetta la fine dell'animazione prima di
  smontare — [D29].
- **Su un componente Radix che compare e scompare, l'animazione va agganciata allo stato aperto**
  (`data-[state=open]:animate-in`), mai applicata sempre: con `fill-mode: both` l'elemento resta nel
  documento per sempre.
- **Un margine sinistro negativo con una `YAxis` a larghezza fissa taglia in silenzio la cifra più
  significativa.** Si verifica con l'etichetta **più lunga** che quel grafico può produrre — [D35].

### Le tre eccezioni dichiarate

Sono di leggibilità, non di gusto, e non se ne aggiungono senza registrarle nell'ADR.

- **La traccia sulla mappa** è un tratto scuro dentro un bordo chiaro, e l'opposto nel tema scuro: su
  tile beige e verdi una linea di un colore solo sparisce. Valori in `src/components/mapPalette.ts`.
  Deposito e tappa si distinguono per **forma**, non per colore.
- **Le serie dei grafici** usano la rampa `--chart-1..5`, che si inverte nel tema scuro. Quattro serie
  sono il massimo. La legenda tiene il campione **attaccato** al proprio nome.
- **Il codice QR** è nero su bianco in ogni tema: uno scanner non legge un QR a colori invertiti — [D49].

## Servizi esterni a quota limitata

Ogni chiamata verso geocoding, routing o matrice distanze passa da `src/services/cache.ts`: deduplica
le richieste in volo, serve dalla cache persistente, limita la frequenza. Le chiavi contengono solo i
parametri che influenzano il risultato.

## Installatore

**L'installatore si costruisce solo quando il committente lo chiede** (`npm run dist:win`): non alla
fine di ogni step, e non per verificare una modifica — per provare il programma si usa
`npm run electron:start`. **La prossima versione è la 1.0.0**, salvo che il committente chieda
esplicitamente un'alpha; la `version` di `package.json` è quella dell'installatore — [D41].

## Lingua

Interfaccia e commenti in italiano. Nomi di variabili, funzioni, tipi e file in inglese.

## Guardrail (ID stabili)

Gli ID servono a citare la regola invece di riparafrasarla: li usano l'hook, il `critic` e chi corregge.

| ID  | Tipo | Regola                                                                                                                                                                                                                                                                       |
| --- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| H1  | HARD | Nessun `any` esplicito (`: any`, `as any`, `<any>`) né `@ts-ignore` senza commento che ne spieghi il motivo                                                                                                                                                                  |
| H2  | HARD | Un solo componente React per file; il nome del file coincide con quello del componente                                                                                                                                                                                       |
| H3  | HARD | Massimo 350 righe per file                                                                                                                                                                                                                                                   |
| H4  | HARD | Import di `dexie` o di `src/db/db.ts` vietato fuori da `src/db/**`: la UI passa dai repository                                                                                                                                                                               |
| H5  | HARD | Chiamate a geocoding, routing o matrice distanze solo attraverso `src/services/cache.ts`                                                                                                                                                                                     |
| H6  | HARD | Prefissi responsive predefiniti di Tailwind (`sm:`, `md:`, `lg:`, `xl:`, `2xl:`): le soglie del progetto sono `tablet:`, `desktop:` e `touch:`. Gli altri nomi non esistono più nel tema e non generano nulla, **in silenzio**                                               |
| S1  | SOFT | Unità non di base nel modello di dominio, o formattazione fatta fuori da `src/lib/format.ts`                                                                                                                                                                                 |
| S2  | SOFT | Lingua: interfaccia e commenti in italiano, identificatori in inglese                                                                                                                                                                                                        |
| S3  | SOFT | Funzioni di dominio (costi, ottimizzazione, geometria) che importano React o Dexie                                                                                                                                                                                           |
| S4  | SOFT | Colore usato per decorare invece che per comunicare uno stato; valori esadecimali scritti nei componenti invece dei token                                                                                                                                                    |
| S5  | SOFT | Dimensione tipografica, spaziatura, raggio o altezza di controllo fuori dalla scala documentata in _Regole grafiche_; utility `shadow-*` di Tailwind al posto dei token d'ombra; bersaglio sotto i 44 px con `touch:`, o controllo raggiungibile solo al passaggio del mouse |
| S6  | SOFT | Animazione che non comunica un cambiamento di stato, o più lunga di 250 ms                                                                                                                                                                                                   |

Una violazione HARD è bloccante e non è discrezionale. Le SOFT si valutano nel contesto e non
superano mai la severità intermedia.

**Le regole hanno una implementazione sola, `scripts/guardrails.mjs`**, importata dall'hook — che
guarda il testo appena scritto — e da `npm run guardrails`, che misura tutto `src/`. Coperti
automaticamente **H1, H3, H4, H5, H6**. **H2 resta al `critic`**, e la scelta è misurata: la regex
ingenua dà **12 falsi positivi su 140 file** — [D36].

**Quello che nessuno strumento vede:** `prettier --write` passa da Bash, non da Edit, e il
formattatore può da solo portare un file oltre le 350 righe ([D17]). Per questo `npm run verify`
mette `guardrails` **dopo** `format:check`.

### Il cancello unico

```bash
npm run verify
```

Incatena `typecheck`, `test`, `lint`, `format:check` e `guardrails`, e si ferma al primo che
fallisce. **Non pipare mai un comando di verifica in `tail`, `head` o `grep`:** l'esito osservato
diventa quello della pipe e un passo fallito passa per verde. È un caso misurato.

`npm run checkboxes` verifica che i contatori del piano tornino con le caselle vere. Non sa se un
`[x]` è meritato — quello si verifica contro il codice — ma l'aritmetica non la sbaglia, ed è la
parte che ha sbagliato tre volte quando la faceva una persona.

## Soglie di revisione multiagente

| Momento               | Condizione                                                                                    | Azione                                                       |
| --------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Prima di implementare | il piano tocca più di 3 file, cambia lo schema Dexie, o introduce un nuovo layer              | invoca il subagent `supervisor` sul piano, con i file citati |
| Fine implementazione  | più di 2 file toccati, oppure più di 80 righe complessive                                     | invoca il subagent `critic`, oppure lancia `/review`         |
| Sempre                | tocchi `src/db/`, `src/services/cache.ts` o una funzione di calcolo costi o di ottimizzazione | invoca il subagent `critic`, a prescindere dalla dimensione  |

Sotto soglia si procede senza cerimonia: il costo del flusso multiagente deve restare proporzionato
al rischio della modifica.

**Un fan-out si dimensiona sui file da aprire, non sull'ambizione.** Un agente per file è lo spreco
tipico: si raggruppa finché ogni agente ha un lavoro che vale il proprio avvio, e **dieci agenti sono
già molti**. Nel blocco 6 ter venti agenti hanno riletto diciassette file dove otto bastavano, e la
rilettura è costata 2,2 milioni di token — [D36].

**Il lavoro senza una dipendenza reale parte in parallelo, per difetto.** Due fasi o due gruppi di
file che non condividono un'interfaccia ancora da scrivere — toccano tabelle, componenti o funzioni
diversi, e nessuno dei due legge un output che l'altro deve ancora produrre — si dispacciano insieme
invece che in coda, anche dentro un blocco con un ordine interno dichiarato: l'ordine vincola ciò che
**dipende**, non tutto ciò che è scritto vicino nel piano. Chi coordina lo dichiara esplicitamente
(«fase X e fase Y non condividono file, procedono insieme») invece di scoprirlo a metà lavoro.
**Resta fermo il contrario:** se una fase legge un'interfaccia che un'altra deve ancora costruire, si
aspetta — indovinare la firma di un componente non scritto costa più del tempo che il parallelismo
risparmierebbe, ed è la stessa assunzione non risolta che «chiedere invece di assumere»
(docs/regole-codice.md) vieta di portare avanti. Il blocco 7 ne ha la prova: la fase Sedi ha deciso
solo scrivendo il codice che `useDepots` doveva filtrare gli archiviati — un fan-out che avesse
indovinato prima quella firma per la fase successiva l'avrebbe indovinata male. La dimensione del
fan-out resta quella del paragrafo sopra: si raggruppa sui file, non sull'ambizione.

**La controverifica invece non si taglia, ed è l'eccezione alla riga qui sopra.** Ogni verdetto che
**ribalta** qualcosa — una casella, uno spostamento, un rilievo — passa da qualcuno che parte
dall'ipotesi opposta. Nel blocco 6 ter ha respinto **cinque ribaltamenti su nove** e **sei
spostamenti su otto**: senza, il piano avrebbe mentito in tutte e due le direzioni.

## Regole di codice estese

Le regole operative complete — tipi, correttezza React, confini dei layer, asincronia e gestione
errori — sono in [docs/regole-codice.md](docs/regole-codice.md). Vanno lette una volta e poi
consultate quando il `critic` cita un gruppo.

<!-- prettier-ignore -->
[D12]: docs/work-plan/00-decisioni-tecniche.md
[D17]: docs/work-plan/00-decisioni-tecniche.md
[D18]: docs/work-plan/00-decisioni-tecniche.md
[D19]: docs/work-plan/00-decisioni-tecniche.md
[D22]: docs/work-plan/00-decisioni-tecniche.md
[D28]: docs/work-plan/00-decisioni-tecniche.md
[D29]: docs/work-plan/00-decisioni-tecniche.md
[D30]: docs/work-plan/00-decisioni-tecniche.md
[D31]: docs/work-plan/00-decisioni-tecniche.md
[D32]: docs/work-plan/00-decisioni-tecniche.md
[D33]: docs/work-plan/00-decisioni-tecniche.md
[D34]: docs/work-plan/00-decisioni-tecniche.md
[D35]: docs/work-plan/00-decisioni-tecniche.md
[D36]: docs/work-plan/00-decisioni-tecniche.md
