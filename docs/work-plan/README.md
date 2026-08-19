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

| #         | Blocco                                | Da quali step                                     | Perché qui                                                                                                                                                                                                                                                                                                                                     |
| --------- | ------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1**     | **Pulizia e piano** ✅                | 01, 02, 14                                        | Chiuso il 18 agosto 2026. H4, linter, Prettier, campo morto, due difetti residui dello Step 14                                                                                                                                                                                                                                                 |
| **2**     | **Guscio responsive** ✅              | 16A                                               | Chiuso il 18 agosto 2026. Prima di ogni schermata nuova, o le schermate nuove si costruiscono due volte                                                                                                                                                                                                                                        |
| **2 bis** | **Tenuta dei dati** ✅                | 02, 01                                            | Chiuso il 19 agosto 2026. Conservazione chiesta al browser, primo avvio esplicito, data del backup, spazio, avvio che non resta bianco, chiave ORS fuori dal backup — [D28](00-decisioni-tecniche.md) e [D29](00-decisioni-tecniche.md)                                                                                                        |
| **3**     | **Dettaglio tappa** ✅                | 06, 02, 03                                        | Chiuso il 19 agosto 2026. Il primo chiamante di `stopRepo.update`, i bancali di [D24](00-decisioni-tecniche.md), il pulsante che raggiunge `tripRepo.duplicate`, e l'innalzamento del **file** di backup — [D31](00-decisioni-tecniche.md)                                                                                                     |
| **4**     | **Manutenzioni e scadenze** ✅        | 17A                                               | Chiuso il 19 agosto 2026. La **prima `version(2)` di Dexie** del progetto, la rubrica degli autisti, l'intestatario di tre specie, l'archiviazione — [D25](00-decisioni-tecniche.md), [D26](00-decisioni-tecniche.md), [D32](00-decisioni-tecniche.md)                                                                                         |
| **5**     | **Modello dei costi** ✅              | 08, più la motorizzazione dello 03                | Chiuso il 19 agosto 2026. Il prezzo del carburante ha una data, `Settings` si spezza per azienda, nasce `Powertrain` e il calcolo costi ha finalmente dei test — [D33](00-decisioni-tecniche.md)                                                                                                                                               |
| **6**     | **Ripartizione fra i mezzi** ✅       | 07                                                | Chiuso il 19 agosto 2026. `assignStopsToVehicles` entra in servizio con il terzo canale dei bancali, un obiettivo in **euro interi** e la riverifica al posto di un `isStale` — [D34](00-decisioni-tecniche.md)                                                                                                                                |
| **6 bis** | **Pianificatore responsive** ✅       | 16B                                               | Chiuso il 19 agosto 2026. Sotto `desktop` si vede un pannello per volta, il riepilogo è una riga che si apre, e `touch:min-w-11` si è rivelato la causa unica di tre sbordi — [D35](00-decisioni-tecniche.md)                                                                                                                                  |
| **6 ter** | **Riordino del piano e strumenti** ✅ | 01                                                | Chiuso il 19 agosto 2026. Ogni casella riletta contro il codice, la sequenza riordinata con la prova, il doppio tolto dai documenti; e nel repository `npm run verify`, `guardrails`, `checkboxes`, il frammento di misura nel browser e due skill — [D36](00-decisioni-tecniche.md)                                                           |
| **7**     | **Anagrafiche e cruscotti** ✅        | 03, 04, 05 residui, più 3 caselle di 06 e 1 di 08 | Chiuso il 19 agosto 2026. 48 caselle su cinque step, eseguite nell'ordine dichiarato — sedi, aggregazione per mezzo unica (chiusa la divergenza di 413 €), ambiente di test, schermate — più la chiusura dell'ultima eccezione H4 di [D15](00-decisioni-tecniche.md). Spezzarlo era stato valutato e scartato: [D36](00-decisioni-tecniche.md) |
| **8**     | **Report** ✅                         | 09, più i report di manutenzione dello 17B        | Chiuso il 19 agosto 2026. Filtri globali su URL, cache per identità di riferimento, mappa di calore monocromatica, quattro suggerimenti di ottimizzazione riusando le funzioni del blocco 7, report di manutenzione con la spesa senza mezzo tenuta separata — [D38](00-decisioni-tecniche.md)                                                 |
| **9**     | **Area personale**                    | 15                                                | Il comparatore vive sul modello dei costi del blocco 5; il garage è un titolare come gli altri (D23). **Resta dopo il blocco 8**, e anticiparlo è stato valutato e scartato: la regola «il garage non entra nelle somme aziendali» è una **verifica**, e ha bisogno che le schermate esistano — [D36](00-decisioni-tecniche.md)                |
| **10**    | **Export**                            | 10, più l'esportazione dello 09                   | CSV e PDF scritti una volta sola                                                                                                                                                                                                                                                                                                               |
| **11**    | **Desktop**                           | 11                                                | Il guscio desktop **non** dipende dalla risposta a [D27](00-decisioni-tecniche.md); due delle sue caselle sì, e sono marcate nello step. L'ordine con il 12 resta questo: la risposta arriverà quattro blocchi prima che uno dei due si apra                                                                                                   |
| **12**    | **Cloud e account**                   | 12, 13                                            | Per ultimo perché dipende da una decisione del committente e da uno schema locale ormai fermo. Il vincolo della doppia migrazione è caduto con D23. **32 caselle scritte, 27 distinte**: i due step sono strade alternative e cinque caselle sono le stesse — se ne percorre una sola                                                          |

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
- [~] **Step 01 — [Impalcatura progetto](01-fondamenta.md)** · M · _21/26, 3 a metà, 2 rientrate_ · _il cancello `npm run verify`, il perimetro dei test e Testing Library sono **fatti**; resta `errorElement`, l'icona applicazione, Tooltip e Table — nessuno ha ancora un blocco_
- [~] **Step 02 — [Modello dati e persistenza](02-modello-dati.md)** · M · _21/26, 5 a metà_ · _la separazione di `Settings` è del blocco 5; l'H4 di `data.ts` e i tre test dei repository/migrazioni/export-import sono del **blocco 7**, fatti. Il residuo — tipi/schema Zod a metà, interfaccia astratta dei repository, import con anteprima — non ha ancora un blocco_

