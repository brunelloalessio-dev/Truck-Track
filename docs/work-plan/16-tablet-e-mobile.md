# Step 16 — Tablet e schermi piccoli

> Stato: **[x] Completato — 23/24 chiuse, 1 rientrata** · Taglia: **L** · Dipende da: 14 (base dei componenti)
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** **16A** guscio e convenzioni →
> blocco 2, **chiuso il 18 agosto 2026**. **16B** il pianificatore → blocco 6 bis, **chiuso il 19
> agosto 2026**, con le decisioni in [D35](00-decisioni-tecniche.md).
>
> **Le caselle erano 14**, contate il 19 agosto: il contatore diceva 10 qui e 12 nel `README.md`, e
> nessuno dei due tornava — i tre sbordi preesistenti sono caselle a tutti gli effetti. La
> quattordicesima l'ha aggiunta il blocco 6 misurando il pannello in verticale, ed è anche l'unica
> **rientrata**: la notifica non taglia niente, e la misura che lo diceva era quella di un riquadro
> vuoto.
>
> **Sono 24 perché il giro su tutte le schermate ne ha aggiunte dieci**, chiesto dal committente a
> pianificatore finito. Nove sono correzioni fatte, una — «trovati guardando, non censiti» — sta
> accanto ai tre sbordi perché è la stessa famiglia. Il contatore dice quante caselle sono davvero
> chiuse, non quante ce n'erano all'inizio.

## Il punto

L'applicazione oggi è pensata per un solo schermo: grande. Su tablet si difende, su telefono non
funziona affatto. E non è una questione di rifinitura: **è rotta**, con numeri che si misurano.

## Cosa succede davvero, misurato a 375 px

| Rilievo                            | Misura                                                             |
| ---------------------------------- | ------------------------------------------------------------------ |
| Sbordo orizzontale della pagina    | **113 px** — il contenuto è largo 488 px su un riquadro da 375     |
| Barra laterale                     | **228 px fissi**, sempre visibile: al contenuto restano **147 px** |
| Mappa nel pianificatore            | **larghezza 0 px**: scompare del tutto                             |
| Colonna delle tappe                | tiene i suoi **380 px** e spinge fuori tutto il resto              |
| Utility responsive in tutto `src/` | **24** vere, su 13 file: 12 `lg:`, 7 `sm:`, 5 `md:`, 0 `xl:`       |

Le misure sono state **rifatte il 18 agosto 2026** nel browser, a scheda attiva, e reggono tutte:
sbordo 113 px, barra laterale 228 px, colonna tappe 380 px, mappa 0 px. A 768 px non c'è sbordo ma la
mappa si riduce a **160 px**, che è inutilizzabile pur non essendo rotto.

Una misura del documento era invece **sbagliata per eccesso**: le utility responsive non sono 32 ma
**24**. Delle 32 occorrenze trovate da un `grep` ingenuo, 6 sono i token d'ombra `--shadow-sm/md/lg`
in `src/index.css` e 2 sono le chiavi `sm`/`md` dell'oggetto `SIZES` di `Button.tsx`. Correggerla
conta, perché sopravvalutava di un terzo la copertura già esistente.

La barra laterale si può ridurre a 68 px, ma è una scelta dell'utente e va comunque fatta a mano:
su telefono non deve esserci proprio.

## Gli ostacoli concreti

Non sono classi da aggiustare, sono decisioni di impaginazione:

- **`Sidebar.tsx`** è larga `w-[228px]` o `w-[68px]`, senza alcuna variante per schermo piccolo.
  Su telefono va sostituita da un pannello che si apre sopra il contenuto, e la voce attiva deve
  restare raggiungibile con il pollice.
- **`TripPlannerPage.tsx`** affianca una colonna da `w-[380px]` e la mappa. Sotto i 700 px i due
  pannelli non ci stanno insieme: serve una scelta di prodotto, non di CSS — o si alternano con una
  linguetta, o la mappa diventa il fondo e le tappe un foglio che sale dal basso.
