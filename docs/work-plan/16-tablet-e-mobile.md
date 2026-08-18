# Step 16 — Tablet e schermi piccoli

> Stato: **[ ] Da fare** · Taglia: **L** · Dipende da: 14 (base dei componenti)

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
| Utility responsive in tutto `src/` | **32** in totale: 14 `lg:`, 10 `sm:`, 8 `md:` |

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
- **Le due pseudo-tabelle** (`TripsPage` + `TripRow`, `PlacesPage` + `PlaceRow`) hanno le larghezze
  di colonna scritte **due volte**, nell'intestazione e nella riga. Su schermo stretto vanno
  ripensate come schede, e la duplicazione va tolta prima, altrimenti si sbaglia in due punti.
- **`PageContainer.tsx`** ha `px-5` fisso e `max-w-[1400px]`: manca il caso opposto, quello stretto.
- **Il form del mezzo** ha 25 controlli su tre schede, in griglie `grid-cols-2` non condizionate.

## Ordine consigliato

Le pagine più semplici per prime: servono a fissare le convenzioni, così quando si arriva al
pianificatore si sa già come ci si comporta.

1. Navigazione: barra laterale a pannello sotto una certa soglia
2. `PageContainer` e le griglie di schede — cruscotto, flotta, aziende
3. Form e finestre di dialogo: griglie a una colonna, finestre a tutto schermo su telefono
4. Le due pseudo-tabelle, convertite in schede
5. Il pianificatore, che è il caso difficile e va deciso prima di essere scritto

## Task

- [ ] Fissare le soglie e scriverle in `CLAUDE.md`, così ogni schermata nuova nasce già così
- [ ] Barra laterale a pannello su schermo stretto, con chiusura da tastiera e ritorno del focus
- [ ] Nessuno sbordo orizzontale su nessuna pagina, a 375, 768 e 1024 px
- [ ] Ogni bersaglio toccabile ad almeno 44 px per lato: oggi diversi controlli stanno a 20 px e
      compaiono solo al passaggio del mouse, che su un dito non esiste
- [ ] Pianificatore ripensato per schermo stretto
- [ ] Pseudo-tabelle convertite in schede, togliendo la duplicazione delle larghezze
- [ ] Griglie dei form a una colonna sotto la soglia
- [ ] Finestre di dialogo a tutto schermo su telefono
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
