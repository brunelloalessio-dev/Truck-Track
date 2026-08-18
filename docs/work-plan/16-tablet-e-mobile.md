# Step 16 — Tablet e schermi piccoli

> Stato: **[ ] Da fare — 0/9** · Taglia: **L** · Dipende da: 14 (base dei componenti)
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** **16A** guscio e convenzioni →
> blocco 2, subito. **16B** il pianificatore → blocco 5 bis, dopo i blocchi 3 e 5.

## Il punto

L'applicazione oggi è pensata per un solo schermo: grande. Su tablet si difende, su telefono non
funziona affatto. E non è una questione di rifinitura: **è rotta**, con numeri che si misurano.

## Cosa succede davvero, misurato a 375 px

| Rilievo | Misura |
|---|---|
| Sbordo orizzontale della pagina | **113 px** — il contenuto è largo 488 px su un riquadro da 375 |
| Barra laterale | **228 px fissi**, sempre visibile: al contenuto restano **147 px** |
| Mappa nel pianificatore | **larghezza 0 px**: scompare del tutto |
| Colonna delle tappe | tiene i suoi **380 px** e spinge fuori tutto il resto |
| Utility responsive in tutto `src/` | **24** vere, su 13 file: 12 `lg:`, 7 `sm:`, 5 `md:`, 0 `xl:` |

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
  duplicazione va tolta prima, altrimenti si sbaglia in due punti. *Correzione del 18 agosto: la
  rubrica luoghi non ha alcuna riga di intestazione, quindi lì la duplicazione non esiste. Il
  documento diceva "le due pseudo-tabelle": ne vale una.*
- **`PageContainer.tsx`** ha `px-5` fisso e `max-w-[1400px]`: manca il caso opposto, quello stretto.
- **Il form del mezzo** ha 25 controlli su tre schede, in griglie `grid-cols-2` non condizionate.

## Lo step è spezzato in due, e non per comodità

Il documento diceva già, nel suo ordine consigliato, che **il pianificatore è il caso difficile e va
deciso prima di essere scritto**, e lo metteva per ultimo. Messo accanto al resto del piano, quel
"per ultimo" diventa un vincolo preciso: il pianificatore è anche la schermata che il **blocco 3**
(dettaglio tappa) e il **blocco 5** (ripartizione fra i mezzi) devono riscrivere. Farlo responsive
prima di loro significa farlo due volte.

Da qui la divisione, registrata in [D14](00-decisioni-tecniche.md):

- **16A — il guscio e le convenzioni.** Tutto ciò che è stabile e che ogni schermata nuova erediterà:
  soglie scritte, barra laterale, contenitore di pagina, griglie di schede e di form, finestre di
  dialogo, bersagli toccabili. **Va per primo**, perché ogni schermata costruita prima di queste
  convenzioni sarà costruita due volte.
- **16B — il pianificatore.** Va **dopo** il blocco 3 e il blocco 5, quando la sua forma definitiva
  è nota.

## 16A — Guscio e convenzioni · blocco 2

Le pagine più semplici per prime: servono a fissare le convenzioni, così quando si arriva al
pianificatore si sa già come ci si comporta.

- [ ] Fissare le soglie e scriverle in `CLAUDE.md`, così ogni schermata nuova nasce già così
- [ ] Barra laterale a pannello su schermo stretto, con chiusura da tastiera e ritorno del focus
- [ ] `PageContainer` e le griglie di schede — cruscotto, flotta, aziende
- [ ] Griglie dei form a una colonna sotto la soglia
- [ ] Finestre di dialogo a tutto schermo su telefono
- [ ] Pseudo-tabella dei viaggi convertita in schede, togliendo la duplicazione delle larghezze
- [ ] Ogni bersaglio toccabile ad almeno 44 px per lato: oggi diversi controlli stanno a 20 px e
      compaiono solo al passaggio del mouse, che su un dito non esiste
- [ ] Nessuno sbordo orizzontale a 375, 768 e 1024 px su tutte le pagine **tranne** il pianificatore

## 16B — Il pianificatore · blocco 5 bis, dopo i blocchi 3 e 5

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
