# Truck Track — Work Plan

Route planner per flotte aziendali: gestione company e mezzi, pianificazione percorsi su
mappa, ripartizione automatica delle tappe tra i veicoli, calcolo costi carburante e
reportistica storica.

Questo file è **l'indice e lo stato globale** del progetto. Ogni step ha un file dedicato
con task spuntabili e un criterio di completamento (DoD). Man mano che il lavoro avanza si
spuntano le caselle qui sotto e dentro il file dello step.

---

## Legenda stato

| Simbolo | Significato                                                          |
| ------- | -------------------------------------------------------------------- |
| `[ ]`   | Da fare                                                              |
| `[~]`   | A metà: qualcosa esiste, la casella come è scritta non è soddisfatta |
| `[x]`   | Completato (DoD soddisfatto)                                         |
| `[-]`   | Rientrato: non si fa più, con il motivo scritto accanto              |

Taglie: **S** = mezza giornata · **M** = 1-2 giorni · **L** = 3-5 giorni · **XL** = oltre una settimana.

I contatori dicono **quante caselle sono davvero chiuse**, non quante sembrano. Sono stati rifatti
due volte verificando **ogni singola casella contro il codice**, con una controverifica avversariale
su ogni verdetto che ribaltava un segno: il 18 agosto 2026 ([D14](00-decisioni-tecniche.md)) e il
19 agosto con il blocco 6 ter ([D36](00-decisioni-tecniche.md)). La seconda volta sono stati
proposti **nove ribaltamenti e ne sono passati quattro**: la controverifica ne ha respinti cinque.

**L'aritmetica invece la fa uno script**, `npm run checkboxes`: conta le caselle di ogni step in
modo letterale e le confronta con l'intestazione del file e con la riga qui sotto. Non sa se un
`[x]` è meritato — quello resta lavoro di lettura — ma i tre numeri che devono tornare fra loro
non li sbaglia. È la parte che ha sbagliato tre volte quando la faceva una persona.

---

## La sequenza di lavoro

Non è l'ordine di numerazione degli step, ed è questo il punto: **gli step sono unità di
argomento, i blocchi sono unità di lavoro.** Il criterio che li ordina è uno solo — togliere
lavoro doppio. Ogni spostamento ha il suo motivo in [D14](00-decisioni-tecniche.md).

