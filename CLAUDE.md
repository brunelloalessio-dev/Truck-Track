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
- **Ciò che non deve finire nel file di backup non sta nelle tabelle Dexie.** `exportAll()` esporta
  le tabelle: un segreto scritto in `Settings` finisce nel JSON che l'utente passa a un collega.
  Quelle cose vivono dietro `src/lib/localValue.ts` — oggi la chiave di OpenRouteService e la data
  dell'ultimo backup — così l'esclusione è **per costruzione** e non per una lista da ricordare. Il
  perché, e il limite (non è segretezza, è esclusione dal backup), stanno in D28.
- **Una tabella nuova nel backup vuole un passo nella catena.** `backupDataSchema` ha le tabelle come
  chiavi **obbligatorie**: appena ne entra una, ogni file esportato prima fallisce `safeParse` e
  l'applicazione risponde «il file non è un backup valido» a chi ha in mano l'unica copia dei propri
  dati. Il rimedio esiste ed è `src/db/backupUpgrades.ts` — funzioni pure, un passo per versione,
  applicate **prima** della validazione. Chi aggiunge una tabella aggiunge il suo passo; un test
  diventa rosso se se ne dimentica. **`BACKUP_SCHEMA_VERSION` non è `db.version(n)`**: il primo
  versiona la forma del _file_, il secondo gli _indici_ di questo browser, e da D31 i due numeri
  divergono — riallinearli sembra una correzione e non lo è.
