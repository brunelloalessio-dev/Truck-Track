# Step 16 — Tablet e schermi piccoli

> Stato: **[~] In corso — 8/14, 16A chiuso** · Taglia: **L** · Dipende da: 14 (base dei componenti)
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** **16A** guscio e convenzioni →
> blocco 2, **chiuso il 18 agosto 2026**. **16B** il pianificatore → blocco 6 bis, dopo i blocchi 3
> e 6, ed è **la prossima cosa da fare**.
>
> **Le caselle sono 14**, contate il 19 agosto: il contatore diceva 10 qui e 12 nel `README.md`, e
> nessuno dei due tornava — i tre sbordi preesistenti sono caselle a tutti gli effetti. La
> quattordicesima l'ha aggiunta il blocco 6 misurando il pannello in verticale.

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

- [ ] **«Svuota cache» dipinge 6 px di testo fuori dal proprio pulsante a 375 px**
      (`ApiCacheCard.tsx`, azione dell'intestazione). Stessa causa dei 21 px chiusi oggi:
      l'intestazione di `Card` mette titolo e azione su una riga sola che non va a capo, e un
      `whitespace-nowrap` che non entra non stringe il pulsante. Il rimedio generale è un
      `flex-wrap` su `CardHeader`, che è un componente condiviso: **va deciso, non improvvisato**,
      perché tocca ogni scheda dell'applicazione
- [ ] **«Linea Adriatica» dipinge 6 px fuori dal proprio riquadro a 768 px**, nell'elenco dei
      prossimi viaggi del cruscotto
- [ ] **La notifica dipinge 16 px fuori dallo schermo a 375 px.** Misurata il 19 agosto durante il
      blocco 3, e **preesistente**: è il contenitore di Sonner, `position: fixed`, che si dà una
      larghezza propria di 375 px e un margine di 16, quindi su un telefono da 375 il bordo destro
      della notifica finisce oltre. Non fa scorrere niente — è `fixed` — e taglia il lato destro
      della pastiglia. `AppToaster.tsx` non dichiara una larghezza: il rimedio è una riga lì, ma
      tocca **tutte** le notifiche dell'applicazione, quindi va deciso come gli altri due e non
      improvvisato dentro un blocco che riguarda altro

Nessuno dei due fa scorrere la pagina, e per questo hanno attraversato il blocco 2 senza essere
visti: la misura giusta non è il documento, non è `main`, è `scrollWidth > clientWidth` **su ogni
elemento**.

## 16B — Il pianificatore · blocco 6 bis, dopo i blocchi 3 e 6

- [ ] **Il riepilogo del viaggio si prende metà del pannello, e in verticale è il vero problema.**
      Misurato il 19 agosto su una finestra alta 720 px: la colonna di sinistra è alta 608 px, di cui
      **384 il riepilogo** e **113 l'elenco delle tappe** — cioè l'unica area con cui si lavora ne ha
      meno di un quinto. È cresciuto con il blocco 6, che gli ha aggiunto una riga per mezzo, e la
      domanda da rispondere è che cosa si vede sempre e che cosa si va a cercare
- [ ] Pianificatore ripensato per schermo stretto: o le tappe e la mappa si alternano con una
      linguetta, o la mappa diventa il fondo e le tappe un foglio che sale dal basso. È una scelta
      di prodotto, non di CSS, e va fatta quando il pannello di ripartizione fra i mezzi esiste già
- [ ] Verifica su tablet in verticale e in orizzontale, non solo su telefono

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