| #         | Blocco                                | Da quali step                                     | Perché qui                                                                                                                                                                                                                                                                                                                                                                       |
| --------- | ------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1**     | **Pulizia e piano** ✅                | 01, 02, 14                                        | Chiuso il 18 agosto 2026. H4, linter, Prettier, campo morto, due difetti residui dello Step 14                                                                                                                                                                                                                                                                                   |
| **2**     | **Guscio responsive** ✅              | 16A                                               | Chiuso il 18 agosto 2026. Prima di ogni schermata nuova, o le schermate nuove si costruiscono due volte                                                                                                                                                                                                                                                                          |
| **2 bis** | **Tenuta dei dati** ✅                | 02, 01                                            | Chiuso il 19 agosto 2026. Conservazione chiesta al browser, primo avvio esplicito, data del backup, spazio, avvio che non resta bianco, chiave ORS fuori dal backup — [D28](00-decisioni-tecniche.md) e [D29](00-decisioni-tecniche.md)                                                                                                                                          |
| **3**     | **Dettaglio tappa** ✅                | 06, 02, 03                                        | Chiuso il 19 agosto 2026. Il primo chiamante di `stopRepo.update`, i bancali di [D24](00-decisioni-tecniche.md), il pulsante che raggiunge `tripRepo.duplicate`, e l'innalzamento del **file** di backup — [D31](00-decisioni-tecniche.md)                                                                                                                                       |
| **4**     | **Manutenzioni e scadenze** ✅        | 17A                                               | Chiuso il 19 agosto 2026. La **prima `version(2)` di Dexie** del progetto, la rubrica degli autisti, l'intestatario di tre specie, l'archiviazione — [D25](00-decisioni-tecniche.md), [D26](00-decisioni-tecniche.md), [D32](00-decisioni-tecniche.md)                                                                                                                           |
| **5**     | **Modello dei costi** ✅              | 08, più la motorizzazione dello 03                | Chiuso il 19 agosto 2026. Il prezzo del carburante ha una data, `Settings` si spezza per azienda, nasce `Powertrain` e il calcolo costi ha finalmente dei test — [D33](00-decisioni-tecniche.md)                                                                                                                                                                                 |
| **6**     | **Ripartizione fra i mezzi** ✅       | 07                                                | Chiuso il 19 agosto 2026. `assignStopsToVehicles` entra in servizio con il terzo canale dei bancali, un obiettivo in **euro interi** e la riverifica al posto di un `isStale` — [D34](00-decisioni-tecniche.md)                                                                                                                                                                  |
| **6 bis** | **Pianificatore responsive** ✅       | 16B                                               | Chiuso il 19 agosto 2026. Sotto `desktop` si vede un pannello per volta, il riepilogo è una riga che si apre, e `touch:min-w-11` si è rivelato la causa unica di tre sbordi — [D35](00-decisioni-tecniche.md)                                                                                                                                                                    |
| **6 ter** | **Riordino del piano e strumenti** ✅ | 01                                                | Chiuso il 19 agosto 2026. Ogni casella riletta contro il codice, la sequenza riordinata con la prova, il doppio tolto dai documenti; e nel repository `npm run verify`, `guardrails`, `checkboxes`, il frammento di misura nel browser e due skill — [D36](00-decisioni-tecniche.md)                                                                                             |
| **7**     | **Anagrafiche e cruscotti**           | 03, 04, 05 residui, più 3 caselle di 06 e 1 di 08 | 48 caselle su cinque step: è il blocco più grande del piano, e **ha un ordine interno dichiarato** — prima le sedi (senza, la «sede base» del mezzo non ha su cosa poggiare), poi l'aggregazione per mezzo unica (oggi ne esistono due che divergono di 413 €), poi l'ambiente di test, poi le schermate. Spezzarlo è stato valutato e scartato: [D36](00-decisioni-tecniche.md) |
| **8**     | **Report**                            | 09, più i report di manutenzione dello 17B        | Su numeri ormai storicizzati dai blocchi 4 e 5                                                                                                                                                                                                                                                                                                                                   |
| **9**     | **Area personale**                    | 15                                                | Il comparatore vive sul modello dei costi del blocco 5; il garage è un titolare come gli altri (D23). **Resta dopo il blocco 8**, e anticiparlo è stato valutato e scartato: la regola «il garage non entra nelle somme aziendali» è una **verifica**, e ha bisogno che le schermate esistano — [D36](00-decisioni-tecniche.md)                                                  |
| **10**    | **Export**                            | 10, più l'esportazione dello 09                   | CSV e PDF scritti una volta sola                                                                                                                                                                                                                                                                                                                                                 |
| **11**    | **Desktop**                           | 11                                                | Il guscio desktop **non** dipende dalla risposta a [D27](00-decisioni-tecniche.md); due delle sue caselle sì, e sono marcate nello step. L'ordine con il 12 resta questo: la risposta arriverà quattro blocchi prima che uno dei due si apra                                                                                                                                     |
| **12**    | **Cloud e account**                   | 12, 13                                            | Per ultimo perché dipende da una decisione del committente e da uno schema locale ormai fermo. Il vincolo della doppia migrazione è caduto con D23. **32 caselle scritte, 27 distinte**: i due step sono strade alternative e cinque caselle sono le stesse — se ne percorre una sola                                                                                            |

```
1 ─> 2 ─> 2bis ─> 3 ─> 4 ─> 5 ─> 6 ─> 6bis ─> 6ter ─> 7 ─> 8 ─> 9 ─> 10 ─> 11 ─> 12
```

Il grafo era a due rami — «7 ─> 8» accanto a «9 ─> 10» — e **non descriveva niente di vero**: non
c'è nessun lavoro che i due rami possano fare in parallelo, perché è sempre la stessa persona a
eseguirli. Il blocco 6 ter l'ha riportato a una riga sola.

**Non si rinumera, ed è deliberato.** «2 bis», «6 bis» e «6 ter» sono la convenzione che il
documento usa da sempre. Rinumerare costerebbe la riscrittura di ogni riferimento «blocco N» sparso
in diciassette step e in trentasei ADR, per guadagnare soltanto numeri consecutivi — e ogni
riferimento non aggiornato diventerebbe un rimando a un blocco diverso da quello inteso, in
silenzio.