### FASE B — Anagrafiche

- [x] **Step 03 — [Company e flotta](03-company-flotta.md)** · L · _25/26, 1 rientrata_ · **chiuso il 19 agosto 2026** · _blocco 7. La gestione delle sedi è rientrata: viveva anche nello Step 05, ed era un conteggio doppio_
- [x] **Step 04 — [Cruscotto del mezzo](04-cruscotto-mezzo.md)** · M · _14/14_ · **chiuso il 19 agosto 2026** · _blocco 7. L'aggregazione per mezzo unica, aggiunta dal 6 ter come premessa, ha chiuso anche le tre caselle Costi che vi si appoggiavano_

### FASE C — Mappe e percorsi

- [~] **Step 05 — [Mappa, ricerca luoghi, rubrica](05-mappa-geocoding.md)** · L · _14/20, 4 a metà_ · _blocco 7: sedi e magazzini, campi e categorie della rubrica, correzione posizione a trascinamento. Il residuo — controlli mappa, marcatori, popup, raggruppamento, errori di geocoding — non ha ancora un blocco_
- [~] **Step 06 — [Pianificazione percorso singolo mezzo](06-pianificazione-percorso.md)** · L · _17/25, 6 a metà_ · _editor delle tappe **chiuso**; il **blocco 7** ha chiuso il riepilogo per tratta e le due caselle dell'itinerario reale (ripiego che distingue le cause, pastiglia che porta alla chiave). Il residuo — ricalcolo/opzioni a metà, indicazioni passo-passo, ricalcolo di massa — non ha ancora un blocco, salvo l'ultimo che è fuori sequenza per quota_

### FASE D — Intelligenza

- [~] **Step 07 — [Ottimizzazione multi-mezzo (VRP)](07-ottimizzazione-vrp.md)** · L · _14/25, 4 a metà_ · _**blocco 6 chiuso**. Il pannello è tornato a metà: dichiara i vincoli ma non l'obiettivo. Il resto è **fuori sequenza**, con la condizione scritta_
- [~] **Step 08 — [Costi, carburante e settings](08-costi-carburante.md)** · L · _23/28, 1 a metà_ · _il dettaglio per singolo mezzo l'ha chiuso il **blocco 6**, la verifica vera della chiave API il **blocco 7**; delle tre aperte, due appartengono ad altri blocchi_

