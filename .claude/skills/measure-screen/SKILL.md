---
name: measure-screen
description: Misura una schermata di Truck Track nel browser — sbordo orizzontale secondo D22, sbordo dipinto su ogni elemento, bersagli toccabili sotto misura — alle cinque larghezze del progetto. Da usare dopo ogni modifica che si vede a schermo e prima di chiudere un blocco che ha toccato l'interfaccia.
---

# Misurare una schermata

Il giro che i blocchi 2, 2 bis, 3, 4, 6 e 6 bis hanno rifatto **sei volte a mano**, riscrivendo ogni
volta lo stesso frammento. Il frammento ora è versionato: `scripts/measure-screen.js`.

**Questa skill non sostituisce il giudizio, sostituisce la trascrizione.** Che una misura sia un
difetto lo decide chi legge; che la misura sia presa nel modo giusto lo decide il file.

## Perché non basta guardare

Tutte e tre le misure sono nate da un difetto che il metodo precedente non vedeva:

| Misura                           | Che cosa vede                                              | Quando è nata                                            |
| -------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------- |
| Contenitori che scorrono         | il contenuto è più largo del riquadro **e lo fa scorrere** | D22 — il documento era pulito e `main` sbordava di 71 px |
| Sbordo dipinto                   | il contenuto esce dal bordo **senza far scorrere niente**  | blocco 2 bis — 21 px del pulsante di esportazione        |
| Bersagli, con `elementFromPoint` | quanto risponde davvero al tocco, pseudo-elementi compresi | D19 — un riquadro non vede un'area allargata             |

## Come si fa

1. `preview_start` con `{name: "truck-track"}`.
2. `resize_window` alla larghezza da misurare.
3. `navigate` alla schermata.
4. Leggi `scripts/measure-screen.js` e passane il contenuto a `javascript_tool`. È un'espressione:
   restituisce l'oggetto del risultato.
5. Ripeti per ogni larghezza e ogni schermata.

### Le cinque larghezze, e perché sono cinque

| Misura       | Che cosa mette alla prova                                                                   |
| ------------ | ------------------------------------------------------------------------------------------- |
| **375×812**  | telefono. È il caso di partenza, non l'eccezione                                            |
| **375×667**  | telefono **basso**: è dove si vede quanto spazio verticale si mangia un pannello            |
| **768×1024** | `tablet:`, in verticale                                                                     |
| **1024×768** | `desktop:` appena raggiunto, con lo schermo basso — la colonna doppia incontra poca altezza |
| **1280×900** | scrivania. È l'unica dove vale il minimo del mouse, 24 px, invece dei 44 di `touch:`        |

Sotto i 1024 px `touch:` vale **sempre**, quindi il minimo di 24 px con il mouse è verificabile
**solo** a 1280: due frecce da 20 px hanno attraversato così tutto lo Step 16.

### Le schermate

`/` · `/fleet` · `/fleet/:vehicleId` · `/trips` · `/trips/:tripId` · `/maintenance` · `/drivers` ·
`/drivers/:driverId` · `/places` · `/reports` · `/companies` · `/settings`

Il pianificatore (`/trips/:tripId`) va misurato **su entrambe le linguette**: sotto `desktop` mostra
un pannello per volta, e la mappa nasce dentro un `display: none` — [D35](../../../docs/work-plan/00-decisioni-tecniche.md).

Le finestre di dialogo non compaiono nell'elenco e vanno aperte a mano: sono schermate a tutti gli
effetti, e il blocco 3 ha misurato lo sbordo dentro il dialogo della tappa.

**Con un dialogo aperto il frammento misura solo il dialogo** (`scope` nel risultato dice quale): il
velo di Radix fa risultare `0/4` ogni controllo della pagina sotto, e la misura intera era
inutilizzabile — aggirata a mano da due piste nella seconda ondata del blocco 10. Per misurare la
pagina **chiudi prima il dialogo**; per il dialogo non serve altro. Un dialogo molto alto scorre
dentro di sé: il frammento lo porta come `scroller`, quindi i controlli sotto la piega sono sondati.

## Come si legge il risultato

- **`scrollOverflow`** e **`paintedOverflow`** vuoti, **`smallTargets`** vuoto → `verdict: "pulita"`.
- **`clippedOnPurpose`** è un conteggio, non un elenco di difetti: è `overflow: hidden`, cioè un
  `truncate` che taglia con i puntini. È la risposta giusta, ed è lo sbordo _voluto_ di D22. D35 ha
  perso un giro su «Linea Adriatica» prendendolo per un difetto.