**Lo stesso costo vale per spezzare un blocco già citato**, e il blocco 6 ter ci si è imbattuto
valutando se dividere il 7: «blocco 7» compare **45 volte** in otto documenti, e dopo una divisione
ognuna vorrebbe dire uno di due blocchi diversi. È lo stesso guasto silenzioso della rinumerazione,
ed è metà del motivo per cui la divisione è stata scartata — [D36](00-decisioni-tecniche.md).

### Fuori sequenza, con la condizione che le farebbe entrare in un blocco

**Ogni casella aperta o è dentro un blocco, o dichiara la condizione che ce la porterebbe.** Non
esiste un terzo stato, e la regola è nata dal blocco 6 ter contando le orfane: il precedente è
l'esportazione CSV, che stava in due piani, non era di nessuno dei due, e **non fu fatta da nessuno
dei due**.

| Che cosa                                                                                                        | La condizione                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Ricalcolo di massa dei percorsi già stimati ([Step 06](06-pianificazione-percorso.md))                          | quando esiste una chiave in uso e uno storico che valga la pena rivalorizzare. Costa **quota**, l'unica risorsa che non torna |
| Matrice distanze e sua cache ([Step 07](07-ottimizzazione-vrp.md))                                              | se la stima locale si dimostra insufficiente sull'ordine delle tappe                                                          |
| Web Worker e barra di avanzamento ([Step 07](07-ottimizzazione-vrp.md))                                         | quando le tappe arrivano all'ordine per cui gli **8 ms** misurati cambiano: mille, non cento                                  |
| Vincoli morbidi, con i loro parametri ([Step 07](07-ottimizzazione-vrp.md) e [Step 08](08-costi-carburante.md)) | insieme: i parametri esistono solo per il vincolo, e scritti prima sarebbero campi che nessuno legge                          |
| Consuntivo manuale e confronto preventivo/consuntivo ([Step 08](08-costi-carburante.md))                        | una decisione del committente: valgono da soli quanto un blocco, e vogliono un modello del consuntivo                         |
| Valuta e unità configurabili ([Step 08](08-costi-carburante.md))                                                | quando esiste una seconda valuta vera                                                                                         |
| Riordino delle tappe a trascinamento ([Step 06](06-pianificazione-percorso.md))                                 | se il riordino a frecce si dimostra insufficiente all'uso. La domanda è più tiepida di ieri                                   |

---

## Stato globale

### FASE A — Fondamenta

- [x] **Step 00 — [Decisioni tecniche](00-decisioni-tecniche.md)** · S · _Stack, provider, architettura_
- [~] **Step 01 — [Impalcatura progetto](01-fondamenta.md)** · M · _20/26, 4 a metà, 2 rientrate_ · _il cancello `npm run verify` e il perimetro dei test sono del **blocco 6 ter**, fatti; il residuo è del blocco 7_
- [~] **Step 02 — [Modello dati e persistenza](02-modello-dati.md)** · M · _18/26, 6 a metà_ · _la separazione di `Settings` è arrivata col blocco 5; il residuo è nel blocco 7. Il versioning risulta **chiuso** dalla rilettura del 6 ter: era un residuo mai riletto_

### FASE B — Anagrafiche

- [~] **Step 03 — [Company e flotta](03-company-flotta.md)** · L · _16/26, 6 a metà, 1 rientrata_ · _blocco 7. La gestione delle sedi è rientrata: viveva anche nello Step 05, ed era un conteggio doppio_
- [~] **Step 04 — [Cruscotto del mezzo](04-cruscotto-mezzo.md)** · M · _2/14, 6 a metà_ · _blocco 7. Le caselle sono 14 e non 13: il 6 ter ha aggiunto **l'aggregazione per mezzo unica**, che è la premessa delle tre dei Costi_

### FASE C — Mappe e percorsi