- **`TripPlannerHeader.tsx`** allinea controlli da `w-64`, `w-40` e `w-56` su una riga sola.
- **La pseudo-tabella dei viaggi** (`TripsPage` + `TripRow`) ha le larghezze di colonna scritte
  **due volte**, nell'intestazione e nella riga. Su schermo stretto va ripensata come schede, e la
  duplicazione va tolta prima, altrimenti si sbaglia in due punti. _Correzione del 18 agosto: la
  rubrica luoghi non ha alcuna riga di intestazione, quindi lì la duplicazione non esiste. Il
  documento diceva "le due pseudo-tabelle": ne vale una._
- **`PageContainer.tsx`** ha `px-5` fisso e `max-w-[1400px]`: manca il caso opposto, quello stretto.
- **Il form del mezzo** ha 25 controlli su tre schede, in griglie `grid-cols-2` non condizionate.

## Lo step è spezzato in due, e non per comodità

Il documento diceva già, nel suo ordine consigliato, che **il pianificatore è il caso difficile e va
deciso prima di essere scritto**, e lo metteva per ultimo. Messo accanto al resto del piano, quel
"per ultimo" diventa un vincolo preciso: il pianificatore è anche la schermata che il **blocco 3**
(dettaglio tappa) e il **blocco 6** (ripartizione fra i mezzi) devono riscrivere. Farlo responsive
prima di loro significa farlo due volte.

Da qui la divisione, registrata in [D14](00-decisioni-tecniche.md):

- **16A — il guscio e le convenzioni.** Tutto ciò che è stabile e che ogni schermata nuova erediterà:
  soglie scritte, barra laterale, contenitore di pagina, griglie di schede e di form, finestre di
  dialogo, bersagli toccabili. **Va per primo**, perché ogni schermata costruita prima di queste
  convenzioni sarà costruita due volte.
- **16B — il pianificatore.** Va **dopo** il blocco 3 e il blocco 6, quando la sua forma definitiva
  è nota.

## 16A — Guscio e convenzioni · blocco 2 · **chiuso il 18 agosto 2026**

Le pagine più semplici per prime: servono a fissare le convenzioni, così quando si arriva al
pianificatore si sa già come ci si comporta.

- [x] Fissare le soglie e scriverle in `CLAUDE.md`, così ogni schermata nuova nasce già così —
      due sole, `tablet` 768 e `desktop` 1024, con i nomi di Tailwind rimossi e il guardrail **H6**
      a difenderli ([D18](00-decisioni-tecniche.md))
- [x] Barra laterale a pannello su schermo stretto, con chiusura da tastiera e ritorno del focus —
      `SidebarPanel.tsx`, con un `Dialog.Trigger` vero, quindi il ritorno del focus è quello nativo
      di Radix
- [x] `PageContainer` e le griglie di schede — cruscotto, flotta, aziende
- [x] Griglie dei form a una colonna sotto la soglia, con l'unica eccezione dichiarata dei campi
      numerici brevi che si leggono confrontandoli
- [x] Finestre di dialogo a tutto schermo su telefono — misurate 375×812 esatti, senza raggi né bordi
- [x] Pseudo-tabella dei viaggi convertita in schede, togliendo la duplicazione delle larghezze —
      una struttura sola che va a capo, larghezze in `tripColumns.ts` ([D20](00-decisioni-tecniche.md))
- [x] Ogni bersaglio toccabile ad almeno 44 px per lato — variante `touch:`, che si decide dal
      puntatore **oppure** dalla larghezza ([D19](00-decisioni-tecniche.md)); i controlli che
      comparivano al solo passaggio del mouse ora sono sempre visibili al tocco
- [x] Nessuno sbordo orizzontale a 375, 768 e 1024 px su tutte le pagine **tranne** il pianificatore

### Le misure a lavoro finito, rifatte nel browser