- **`declaredExceptions`** conta i bersagli sotto misura che il progetto ha già dichiarato:
  l'interruttore di `Switch`, i segnaposti a 26 px, la chiusura della notifica di Sonner. Se ne
  aggiungi una quarta, **va registrata in `CLAUDE.md` e nell'ADR**, non solo nel file.
- **`offScreenByDesign`** sono controlli che stanno fuori dallo schermo per costruzione — il
  collegamento «Vai al contenuto». Non è un difetto e non è una svista.
- **`documentHidden: true`** è la normalità nel browser automatico. Le misure di layout valgono
  lo stesso; quello che **non** vale è tutto ciò che dipende da un fotogramma o da una notifica di
  ridimensionamento — [D13](../../../docs/work-plan/00-decisioni-tecniche.md). Se hai appena
  ridimensionato, ricarica invece di aspettare che la pagina se ne accorga.

## Quattro cose che il frammento ha già sbagliato, e le ultime due non le chiude

Stanno scritte in testa a `scripts/measure-screen.js` con il numero, e sono il motivo per cui non si
riscrive a memoria:

- **Sondare gli angoli del quadrato** invece dei punti medi dei lati boccia ogni controllo con i
  bordi arrotondati: cinque pulsanti da 44×44 esatti risultavano `0/4`.
- **`elementFromPoint` restituisce `null` fuori dallo schermo**, quindi ogni controllo sotto la
  piega risultava minuscolo: 17 falsi positivi su una pagina sola.

- **Uno pseudo-elemento che esce apposta conta come sbordo dipinto.** `Switch` allarga l'area
  toccabile con `before:-inset-x-1`, e il frammento vede 4 px di sbordo su ogni schermata che ne
  contenga uno — `/settings` e `/fleet` comprese. È l'eccezione dichiarata di
  [D19](../../../docs/work-plan/00-decisioni-tecniche.md) vista dal lato della misura: se il
  risultato dice «da guardare» e l'unico rilievo è un `button.relative` da 4 px, **è quello**.
  Trovata nel blocco 9, e non chiusa nel frammento: distinguere uno pseudo-elemento voluto da uno
  sbordo vero vorrebbe dire sapere **perché** un elemento sborda.

- **Un controllo disabilitato risulta sempre `0/4`, e non è un bersaglio sotto misura.** `Button`
  porta `disabled:pointer-events-none`, quindi su un pulsante spento `elementFromPoint` restituisce
  il genitore in tutti e quattro i punti — anche con un riquadro da 84×44, il doppio del minimo. **Si
  legge dal `box`:** se le due misure superano già il minimo richiesto, è questa trappola. Trovata
  nel blocco 9 bis sul pulsante «Verifica» della chiave ORS, che nasce spento perché il campo è
  vuoto, e vale identica in `/settings`. Il modo di toglierla dalla misura è compilare il campo che
  accende il pulsante, e rimisurare.

## Pilotare il browser automatico: tre cose che hanno fatto perdere un giro

- **Il clic del mouse non apre un menu Radix** (il menu «Esporta» si apriva da tastiera: focus sul
  pulsante e `Enter` o `Space`). È un limite dello strumento, non del codice: non archiviare un menu
  come rotto senza averlo provato da tastiera.
- **`preview_start` serve il checkout principale, mai un worktree.** Chi lavora in un worktree avvia
  un proprio `vite` su un'altra porta (`--port 5199 --strictPort`) e **lo ferma a fine lavoro**,
  verificando dalla riga di comando del processo che sia il suo: quello lasciato acceso blocca i file
  `.node` e impedisce di cancellare la cartella.
- **Dopo `resize_window` le misure di layout valgono, ma una finestra «reimpostata» va ripetuta**:
  A2 non ha misurato il pianificatore a 1280 px perché la larghezza era tornata quella di prima.
  Rimetti la larghezza prima di ogni misura, non una volta per tutte.

Un cancello che grida al lupo diciassette volte su diciassette smette di essere letto. Se il
risultato ti sembra assurdo, sospetta la misura **prima** del codice — ed è la lezione di D22, dove
però il sospetto sbagliato portò dritto al difetto giusto: vai a guardare, non archiviare.

## Che cosa si scrive dopo

I numeri vanno **in un posto solo**, la tabella «Stato attuale del codice, misurato» di
`docs/work-plan/README.md`. Gli altri documenti rimandano lì: quando la stessa misura viveva in tre
file, quattro numeri su sei erano già divergenti — [D36](../../../docs/work-plan/00-decisioni-tecniche.md).