- [~] **Step 05 — [Mappa, ricerca luoghi, rubrica](05-mappa-geocoding.md)** · L · _9/20, 6 a metà_ · _blocco 7_
- [~] **Step 06 — [Pianificazione percorso singolo mezzo](06-pianificazione-percorso.md)** · L · _14/25, 7 a metà_ · _editor delle tappe **chiuso**; il residuo è il calcolo dell'itinerario. Il riepilogo per tratta ora ha il **dato** — `legs` è entrato con il blocco 4 — e gli manca solo il componente_

### FASE D — Intelligenza

- [~] **Step 07 — [Ottimizzazione multi-mezzo (VRP)](07-ottimizzazione-vrp.md)** · L · _14/25, 4 a metà_ · _**blocco 6 chiuso**. Il pannello è tornato a metà: dichiara i vincoli ma non l'obiettivo. Il resto è **fuori sequenza**, con la condizione scritta_
- [~] **Step 08 — [Costi, carburante e settings](08-costi-carburante.md)** · L · _22/28, 2 a metà_ · _il dettaglio per singolo mezzo l'ha chiuso il **blocco 6**; delle quattro aperte, due appartengono ad altri blocchi_

### FASE E — Analisi e output

- [~] **Step 09 — [Report e grafici](09-report-grafici.md)** · L · _7/18, 3 a metà, 2 rientrate_ · _blocco 8_
- [ ] **Step 10 — [Export e condivisione](10-export.md)** · M · _0/15_ · _blocco 10_

### FASE F — Distribuzione

- [ ] **Step 11 — [Packaging Electron](11-electron.md)** · L · _0/17_ · _blocco 11_
- [ ] **Step 12 — [Cloud, multiutente e login](12-cloud-login.md)** · XL · _0/20_ · _blocco 12_

### Trasversali

- [ ] **Step 13 — [Account, inviti e condivisione](13-account-e-condivisione.md)** · L · _0/12_ · _blocco 12, insieme allo Step 12: sono **strade alternative**, e cinque caselle sono le stesse_
- [x] **Step 14 — [Libreria di componenti e identità visiva](14-libreria-componenti.md)** · L · _34/34_ · **chiuso**
- [ ] **Step 15 — [Area personale e comparatore](15-area-personale.md)** · L · _0/17, 1 a metà_ · _blocco 9, **dopo** il blocco 8: la verifica «il garage non entra nelle somme aziendali» ha bisogno che le schermate esistano_
- [x] **Step 16 — [Tablet e schermi piccoli](16-tablet-e-mobile.md)** · L · _23/24, 1 rientrata_ · **chiuso il 19 agosto 2026** · _le caselle erano 14; il giro su tutte le schermate chiesto a lavoro finito ne ha aggiunte dieci. La rientrata è la notifica, che non taglia niente_
- [~] **Step 17 — [Manutenzioni, scadenze e incombenze](17-manutenzioni-scadenze.md)** · L · _25/30_ · _**17A chiuso** · 17B → blocco 8_

---

## Prossima cosa da fare

**Blocco 7 — anagrafiche e cruscotti.** Il prompt pronto da incollare è in fondo a
[RIPRENDI-QUI.md](RIPRENDI-QUI.md).

È il blocco più grande del piano — 48 caselle su cinque step — e **ha un ordine interno**, perché
tre delle sue caselle sono la premessa delle altre:

1. **Le sedi**, [Step 05](05-mappa-geocoding.md). `depotRepo` esiste completo e ha **zero chiamanti
   in scrittura**: le sedi nascono solo dal seme. Senza, la «sede base» del mezzo dello
   [Step 03](03-company-flotta.md) non ha su cosa poggiare, e il viaggio non ha un punto di partenza
   modificabile.
2. **Un'aggregazione per mezzo sola**, [Step 04](04-cruscotto-mezzo.md). Oggi `useVehicleStats` e
   `vehicleUsage` sommano la stessa cosa con due formule e danno **15.618 € contro 16.031 €** per lo
   stesso mezzo — la causa è una sola, i tempi di sosta che una passa a `computeCost` e l'altra no.
   Cinque caselle nuove si appoggiano a una delle due.
3. **L'ambiente di test**: `fake-indexeddb` e Testing Library, [Step 01](01-fondamenta.md) e
   [Step 02](02-modello-dati.md). Sblocca i test dei repository, il ciclo export → import e il test
   dell'`upgrade()` di Dexie. Ogni test scritto prima di lui si riscrive dopo.