### FASE E — Analisi e output

- [x] **Step 09 — [Report e grafici](09-report-grafici.md)** · L · _16/18, 2 rientrate_ · **chiuso il 19 agosto 2026** · _blocco 8_
- [ ] **Step 10 — [Export e condivisione](10-export.md)** · M · _0/15_ · _blocco 10_

### FASE F — Distribuzione

- [ ] **Step 11 — [Packaging Electron](11-electron.md)** · L · _0/17_ · _blocco 11_
- [ ] **Step 12 — [Cloud, multiutente e login](12-cloud-login.md)** · XL · _0/20_ · _blocco 12_

### Trasversali

- [ ] **Step 13 — [Account, inviti e condivisione](13-account-e-condivisione.md)** · L · _0/12_ · _blocco 12, insieme allo Step 12: sono **strade alternative**, e cinque caselle sono le stesse_
- [x] **Step 14 — [Libreria di componenti e identità visiva](14-libreria-componenti.md)** · L · _34/34_ · **chiuso**
- [ ] **Step 15 — [Area personale e comparatore](15-area-personale.md)** · L · _0/17, 1 a metà_ · _blocco 9, **dopo** il blocco 8: la verifica «il garage non entra nelle somme aziendali» ha bisogno che le schermate esistano_
- [x] **Step 16 — [Tablet e schermi piccoli](16-tablet-e-mobile.md)** · L · _23/24, 1 rientrata_ · **chiuso il 19 agosto 2026** · _le caselle erano 14; il giro su tutte le schermate chiesto a lavoro finito ne ha aggiunte dieci. La rientrata è la notifica, che non taglia niente_
- [x] **Step 17 — [Manutenzioni, scadenze e incombenze](17-manutenzioni-scadenze.md)** · L · _30/30_ · **chiuso il 19 agosto 2026** · _17A dal blocco 4, 17B dal blocco 8_

---

## Prossima cosa da fare

**Blocco 9 — area personale.** Il prompt pronto da incollare è in fondo a
[RIPRENDI-QUI.md](RIPRENDI-QUI.md).

[Step 15](15-area-personale.md) (17 caselle, 1 a metà): il comparatore vive sul modello dei costi
del blocco 5, e il garage personale è un titolare come un'azienda (D23) — nasce qui il contrassegno
di specie che distingue i due, e con lui la verifica «il garage non entra nelle somme aziendali» sui
report e i cruscotti già scritti.

**Blocco 8 — report — è chiuso il 19 agosto 2026.** Filtri globali su URL (intervallo di date, mezzi
selezionati), cache dei risultati aggregati per identità di riferimento, andamento mensile dei km per
mezzo, confronto tra mezzi con il consumo reale, mappa di calore geografica monocromatica, quattro
suggerimenti di ottimizzazione, e la sezione manutenzione dei report con la spesa senza mezzo tenuta
separata (D38): tutto fatto, i numeri sono nella tabella sopra. Il racconto sta in
[storia.md](storia.md).

---

## Stato attuale del codice, misurato

Esiste una demo funzionante e collaudata: aziende, flotta con icone per tipologia, cruscotto del
mezzo, pianificazione percorsi su mappa con ricerca indirizzi, ripartizione automatica fra i mezzi,
calcolo costi e sezione report con filtri, mappa di calore e suggerimenti di ottimizzazione, su
otto mesi di dati dimostrativi.

**Questa tabella è l'unico posto in cui le misure di stato si scrivono.** Ogni altro documento
rimanda qui: quando la stessa misura viveva in tre file, quattro numeri su sei erano già divergenti
— [D36](00-decisioni-tecniche.md). I numeri con un comando accanto si rifanno lanciando quello.