- **Il costo di un viaggio si calcola alla data del viaggio.** `computeCost` riceve `date`, `rates`
  (le tariffe dell'azienda) e `fuelPrices` (il suo storico), e il prezzo lo sceglie `priceAt` di
  `src/services/fuelPrices.ts`. Chi aggiunge un chiamante gli passa la data del viaggio, mai «oggi»:
  valorizzare il passato al prezzo di adesso è il difetto che [D33](docs/work-plan/00-decisioni-tecniche.md)
  esiste per togliere. La **regola del ripiego** va conosciuta: un viaggio più vecchio di tutto lo
  storico prende il prezzo **più vecchio conosciuto** — non quello di oggi, e non zero.
- **Chi sceglie fra due mezzi guarda il €/km; chi decide se aprire un giro guarda il costo intero.**
  `costPerKm` di `src/services/optimizer.ts` lascia fuori costo fisso e costo dell'autista, ed è
  giusto così: sono per viaggio e a tempo, non al chilometro. Ma sono anche le due voci che si
  pagano **una volta per mezzo impiegato**, quindi la ripartizione confronta il costo del giro
  **con** e **senza** la tappa (`marginalCost` di `src/services/assignmentRun.ts`), che passa da
  `computeCost`. Con il €/km al suo posto, aprire un mezzo in più sembra gratis: misurato, 1.691 €
  contro 989 € — [D34](docs/work-plan/00-decisioni-tecniche.md).
- **Un'assegnazione non si invalida, si riverifica.** Il percorso ha una fotografia degli `stopIds`
  e quindi può avere un `isStale`; la ripartizione vive **sulle tappe stesse** e non ha niente da
  confrontare. `checkAssignment` di `src/services/assignmentCheck.ts` ricalcola i vincoli contro le
  tappe di adesso a ogni lettura, ed è l'unico modo di vedere un carico cresciuto **dopo**
  l'assegnazione. Chi aggiunge un vincolo lo aggiunge in `assignmentConstraints.ts`, che è il file
  che la ripartizione e la riverifica condividono per non dire due cose diverse della stessa tappa.
- **`Stop.assignedVehicleId` assente vuol dire due cose diverse**, e la regola sta solo in
  `effectiveVehicleId`: su un viaggio con **un mezzo** significa quel mezzo — è la situazione di ogni
  viaggio già in archivio — e con **più mezzi** significa «non assegnata». Il sottinteso si spegne
  con `implicitSingleVehicle: false` dove «nessun mezzo» è una scelta appena fatta dall'utente, cioè
  nella bozza della ripartizione.

- **`Settings` è una riga sola per tutte le aziende, quindi ci sta solo ciò che non cambia cambiando
  azienda**: oggi `currency`, `theme` e `activeCompanyId`. Le tariffe operative stanno in
  `companySettings` e i prezzi in `fuelPrices`, per azienda. Il criterio da applicare prima di
  aggiungere un campo: **se cambiando azienda la risposta cambia, non appartiene a quella riga**.
- **`FuelType` è ciò che si compra e ha un prezzo; come il mezzo si muove lo dice `Powertrain`.**
  «Ibrido» non è un carburante: metterlo nel primo elenco vorrebbe dire inventare il prezzo
  dell'ibrido, e da lì produrre costi sbagliati in silenzio. `CostBreakdown.fuelLiters` sono **solo
  litri**, i kilowattora stanno in `energyKwh`, e il costo dei due resta una voce sola.
- **Per cancellare un campo si passa `undefined` esplicito**, non si omette la chiave: `Table.update`
  di Dexie scorre le chiavi che riceve e tratta `undefined` come cancellazione, mentre una chiave
  assente non è un'istruzione e lascia in archivio il valore precedente.
- **Un errore che l'utente deve vedere passa da `showError` di `src/app/errors.ts`**, e nient'altro.
  Le scritture che partono senza essere attese si chiudono con `.catch(reportFailure('…'))`: esiste
  un gestore di `unhandledrejection`, quindi una promessa rifiutata e dimenticata diventa una
  notifica in faccia all'utente. Un silenzio voluto si dichiara, come fa `bestEffort` in
  `src/services/cache.ts` per i contatori di quota.

## Unità di misura

Nel database e nel codice si usano sempre unità di base: metri, secondi, chilogrammi, metri
cubi, euro, date ISO 8601. La conversione in unità leggibili avviene solo in fase di
visualizzazione, tramite gli helper di `src/lib/format.ts`.

## Regole grafiche

L'interfaccia è **monocromatica**. La decisione e il suo perché stanno in D12 di
[docs/work-plan/00-decisioni-tecniche.md](docs/work-plan/00-decisioni-tecniche.md).

### Colore

- **Il colore comunica uno stato, mai altro.** Scadenza superata, mezzo fermo, costo in aumento,
  errore di validazione. Se una cosa è colorata e non sta dicendo _in che stato si trova_, il colore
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

| Misura        | Uso                                                                 |
| ------------- | ------------------------------------------------------------------- |
| `text-[12px]` | solo dove lo spazio non concede altro                               |
| `text-[13px]` | etichette, badge, suggerimenti, didascalie, intestazioni di tabella |
| `text-[14px]` | testo secondario dentro riquadri densi                              |
| `text-[15px]` | **testo di corpo**, il valore più frequente dell'applicazione       |
| `text-[16px]` | testo di corpo in evidenza                                          |
| `text-[17px]` | titolo di una finestra di dialogo                                   |
| `text-[19px]` | titolo di sezione, marchio                                          |
| `text-[24px]` | titolo di pagina                                                    |
| `text-[28px]` | valore di un KPI                                                    |

Le classi nominate di Tailwind (`text-sm`, `text-xs`) non si usano: la scala è una sola ed è questa.
Pesi: `font-medium` per etichette e voci attive, `font-semibold` per i titoli. Nient'altro, con
**una sola eccezione dichiarata**: l'iniziale dell'azienda dentro il proprio quadratino pieno, che è
`font-bold`. È un carattere solo, in negativo, largo dai 12 ai 17 px: in `semibold` si assottiglia e
il quadratino sembra vuoto. Vale per quel caso e per nessun altro — un'altra si registra qui e in
[D30](docs/work-plan/00-decisioni-tecniche.md), come già si fa per le eccezioni sul colore.
I numeri che stanno in colonna vogliono `.tnum`, altrimenti le cifre ballano fra una riga e l'altra.

### Spazio e densità

È un gestionale, non una pagina di presentazione: la densità è una funzionalità.

- Distanze: `gap-2` fra elementi affini, `gap-3` fra gruppi, `gap-4` fra sezioni.
- Altezza dei controlli: `h-9.5` per quelli normali, `h-8` per quelli compatti. Un controllo
  cliccabile non scende mai sotto i 24 px per lato.
- **Una riga non è un controllo, e sta a `h-9`.** Le voci di navigazione, le voci di un menu e il
  selettore dell'azienda sono righe di un elenco: 36 px è la loro misura, e la scala dei controlli
  non li riguarda. Il motivo sta in [D30](docs/work-plan/00-decisioni-tecniche.md) — una riga si
  scorre con l'occhio e la sua densità è una funzionalità, un controllo si centra col dito e la sua
  misura minima è un vincolo. Chi scrive un campo o un pulsante **non dichiara l'altezza**: la
  prende da `CONTROL_CLASS` o da `Button`, ed è così che la scala resta una.
- Raggi: `rounded-lg` per i controlli, `rounded-xl` per gli elementi di elenco, `rounded-[14px]` per
  le schede, `rounded-2xl` per le finestre di dialogo, `rounded-full` solo per pastiglie e pallini.
- Le ombre passano dai token `--shadow-sm/md/lg`, che cambiano con il tema. Le utility `shadow-*` di
  Tailwind vengono compilate a valori fissi e nel tema scuro non si scuriscono: non si usano.

### Soglie e schermi stretti

Le soglie sono **due**, e i nomi predefiniti di Tailwind — `sm:`, `md:`, `lg:`, `xl:`, `2xl:` — sono
stati **rimossi** dal tema. Il motivo sta in [D18](docs/work-plan/00-decisioni-tecniche.md): con due
vocabolari attivi la stessa soglia si scriverebbe in due modi. Chi ne scrive uno non ottiene un
errore, ottiene **una classe che non esiste e non fa nulla**: per questo è il guardrail **H6**, è
bloccante, e l'hook lo intercetta mentre si scrive.

| Prefisso    | Da      | Che cos'è                                             |
| ----------- | ------- | ----------------------------------------------------- |
| _(nessuno)_ | 0 px    | **telefono**: è il caso di partenza, non l'eccezione  |
| `tablet:`   | 768 px  | tablet, e finestra stretta sulla scrivania            |
| `desktop:`  | 1024 px | scrivania                                             |
| `touch:`    | —       | puntatore grosso **oppure** larghezza sotto `desktop` |

**Si scrive prima il telefono.** La classe senza prefisso descrive lo schermo stretto, `tablet:` e
`desktop:` allargano. Partire dal largo e restringere obbligherebbe a scrivere due regole per ogni
elemento invece di una.

`touch:` non è una soglia di larghezza, ed è l'unico modo per dire «questo si tocca con un dito».
Sono due condizioni perché nessuna delle due basta: un tablet in orizzontale sta oltre i 1024 px ed
è comunque un dito, e una finestra stretta sulla scrivania va comunque verificata a quelle misure.

**Le griglie.** Quattro casi, e non se ne inventano altri:

| Contenuto                 | Sotto la soglia                                             | Sopra                 |
| ------------------------- | ----------------------------------------------------------- | --------------------- |
| KPI e tessere numeriche   | `grid-cols-2`                                               | `desktop:grid-cols-N` |
| campi di un form          | `grid-cols-1`, una colonna                                  | `tablet:grid-cols-N`  |
| schede di un elenco       | `grid-cols-[repeat(auto-fill,minmax(min(290px,100%),1fr))]` | la stessa             |
| pannelli grandi e grafici | una colonna                                                 | `desktop:grid-cols-N` |

**La soglia si sceglie sulla larghezza che la griglia ha davvero, non su cosa contiene.** Una
griglia che _è_ la pagina aspetta `desktop:`, perché fino a lì la larghezza se la mangia la barra
laterale. Una griglia dentro una scheda che a `tablet` occupa già tutta la pagina passa a più
colonne da `tablet:`, perché lo spazio ce l'ha. Le due cose sembrano un'incoerenza e non lo sono:
in caso di dubbio si misura la colonna e si guarda se il contenuto ci sta su una riga.

Il `min(290px,100%)` della griglia di schede non è un vezzo: senza, una scheda con minimo 290 px
dentro un contenitore da 280 px sborda invece di stringersi.

**`min-w-0` sugli elementi di una griglia o di un contenitore flessibile.** Per impostazione
predefinita un elemento non scende sotto la larghezza minima del proprio contenuto: basta un
grafico dentro una scheda perché la scheda sfondi la colonna e si porti dietro la pagina. `Card` lo
porta già di suo; chi scrive un contenitore diverso ci pensi.

**L'unica eccezione alla colonna singola** sono i gruppi di **campi numerici brevi con etichetta
breve** — ingombri, pesi, prezzi dei carburanti — che restano a `grid-cols-2`. Non è densità: sono
valori che si leggono confrontandoli fra loro, e una colonna sola li allontanerebbe proprio dove
vanno guardati insieme. Se l'etichetta non entra su una riga, l'eccezione non vale.

**Bersagli toccabili.** Sotto `touch:` ogni controllo cliccabile arriva ad almeno **44 px** per lato.
La strada normale è **crescere davvero** (`touch:min-h-11`), non allargare l'area con uno
pseudo-elemento: due aree allargate adiacenti si sovrappongono, nella sovrapposizione vince
l'ultima disegnata, e il bersaglio accanto torna sotto misura senza che nulla lo segnali.

Le eccezioni ammesse sono **due**, e sono la stessa idea vista da due lati:

- **Il controllo il cui disegno è il suo significato**: l'interruttore di `Switch`. Ingrandirlo non
  lo rende più grande, lo rende un altro interruttore. Lì l'area si allarga con lo pseudo-elemento,
  e la riga che lo contiene cresce a 44 px perché l'etichetta — che è il bersaglio più comodo dei
  due — sia alta quanto la riga.
- **Il segnaposto sulla mappa**, che resta a 26 px. A 375 px due segnaposti già si toccano: portarli
  a 44 li farebbe coprire l'uno con l'altro, che è lo stesso difetto per cui la scorciatoia dello
  pseudo-elemento è vietata, applicato al disegno invece che all'area. Vale perché **la mappa non è
  mai l'unico modo di arrivare a una tappa**: nell'elenco la riga è a tutta larghezza. I controlli di
  zoom invece crescono davvero — [D35](docs/work-plan/00-decisioni-tecniche.md).

Chi ne aggiunge una terza la registra qui e nell'ADR, come già si fa con le eccezioni sul colore.

**Un controllo con un `min-width` esplicito non si stringe da solo: vuole `shrink-0`.** È il rovescio
di `touch:min-w-11`, e va saputo perché non somiglia a un difetto: quel `min-width` **sostituisce** il
`min-width: auto` che ogni elemento flessibile ha di suo, cioè proprio la regola che gli impedisce di
scendere sotto la larghezza del proprio contenuto. Dentro una riga piena il pulsante si stringe fino
a 44 px e la sua etichetta, che è `whitespace-nowrap`, viene **dipinta sopra i vicini** — 119, 26 e 6
px misurati in tre punti diversi, con una causa sola. `Button` porta `shrink-0` di suo; chi scrive un
controllo che non passa da `Button` ci pensi. Dove il gruppo non ci sta, **va a capo**.

**Una regola che deve valere su un elemento disegnato da una libreria** — i controlli di MapLibre —
si scrive in `src/index.css` dentro `@variant touch { … }`: applica la condizione della variante a
una regola che utility non è, e la soglia resta dichiarata in un posto solo.

I 24 px per lato delle _Regole grafiche_ restano il minimo con il mouse, e si verificano **sopra i
1024 px**: sotto quella larghezza `touch:` vale sempre e nasconde il caso — due frecce a 20 px hanno
attraversato così tutto lo Step 16.

**Un controllo che compare al passaggio del mouse non esiste su un dito.** Se sta dietro a
`opacity-0` e a `group-hover`, sotto `touch:` deve essere sempre visibile.

**Nessuno sbordo orizzontale a 375, 768 e 1024 px.** Una tabella larga scorre dentro il proprio
contenitore (`overflow-x-auto`), non trascina con sé la pagina.

**Quando due pannelli non ci stanno insieme, si sceglie quale guardare.** È il caso del
pianificatore, ed è l'unica schermata che sotto `desktop` cambia forma invece di stringersi: la
soglia è una somma — 380 px di elenco, 380 di mappa leggibile, 228 di barra laterale — e sotto quella
cifra la mappa non si restringe, sparisce. Due linguette alternano i pannelli, che restano **montati**
e si nascondono: smontarli distruggerebbe l'istanza di MapLibre a ogni scambio. Il perché per esteso
sta in [D35](docs/work-plan/00-decisioni-tecniche.md).

**Un contenitore a cui una libreria aggiunge classi non può ricevere una `className` che varia.**
React riscrive l'attributo `class` quando la prop cambia, e cancella ciò che la libreria ci aveva
messo: nascondere la mappa faceva sparire `maplibregl-map` e **il canvas usciva dal proprio riquadro**,
disegnandosi sopra l'intestazione. Le classi di chi impagina stanno su un elemento esterno, quello
della libreria porta una stringa che non cambia mai.

### Movimento

Un'animazione si giustifica **solo quando comunica un cambiamento**: qualcosa che compare, che si
carica, un valore che sale. Un'animazione decorativa in uno strumento usato otto ore al giorno è
rumore che si paga tutti i giorni.

- Durate fra 150 e 250 ms. Oltre, si nota di essere in attesa. **Vale anche per i grafici**, che
  hanno una durata propria e un valore predefinito della libreria: va impostata, non ereditata.
- `transition-colors` per gli stati al passaggio del mouse, `.animate-in` per ciò che entra in scena.
- Niente animazioni al caricamento di dati che erano già a schermo.
- **`prefers-reduced-motion` si rispetta**, e da D29 è implementato: sotto quella preferenza il
  movimento si riduce a una comparsa senza spostamento — le transizioni perdono `transform` e
  tengono colore, opacità e ombra — e le animazioni dei grafici si spengono. Le animazioni **non**
  si azzerano del tutto, perché Radix aspetta la fine dell'animazione prima di smontare. Non è una
  gentilezza, per alcune persone è la differenza fra usare lo strumento e stare male.
- **Un grafico nuovo dichiara la propria durata**: `chartAnimation()` di
  `src/features/reports/chartTheme.ts`. Il valore predefinito di Recharts è 1500 ms, sei volte il
  massimo ammesso qui, e non si vede fino a quando non lo si misura.
- **Un margine sinistro negativo con una `YAxis` a larghezza fissa taglia la cifra più
  significativa**, e lo fa in silenzio: `margin.left: -14` con `width={48}` lascia 34 px, e «14k €» ne
  vuole quaranta — 14.000 € si leggeva «4k €». Si verifica con l'etichetta **più lunga** che quel
  grafico può produrre, non con quella che c'è oggi.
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

Una violazione HARD è bloccante e non è discrezionale. Le SOFT si valutano nel contesto e
non superano mai la severità intermedia.

L'hook `.claude/hooks/guardrails.mjs` intercetta automaticamente H1, H4, H5 e H6 sul testo
appena scritto. H2 e H3 restano al `critic`: come espressioni regolari darebbero troppi
falsi positivi.

## Soglie di revisione multiagente

| Momento               | Condizione                                                                                    | Azione                                                      |
| --------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Prima di implementare | il piano tocca più di 3 file, cambia lo schema Dexie, o introduce un nuovo layer              | invoca il subagent `supervisor` sul riepilogo del piano     |
| Fine implementazione  | più di 2 file toccati, oppure più di 80 righe complessive                                     | invoca il subagent `critic`, oppure lancia `/review`        |
| Sempre                | tocchi `src/db/`, `src/services/cache.ts` o una funzione di calcolo costi o di ottimizzazione | invoca il subagent `critic`, a prescindere dalla dimensione |

Sotto soglia si procede senza cerimonia: il costo del flusso multiagente deve restare
proporzionato al rischio della modifica.

## Regole di codice estese

Le regole operative complete — tipi, correttezza React, confini dei layer, asincronia e
gestione errori — sono in [docs/regole-codice.md](docs/regole-codice.md). Vanno lette una
volta e poi consultate quando il `critic` cita un gruppo.