Poi le schermate: la scheda del mezzo, l'anagrafica azienda, la rubrica dei luoghi, i filtri, il
contrassegno di motorizzazione. E quattro caselle che arrivano da altri step: le due dell'itinerario
reale dello [Step 06](06-pianificazione-percorso.md) — prima il motivo del ripiego, che lo produce,
poi la pastiglia che porta alla chiave, che lo mostra —, il **riepilogo per tratta** dello stesso
step, che è l'unico consumatore di un campo scritto e mai letto da due blocchi, e la verifica vera
della chiave API dello [Step 08](08-costi-carburante.md).

**Il costo reale al chilometro ricavato dal registro esiste già** da
[D33](00-decisioni-tecniche.md) e va **affiancato** a `costPerKmExtra`, non sostituito.

---

## Stato attuale del codice, misurato

Esiste una demo funzionante e collaudata: aziende, flotta con icone per tipologia, cruscotto del
mezzo, pianificazione percorsi su mappa con ricerca indirizzi, ripartizione automatica fra i mezzi,
calcolo costi e sezione report, su otto mesi di dati dimostrativi.

**Questa tabella è l'unico posto in cui le misure di stato si scrivono.** Ogni altro documento
rimanda qui: quando la stessa misura viveva in tre file, quattro numeri su sei erano già divergenti
— [D36](00-decisioni-tecniche.md). I numeri con un comando accanto si rifanno lanciando quello.

| Misura                                     | Valore, il 19 agosto 2026, a fine blocco 6 ter                                                                                                                                              | Comando                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Il cancello unico                          | **verde**                                                                                                                                                                                   | `npm run verify`       |
| TypeScript in `src/`                       | **24.209 righe su 245 file**                                                                                                                                                                | `npm run guardrails`   |
| Test                                       | **268 verdi su 17 file**, e il perimetro è `src/`: un worktree non li conta più due volte                                                                                                   | `npm run test`         |
| Lint                                       | esce con 0: **16 avvisi, nessun errore**                                                                                                                                                    | `npm run lint`         |
| Formattazione                              | pulita                                                                                                                                                                                      | `npm run format:check` |
| Violazioni H1 (`any`, `@ts-ignore`)        | **0**                                                                                                                                                                                       | `npm run guardrails`   |
| Violazioni H2 (un componente per file)     | **0** — la misura resta al `critic`: una regex ingenua dà **12 falsi positivi su 140 file**                                                                                                 | il `critic`            |
| Violazioni H3 (350 righe)                  | **0**; il file più lungo ne ha **349**. Da oggi lo sorveglia l'hook, contando le righe del file a disco                                                                                     | `npm run guardrails`   |
| Violazioni H4 (Dexie fuori da `src/db/`)   | **1**, dichiarata: `src/app/data.ts`, 13 punti — [D15](00-decisioni-tecniche.md), è del blocco 7                                                                                            | `npm run guardrails`   |
| Violazioni H6 (soglie vecchie di Tailwind) | **0**                                                                                                                                                                                       | `npm run guardrails`   |
| Utility responsive                         | **166 su 59 file dei 245**. `src/index.css` non è contato: è dove le soglie si **definiscono**, non dove si usano                                                                           | `npm run guardrails`   |
| Caselle del piano                          | **377**: 204 fatte, 45 a metà, 122 aperte, 6 rientrate                                                                                                                                      | `npm run checkboxes`   |
| Versione di Dexie / del **file** di backup | **3 / 4**, e continuano a divergere di uno — [D31](00-decisioni-tecniche.md). Riallinearli sembra una correzione e non lo è                                                                 |                        |
| Sbordo orizzontale a 375, 768 e 1024 px    | **0 su tutte le undici schermate**, pianificatore compreso — misurato su ogni contenitore che scorre e **su ogni elemento** ([D22](00-decisioni-tecniche.md))                               | skill `measure-screen` |
| Bersagli toccabili sotto i 44 px           | **0** a 375 e a 768 px; a 1024 **0** sotto i 24 del mouse. Le eccezioni dichiarate restano tre: l'interruttore di `Switch`, il segnaposto sulla mappa, la chiusura della notifica di Sonner | skill `measure-screen` |
| Contrasto dei token di stato               | **0 misure sotto il 4,5:1** su 56, in entrambi i temi — [D29](00-decisioni-tecniche.md)                                                                                                     |                        |
| `navigator.storage.persist()`              | chiesta dentro un gesto dell'utente. **Chromium risponde no**, in silenzio: `false` è il caso normale, non un guasto                                                                        |                        |