| Misura                             | Prima                             | Dopo                                 |
| ---------------------------------- | --------------------------------- | ------------------------------------ |
| Sbordo del **documento** a 375 px  | 113 px                            | **0**                                |
| Sbordo di **`main`** a 375 px      | (mai misurato)                    | **0** — era 71 px sul cruscotto      |
| Sbordo a 768 e 1024 px             | 0                                 | **0**, documento e `main`            |
| Barra laterale a 375 px            | 228 px fissi                      | **assente**, sostituita dal pannello |
| Bersagli sotto i 44 px             | diversi, il più piccolo 20 px     | **nessuno** a 375 e a 768 px         |
| Utility responsive                 | 24 su 13 file, con tre vocabolari | **94 su 37 file**, con uno solo      |
| Prefissi `sm:`/`md:`/`lg:` rimasti | 24                                | **0**                                |

**Le due righe dello sbordo sono due righe per un motivo, e il motivo è un difetto trovato in
extremis.** Misurando sul documento lo sbordo risultava zero anche quando non lo era: la pagina
scorre dentro `main`, che assorbe lo sbordo orizzontale e lo tiene per sé. Sul cruscotto erano 71
px, causati da una scheda che non sapeva stringersi attorno a un grafico. Il rimedio è `min-w-0` su
`Card`; il metodo di misura corretto e la storia stanno in [D22](00-decisioni-tecniche.md).

I bersagli sono stati contati includendo le aree allargate con pseudo-elemento, che un semplice
`getBoundingClientRect` non vede: si misura che cosa risponde davvero al tocco, con
`elementFromPoint` ai quattro estremi del quadrato da 44 px.

**Una cosa non è verificabile nel browser automatico** e va saputa: il pannello si chiude da solo
quando la larghezza supera la soglia, e quella chiusura si appoggia a un `ResizeObserver`. A scheda
considerata nascosta nessuna notifica di ridimensionamento viene consegnata — vedi il punto 4 di
[D13](00-decisioni-tecniche.md). Il _predicato_ è stato verificato (a 900 px il pulsante che apre
il pannello ha `offsetParent` nullo); resta non misurata la sola consegna dell'evento.

## Rilievi del 19 agosto 2026, trovati misurando durante il blocco 2 bis

Lo sbordo si misurava sui contenitori che scorrono, come impone [D22](00-decisioni-tecniche.md), e
quel metodo non vede una terza cosa: **un elemento con `overflow: visible` il cui contenuto è più
largo del proprio riquadro**. Non fa scorrere niente e non appare in nessuna delle due righe della
tabella qui sopra — dipinge il testo fuori dal bordo del pulsante, e si vede solo guardando.

Due sono stati trovati e chiusi il 19 agosto, ed erano nati quel giorno: 21 px del pulsante di
esportazione, che stava nell'intestazione della scheda dove a 375 px non c'è spazio, e 4 px della
barra superiore, dove il selettore dell'azienda non scendeva sotto la larghezza del nome. Ne restano
**tre preesistenti**, misurati e non ancora chiusi — il terzo è emerso il 19 agosto misurando le
schermate del blocco 3:

- [x] **«Svuota cache» dipinge 6 px di testo fuori dal proprio pulsante a 375 px**
      (`ApiCacheCard.tsx`, azione dell'intestazione). **La causa non era `CardHeader`**, ed è la
      stessa dei due sbordi qui sotto: `touch:min-w-11` sostituisce il `min-width: auto` di ogni
      elemento flessibile, quindi il pulsante può stringersi sotto la propria etichetta. `Button`
      porta ora `shrink-0`, e l'azione di `CardHeader` sta dentro un contenitore che non si stringe
      — [D35](00-decisioni-tecniche.md)
- [x] **«Linea Adriatica» a 768 px**: il rilievo era descritto male e la misura l'ha corretto — non
      dipingeva fuori, la tagliava il proprio `truncate`, che è lo sbordo _voluto_ di
      [D22](00-decisioni-tecniche.md). Il difetto vero era che al nome restavano 95 px a 768 e
      **una quarantina a 375**, perché la colonna dei chilometri entrava a `tablet:`: ora la riga va
      a capo come quella dell'elenco viaggi e i chilometri entrano da `desktop:`
- [-] **La notifica dipinge 16 px fuori dallo schermo a 375 px** — **rientrata**, rimisurata il 19
  agosto: il contenitore di Sonner esce di 16 px, ma la **pastiglia** sta a x=16 larga 343, cioè
  dentro lo schermo con lo stesso margine da tutti e due i lati; essendo `fixed` non fa scorrere
  niente, e `elementFromPoint` sui bordi dice che non intercetta clic. Sonner 2 applica già
  `--mobile-offset-right: 16px`. Era la misura di un riquadro vuoto
- [x] **Trovati guardando, non censiti** e chiusi nello stesso blocco: il promemoria di backup
      dipingeva **26 px** fuori nella barra superiore di **ogni** pagina a 768; il grafico dei costi
      mostrava **«4k €» al posto di 14.000 €**; i due filtri della flotta leggevano entrambi «Tutt»
      a 74 px l'uno; le frecce di riordino della tappa erano a 20 px con il mouse

Nessuno dei due fa scorrere la pagina, e per questo hanno attraversato il blocco 2 senza essere
visti: la misura giusta non è il documento, non è `main`, è `scrollWidth > clientWidth` **su ogni
elemento**.

## 16B — Il pianificatore · blocco 6 bis, dopo i blocchi 3 e 6

- [x] **Il riepilogo del viaggio si prende metà del pannello, e in verticale è il vero problema.**
      Con **tre** mezzi il conto era peggiore di quello scritto: colonna 608 px, **riepilogo 411** ed
      **elenco 86**. La risposta alla domanda «che cosa si vede sempre» è **il totale**, con le
      pastiglie che lo qualificano; il dettaglio — tessere, righe per mezzo, voci di costo — si va a
      cercare. Il costo **per mezzo** non si perde chiudendo: sta già sull'intestazione di ogni
      gruppo dell'elenco. Dopo: elenco **357 px** a 375, riepilogo **50**
- [x] Pianificatore ripensato per schermo stretto: **le tappe e la mappa si alternano con due
      linguette** sotto `desktop`, e la soglia è una somma — 380 dell'elenco, 380 di mappa leggibile,
      228 di barra laterale. Il foglio trascinabile è stato scartato perché compete con la panoramica
      della mappa e non si verifica. I due pannelli restano montati: smontare `MapView` distruggerebbe
      l'istanza di MapLibre a ogni scambio
- [x] Verifica su tablet in verticale e in orizzontale, non solo su telefono: **768×1024** e
      **1024×768**, che è il caso in cui la divisione in due colonne incontra uno schermo basso

### Le misure a lavoro finito, rifatte nel browser

| Misura                                       | Prima                           | Dopo                               |
| -------------------------------------------- | ------------------------------- | ---------------------------------- |
| Sbordo di `main` sul pianificatore a 375 px  | 413 px                          | **0**                              |
| Sbordo di `main` sul pianificatore a 768 px  | 248 px                          | **0**                              |
| Larghezza della mappa a 375 px               | 0 px                            | **375**, a pannello pieno          |
| Larghezza della mappa a 768 px               | 160 px                          | **768**, a pannello pieno          |
| Elenco delle tappe a 375×812                 | 156 px                          | **357**                            |
| Riepilogo su finestra alta 720 px (3 mezzi)  | 411 px                          | **50**                             |
| Intestazione del pianificatore a 375 px      | una riga da 649 px di contenuto | **tre righe, 165 px, zero sbordo** |
| Sbordo dipinto su ogni pagina a 375 e 768 px | 4 elementi (119, 26, 17, 6)     | **nessuno**                        |

Il pianificatore è ora l'unica schermata che a 375 px cambia forma invece di stringersi, ed è
dichiarato: sotto `desktop` i due pannelli non ci stanno insieme e la scelta è quale guardare.

## Il giro su tutte le schermate, chiesto a lavoro finito

Chiuso il pianificatore, il committente ha chiesto di guardare **ogni** schermata su telefono e di
correggere ciò che si legge peggio. Il criterio era «informazione che si perde», non rifinitura, e i
rilievi sono passati da uno scettico prima di essere creduti. Il perché di ciascuno sta in
[D35](00-decisioni-tecniche.md); qui la lista:

- [x] La **targa** — e per una persona il numero di patente — smette di sparire sotto `tablet:` nelle
      manutenzioni e nelle incombenze; le tre righe che la ospitano vanno a capo invece di tagliare
- [x] I **chilometri di una voce di registro** si vedono a ogni larghezza, non solo da `desktop:`
- [x] Il **nome dell'autista** nel titolo della propria scheda va a capo invece di troncarsi
- [x] **«archiviato»** esce dal `truncate` dell'etichetta di un luogo: uno stato non si accorcia
- [x] I **quattro filtri delle manutenzioni** passano a una colonna sotto la soglia: a 768 px erano
      quattro colonne da 117 px con 71 utili, dove «Tutti gli intestatari» ne chiede 130
- [x] Le **tessere numeriche** di report e cache contano le colonne sulla larghezza disponibile con un
      pavimento: a colonne fisse, a 1024 px, «66.306 km» finiva dipinto fuori dalla propria scheda
- [x] Il **grafico dei costi** smette di mostrare «4k €» al posto di 14.000 €. Era già censito fra i
      debiti come «6 px fuori dal grafico» e rimandato al blocco 8: visto su un telefono si è capito
      che non era un'etichetta che sborda, era una cifra che sparisce
- [x] I **filtri della flotta** smettono di leggere entrambi «Tutt»: erano 74 px l'uno
- [x] Il **minimo con il mouse** — 24 px — arriva dove c'era solo `touch:min-h-11`: sopra i 1024 px
      quella variante non vale, e sette bersagli stavano fra 19 e 23 px

### Che cosa resta aperto, dichiarato

- **La mappa nasce dentro un `display: none`** quando il pianificatore si apre da telefono. In
  Chromium è misurato che funziona — contesto WebGL creato, canvas che passa a 750×1060 al primo
  passaggio, sette segnaposti e sei tratti disegnati. **Su WebKit non è verificato**, e va provato su
  un iPhone vero.
- **I segnaposti restano a 26 px** contro i 44 della regola: è la seconda eccezione dichiarata di
  [D19](00-decisioni-tecniche.md), perché a 44 si coprirebbero fra loro. La tappa si sceglie anche
  dall'elenco, che è il bersaglio grande.
- **Il pulsante che chiude una notifica è 20 px**: lo disegna Sonner, compare solo mentre una
  notifica è a schermo, e la notifica si chiude comunque da sola. Misurato, non corretto.

## Definizione di completato

## Definizione di completato

A 375, 768 e 1024 px si arriva in fondo ai flussi principali — creare un mezzo, creare un viaggio,
aggiungere una tappa, leggere i report — senza scorrimento orizzontale e senza controlli
irraggiungibili.

## Note

**I controlli che compaiono al passaggio del mouse non esistono su un dito.** Il riordino delle
tappe, l'eliminazione di un luogo e l'eliminazione di una tappa sono oggi `opacity-0` finché non
passa il mouse: su un telefono sono semplicemente invisibili e inarrivabili. È lo stesso difetto
che rendeva quei bersagli irraggiungibili da tastiera, già corretto per il focus nel Lotto 0 dello
Step 14 — ma il tocco resta scoperto, e va risolto rendendoli sempre visibili sotto la soglia.