| Misura                                            | Valore, il 19 agosto 2026, a fine blocco 8                                                                                                                                                                                                                                                                                                                                                                  | Comando                         |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Il cancello unico                                 | **verde**                                                                                                                                                                                                                                                                                                                                                                                                   | `npm run verify`                |
| TypeScript in `src/`                              | **30.158 righe su 294 file**                                                                                                                                                                                                                                                                                                                                                                                | `npm run guardrails`            |
| Test                                              | **371 verdi su 27 file**, perimetro `src/`                                                                                                                                                                                                                                                                                                                                                                  | `npm run test`                  |
| Lint                                              | esce con 0 errori: **18 avvisi** (17 `set-state-in-effect` sui dialoghi che si riempiono all'apertura, 1 `no-console` in due punti — `MapView.tsx` e `routing.ts`, entrambi voluti: un errore della mappa o del routing va in console per diagnosi), tutto debito noto, non nuovo di questo blocco                                                                                                          | `npm run lint`                  |
| Formattazione                                     | pulita                                                                                                                                                                                                                                                                                                                                                                                                      | `npm run format:check`          |
| Violazioni H1 (`any`, `@ts-ignore`)               | **0**                                                                                                                                                                                                                                                                                                                                                                                                       | `npm run guardrails`            |
| Violazioni H2 (un componente per file)            | **0** — la misura resta al `critic`: una regex ingenua dà **12 falsi positivi su 140 file**                                                                                                                                                                                                                                                                                                                 | il `critic`                     |
| Violazioni H3 (350 righe)                         | **0**; il file più lungo, `src/db/repositories.ts`, è esattamente al limite — la prossima aggiunta lì vuole un sottomodulo                                                                                                                                                                                                                                                                                  | `npm run guardrails`            |
| Violazioni H4 (Dexie fuori da `src/db/`)          | **0**, nessuna eccezione dichiarata                                                                                                                                                                                                                                                                                                                                                                         | `npm run guardrails`            |
| Violazioni H6 (soglie vecchie di Tailwind)        | **0**                                                                                                                                                                                                                                                                                                                                                                                                       | `npm run guardrails`            |
| Utility responsive                                | **192 su 70 file dei 294**. `src/index.css` non è contato: è dove le soglie si **definiscono**, non dove si usano                                                                                                                                                                                                                                                                                           | `npm run guardrails`            |
| Caselle del piano                                 | **377**: 252 fatte, 24 a metà, 95 aperte, 6 rientrate                                                                                                                                                                                                                                                                                                                                                       | `npm run checkboxes`            |
| Versione di Dexie / del **file** di backup        | **3 / 4**, invariate: il blocco 8 non tocca lo schema Dexie — `reportCache.ts` è in memoria, non persistito                                                                                                                                                                                                                                                                                                 | [D31](00-decisioni-tecniche.md) |
| Sbordo orizzontale a 375, 667, 768, 1024, 1280 px | **0 sulla schermata toccata dal blocco 8** — `/reports`, filtri compresi — misurato su ogni contenitore che scorre e **su ogni elemento** ([D22](00-decisioni-tecniche.md)). Lo scorrimento orizzontale delle tre tabelle strette (confronto mezzi, spesa per mezzo, €/km) è quello voluto, dentro il proprio `overflow-x-auto`. Le altre schermate restano ferme alla loro ultima misura, non riverificate | skill `measure-screen`          |
| Bersagli toccabili sotto i 44/24 px               | **0** su `/reports`, pastiglie del filtro mezzi comprese. Le tre eccezioni restano quelle di sempre: `Switch`, il segnaposto, la notifica di Sonner                                                                                                                                                                                                                                                         | skill `measure-screen`          |
| Contrasto dei token di stato                      | **0 misure sotto il 4,5:1** su 56, in entrambi i temi — [D29](00-decisioni-tecniche.md)                                                                                                                                                                                                                                                                                                                     |                                 |
| `navigator.storage.persist()`                     | chiesta dentro un gesto dell'utente. **Chromium risponde no**, in silenzio: `false` è il caso normale, non un guasto                                                                                                                                                                                                                                                                                        |                                 |

I numeri di ciascun blocco — quanto costava una ripartizione prima e dopo, quanti pixel sbordava il
pianificatore, quanto valeva la passata di miglioramento — stanno in [storia.md](storia.md), dove
restano com'erano il giorno in cui furono presi.

### Cosa manca, in sintesi

| Ambito              | Non ancora fatto                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Copia dei dati**  | **Nessuna copia fuori da questo browser.** `navigator.storage.persist()` è una richiesta e Chromium l'ha rifiutata; il backup esplicito è la difesa che funziona ovunque, e la sua data si vede invecchiare. La domanda che sblocca il resto è quella di [D27](00-decisioni-tecniche.md) — [R03](rischi-e-note.md) resta alta                                                                                                     |
| **Sedi**            | **Chiuso dal blocco 7.** `/depots` gestisce le sedi in scrittura, e `Vehicle.depotId` porta la «sede base» del mezzo                                                                                                                                                                                                                                                                                                              |
| **Cruscotto mezzo** | **Chiuso dal blocco 7.** KPI completi (carburante del mese, viaggi completati), andamento mensile del carburante, ripartizione dei costi, confronto consumo dichiarato/effettivo, prossimo viaggio pianificato, avviso di consumo anomalo — e l'aggregazione per mezzo torna a essere una sola                                                                                                                                    |
| **Itinerari reali** | Il calcolo su strada esiste e passa i vincoli veri del mezzo; senza la chiave gratuita ripiega su una linea d'aria per 1,32. **Chiuso dal blocco 7**: il ripiego distingue nessuna-chiave/servizio-irraggiungibile/quota-superata/nessun-itinerario-per-il-mezzo, e la pastiglia porta alla chiave quando serve davvero. Resta fuori sequenza il solo ricalcolo dello storico, che costa quota                                    |
| **Report**          | **Chiuso dal blocco 8.** Filtri globali su URL, cache dei risultati aggregati, andamento mensile dei km per mezzo, confronto tra mezzi con consumo reale, mappa di calore geografica, quattro suggerimenti di ottimizzazione, e i report di manutenzione (17B) con la spesa senza mezzo tenuta separata — [D38](00-decisioni-tecniche.md). Il contrassegno di motorizzazione resta fuori dai report, come dichiarato dal blocco 7 |
| **Consuntivo**      | Nessun modo di sovrascrivere una voce di costo con il valore reale, e nessun confronto preventivo/consuntivo. Fuori sequenza: aspetta una decisione del committente                                                                                                                                                                                                                                                               |
| **Uso personale**   | Nessuna area separata, nessun comparatore fra mezzi su uno stesso itinerario. Blocco 9                                                                                                                                                                                                                                                                                                                                            |
| **Export**          | Step 10 non iniziato: niente GPX, KML, CSV o PDF                                                                                                                                                                                                                                                                                                                                                                                  |
| **Motorizzazioni**  | **Chiuso dal blocco 7.** Contrassegno per forma (non colore) su griglia flotta e scheda mezzo, e filtro flotta per motorizzazione. Il modello a due fonti di energia c'è dal blocco 5; pianificatore e report restano senza contrassegno, fuori dal perimetro del blocco                                                                                                                                                          |
| **Ottimizzazione**  | Matrice distanze, Web Worker e vincoli morbidi restano fuori, ciascuno con il numero che lo giustifica — [D34](00-decisioni-tecniche.md). Il pannello non dichiara ancora l'obiettivo che sta minimizzando                                                                                                                                                                                                                        |
| **Schermi piccoli** | Chiusa, con un limite: la mappa nasce dentro un `display: none` e su **WebKit non è verificato**. Va provato su un iPhone vero — [D35](00-decisioni-tecniche.md)                                                                                                                                                                                                                                                                  |

## Documenti di supporto

- [00-decisioni-tecniche.md](00-decisioni-tecniche.md) — scelte architetturali e perché
- [RIPRENDI-QUI.md](RIPRENDI-QUI.md) — punto di ripartenza per la sessione successiva
- [storia.md](storia.md) — che cosa ha chiuso ogni blocco, e i difetti che ha trovato
- [glossario.md](glossario.md) — terminologia di dominio usata nel codice
- [rischi-e-note.md](rischi-e-note.md) — rischi aperti, limiti API, domande da chiarire
- [../regole-codice.md](../regole-codice.md) — regole operative di codice
- [../../CLAUDE.md](../../CLAUDE.md) — convenzioni vincolanti e guardrail