I numeri di ciascun blocco — quanto costava una ripartizione prima e dopo, quanti pixel sbordava il
pianificatore, quanto valeva la passata di miglioramento — stanno in [storia.md](storia.md), dove
restano com'erano il giorno in cui furono presi.

### Cosa manca, in sintesi

| Ambito              | Non ancora fatto                                                                                                                                                                                                                                                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Copia dei dati**  | **Nessuna copia fuori da questo browser.** `navigator.storage.persist()` è una richiesta e Chromium l'ha rifiutata; il backup esplicito è la difesa che funziona ovunque, e la sua data si vede invecchiare. La domanda che sblocca il resto è quella di [D27](00-decisioni-tecniche.md) — [R03](rischi-e-note.md) resta alta |
| **Sedi**            | `depotRepo` ha zero chiamanti in scrittura: le sedi nascono solo dal seme, e la «sede base» del mezzo non esiste come campo. È la prima cosa del blocco 7                                                                                                                                                                     |
| **Cruscotto mezzo** | KPI incompleti, niente andamento dei costi per mezzo, e **due aggregazioni divergenti** da unificare. Blocco 7                                                                                                                                                                                                                |
| **Itinerari reali** | Il calcolo su strada esiste e passa i vincoli veri del mezzo; senza la chiave gratuita ripiega su una linea d'aria per 1,32. Restano: il ripiego che non distingue le proprie cause, la pastiglia che non porta alla chiave (blocco 7), e il ricalcolo dello storico, che costa quota ed è fuori sequenza                     |
| **Report**          | Nessun filtro globale, niente mappa di calore, e quattro suggerimenti su cinque non sono implementabili finché mancano i dati a monte. Blocco 8, con 17B                                                                                                                                                                      |
| **Consuntivo**      | Nessun modo di sovrascrivere una voce di costo con il valore reale, e nessun confronto preventivo/consuntivo. Fuori sequenza: aspetta una decisione del committente                                                                                                                                                           |
| **Uso personale**   | Nessuna area separata, nessun comparatore fra mezzi su uno stesso itinerario. Blocco 9                                                                                                                                                                                                                                        |
| **Export**          | Step 10 non iniziato: niente GPX, KML, CSV o PDF                                                                                                                                                                                                                                                                              |
| **Motorizzazioni**  | Manca il **contrassegno visivo** sul mezzo, che non dipende dal modello dei costi ed è del blocco 7. Il modello a due fonti di energia c'è dal blocco 5                                                                                                                                                                       |
| **Ottimizzazione**  | Matrice distanze, Web Worker e vincoli morbidi restano fuori, ciascuno con il numero che lo giustifica — [D34](00-decisioni-tecniche.md). Il pannello non dichiara ancora l'obiettivo che sta minimizzando                                                                                                                    |
| **Schermi piccoli** | Chiusa, con un limite: la mappa nasce dentro un `display: none` e su **WebKit non è verificato**. Va provato su un iPhone vero — [D35](00-decisioni-tecniche.md)                                                                                                                                                              |

## Documenti di supporto

- [00-decisioni-tecniche.md](00-decisioni-tecniche.md) — scelte architetturali e perché
- [RIPRENDI-QUI.md](RIPRENDI-QUI.md) — punto di ripartenza per la sessione successiva
- [storia.md](storia.md) — che cosa ha chiuso ogni blocco, e i difetti che ha trovato
- [glossario.md](glossario.md) — terminologia di dominio usata nel codice
- [rischi-e-note.md](rischi-e-note.md) — rischi aperti, limiti API, domande da chiarire
- [../regole-codice.md](../regole-codice.md) — regole operative di codice
- [../../CLAUDE.md](../../CLAUDE.md) — convenzioni vincolanti e guardrail
