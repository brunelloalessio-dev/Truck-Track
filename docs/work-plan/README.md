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

| #          | Blocco                                | Da quali step                                     | Perché qui                                                                                                                                                                                                                                                                                                                                                            |
| ---------- | ------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1**      | **Pulizia e piano** ✅                | 01, 02, 14                                        | Chiuso il 18 agosto 2026. H4, linter, Prettier, campo morto, due difetti residui dello Step 14                                                                                                                                                                                                                                                                        |
| **2**      | **Guscio responsive** ✅              | 16A                                               | Chiuso il 18 agosto 2026. Prima di ogni schermata nuova, o le schermate nuove si costruiscono due volte                                                                                                                                                                                                                                                               |
| **2 bis**  | **Tenuta dei dati** ✅                | 02, 01                                            | Chiuso il 19 agosto 2026. Conservazione chiesta al browser, primo avvio esplicito, data del backup, spazio, avvio che non resta bianco, chiave ORS fuori dal backup — [D28](00-decisioni-tecniche.md) e [D29](00-decisioni-tecniche.md)                                                                                                                               |
| **3**      | **Dettaglio tappa** ✅                | 06, 02, 03                                        | Chiuso il 19 agosto 2026. Il primo chiamante di `stopRepo.update`, i bancali di [D24](00-decisioni-tecniche.md), il pulsante che raggiunge `tripRepo.duplicate`, e l'innalzamento del **file** di backup — [D31](00-decisioni-tecniche.md)                                                                                                                            |
| **4**      | **Manutenzioni e scadenze** ✅        | 17A                                               | Chiuso il 19 agosto 2026. La **prima `version(2)` di Dexie** del progetto, la rubrica degli autisti, l'intestatario di tre specie, l'archiviazione — [D25](00-decisioni-tecniche.md), [D26](00-decisioni-tecniche.md), [D32](00-decisioni-tecniche.md)                                                                                                                |
| **5**      | **Modello dei costi** ✅              | 08, più la motorizzazione dello 03                | Chiuso il 19 agosto 2026. Il prezzo del carburante ha una data, `Settings` si spezza per azienda, nasce `Powertrain` e il calcolo costi ha finalmente dei test — [D33](00-decisioni-tecniche.md)                                                                                                                                                                      |
| **6**      | **Ripartizione fra i mezzi** ✅       | 07                                                | Chiuso il 19 agosto 2026. `assignStopsToVehicles` entra in servizio con il terzo canale dei bancali, un obiettivo in **euro interi** e la riverifica al posto di un `isStale` — [D34](00-decisioni-tecniche.md)                                                                                                                                                       |
| **6 bis**  | **Pianificatore responsive** ✅       | 16B                                               | Chiuso il 19 agosto 2026. Sotto `desktop` si vede un pannello per volta, il riepilogo è una riga che si apre, e `touch:min-w-11` si è rivelato la causa unica di tre sbordi — [D35](00-decisioni-tecniche.md)                                                                                                                                                         |
| **6 ter**  | **Riordino del piano e strumenti** ✅ | 01                                                | Chiuso il 19 agosto 2026. Ogni casella riletta contro il codice, la sequenza riordinata con la prova, il doppio tolto dai documenti; e nel repository `npm run verify`, `guardrails`, `checkboxes`, il frammento di misura nel browser e due skill — [D36](00-decisioni-tecniche.md)                                                                                  |
| **7**      | **Anagrafiche e cruscotti** ✅        | 03, 04, 05 residui, più 3 caselle di 06 e 1 di 08 | Chiuso il 19 agosto 2026. 48 caselle su cinque step, eseguite nell'ordine dichiarato — sedi, aggregazione per mezzo unica (chiusa la divergenza di 413 €), ambiente di test, schermate — più la chiusura dell'ultima eccezione H4 di [D15](00-decisioni-tecniche.md). Spezzarlo era stato valutato e scartato: [D36](00-decisioni-tecniche.md)                        |
| **8**      | **Report** ✅                         | 09, più i report di manutenzione dello 17B        | Chiuso il 19 agosto 2026. Filtri globali su URL, cache per identità di riferimento, mappa di calore monocromatica, quattro suggerimenti di ottimizzazione riusando le funzioni del blocco 7, report di manutenzione con la spesa senza mezzo tenuta separata — [D38](00-decisioni-tecniche.md)                                                                        |
| **9**      | **Area personale** ✅                 | 15                                                | Chiuso il 20 agosto 2026. Il garage è un titolare come un'azienda (D23): il contrassegno di specie nasce con la sua migrazione, le voci di costo si spengono con un parametro, e il comparatore riusa l'itinerario invece di ricalcolarlo per mezzo — [D39](00-decisioni-tecniche.md)                                                                                 |
| **9 bis**  | **Primo avvio guidato** ✅            | 18                                                | Chiuso il 20 agosto 2026. Cinque passi che salvano alla conferma, su una rotta **fuori da `AppLayout`**; l'avanzamento non si scrive da nessuna parte, si deduce dall'archivio; il cruscotto dice che cosa manca — [D40](00-decisioni-tecniche.md)                                                                                                                    |
| **10**     | **Export**                            | 10, più l'esportazione dello 09                   | CSV e PDF scritti una volta sola                                                                                                                                                                                                                                                                                                                                      |
| **10 bis** | **Confronto vettore e mezzo proprio** | 19                                                | Subito dopo l'export, di cui riusa CSV e PDF. Non dipende da [D27](00-decisioni-tecniche.md) né dal guscio desktop, quindi non blocca l'11. Il lavoro vero è il modello del vettore (tabella, `version(n)`, passo del backup): i calcoli sono somme e `IF`. 16 caselle nel blocco e 5 **fuori sequenza**, con la condizione scritta sotto                             |
| **11**     | **Desktop**                           | 11                                                | Il guscio desktop **non** dipende dalla risposta a [D27](00-decisioni-tecniche.md); due delle sue caselle sì, e sono marcate nello step. L'ordine con il 12 resta questo: la risposta arriverà quattro blocchi prima che uno dei due si apra. **Aperto in anticipo il 9 novembre 2026, solo Windows**, su richiesta del committente — [D41](00-decisioni-tecniche.md) |
| **12**     | **Cloud e account**                   | 12, 13                                            | Per ultimo perché dipende da una decisione del committente e da uno schema locale ormai fermo. Il vincolo della doppia migrazione è caduto con D23. **32 caselle scritte, 27 distinte**: i due step sono strade alternative e cinque caselle sono le stesse — se ne percorre una sola                                                                                 |

```
1 ─> 2 ─> 2bis ─> 3 ─> 4 ─> 5 ─> 6 ─> 6bis ─> 6ter ─> 7 ─> 8 ─> 9 ─> 9bis ─> 10 ─> 10bis ─> 11 ─> 12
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
| Pedaggio sui soli km a pedaggio e per classe ([Step 19](19-confronto-vettore.md))                               | il committente sceglie le proposte [24](proposte-da-valutare.md) e [37](proposte-da-valutare.md); il confronto regge senza    |
| Vettore come mezzo virtuale nella ripartizione ([Step 19](19-confronto-vettore.md))                             | quando serve decidere **tappa per tappa** dentro un giro; vuole una decisione nuova su [D34](00-decisioni-tecniche.md)        |
| Listino interno di tutte le destinazioni ([Step 19](19-confronto-vettore.md))                                   | quando servono i km di ogni destinazione: costa **quota** ([R02](rischi-e-note.md)) o una tabella per sede                    |
| Registrare il confronto, con il listino alla data ([Step 19](19-confronto-vettore.md))                          | la decisione del committente sul consuntivo, la stessa dell'[Step 08](08-costi-carburante.md)                                 |
| Importare destinazioni e listino da CSV ([Step 19](19-confronto-vettore.md))                                    | quando esiste un lettore CSV: la proposta [47](proposte-da-valutare.md)                                                       |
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

- [~] **Step 07 — [Ottimizzazione multi-mezzo (VRP)](07-ottimizzazione-vrp.md)** · L · _15/25, 3 a metà_ · _**blocco 6 chiuso**. Il pannello dichiara ora vincoli **e obiettivo** (costo totale in euro, 10 novembre). Il resto è **fuori sequenza**, con la condizione scritta_
- [~] **Step 08 — [Costi, carburante e settings](08-costi-carburante.md)** · L · _23/28, 1 a metà_ · _il dettaglio per singolo mezzo l'ha chiuso il **blocco 6**, la verifica vera della chiave API il **blocco 7**; delle tre aperte, due appartengono ad altri blocchi_

### FASE E — Analisi e output

- [x] **Step 09 — [Report e grafici](09-report-grafici.md)** · L · _16/18, 2 rientrate_ · **chiuso il 19 agosto 2026** · _blocco 8_
- [~] **Step 10 — [Export e condivisione](10-export.md)** · M · _5/15, 9 a metà_ · _blocco 10, **interfaccia fatta** (menu «Esporta», stampa del browser, copia indirizzi — [D47](00-decisioni-tecniche.md)): quattro CSV/GeoJSON chiusi, le altre a metà perché non provate in un programma reale. Il QR c'è ([D49](00-decisioni-tecniche.md)), non provato con uno scanner. Restano l'importazione del JSON e il PDF con mappa statica_

### FASE F — Distribuzione

- [~] **Step 11 — [Packaging Electron](11-electron.md)** · L · _8/24, 5 a metà_ · _blocco 11, **aperto in anticipo, solo Windows** ([D41](00-decisioni-tecniche.md)): il programma tiene i dati e ci sono le **alpha dell'installatore**, l'ultima la 0.0.4, non firmate. L'installatore si costruisce solo su richiesta; la prossima versione è la 1.0.0. I guardrail su `electron/` sono chiusi; menu contestuale e indurimento della finestra sono scritti ma da provare nel programma_
- [ ] **Step 12 — [Cloud, multiutente e login](12-cloud-login.md)** · XL · _0/20_ · _blocco 12_

### Trasversali

- [ ] **Step 13 — [Account, inviti e condivisione](13-account-e-condivisione.md)** · L · _0/12_ · _blocco 12, insieme allo Step 12: sono **strade alternative**, e cinque caselle sono le stesse_
- [x] **Step 14 — [Libreria di componenti e identità visiva](14-libreria-componenti.md)** · L · _34/34_ · **chiuso**
- [x] **Step 15 — [Area personale e comparatore](15-area-personale.md)** · L · _16/17, 1 rientrata_ · **chiuso il 20 agosto 2026** · _blocco 9. La rientrata sono i motocicli, cancellati dal committente_
- [x] **Step 16 — [Tablet e schermi piccoli](16-tablet-e-mobile.md)** · L · _23/24, 1 rientrata_ · **chiuso il 19 agosto 2026** · _le caselle erano 14; il giro su tutte le schermate chiesto a lavoro finito ne ha aggiunte dieci. La rientrata è la notifica, che non taglia niente_
- [x] **Step 18 — [Primo avvio guidato](18-primo-avvio-guidato.md)** · M · _14/14_ · **chiuso il 20 agosto 2026** · _blocco 9 bis_
- [x] **Step 17 — [Manutenzioni, scadenze e incombenze](17-manutenzioni-scadenze.md)** · L · _30/30_ · **chiuso il 19 agosto 2026** · _17A dal blocco 4, 17B dal blocco 8_
- [~] **Step 19 — [Confronto fra vettore e mezzo proprio](19-confronto-vettore.md)** · L · _16/21_ · _blocco 10 bis: **modello e schermata fatti** ([D48](00-decisioni-tecniche.md)); le 5 che restano sono fuori sequenza, con la condizione scritta_

---

## Prossima cosa da fare

**La tenuta dei dati locale** — con l'**importazione dei clienti in rubrica** da CSV o righe incollate da Excel, richiesta dal committente il 10 novembre —, poi, nell'ordine approvato da [D46](00-decisioni-tecniche.md): consuntivo, mappa, itinerario, ottimizzazione, chiusura del desktop Windows e **1.0.0**. La seconda ondata dei blocchi 10 e 10 bis (A2 export con interfaccia, B2 schermata del vettore, debito 9) è in `main`. Il **cloud** (Step 12 e 13) è **in sospeso**: i dati restano locali e si spostano col backup.

Le due ondate sono in `main`: la prima con [D42–D45](00-decisioni-tecniche.md), la seconda con [D47–D48](00-decisioni-tecniche.md). Il prompt pronto da incollare è in fondo a [RIPRENDI-QUI.md](RIPRENDI-QUI.md). **L'installatore si costruisce solo quando il committente lo chiede; la 0.0.4 alpha è stata costruita il 10 novembre su richiesta, la 1.0.0 resta per il rilascio vero.**

---

## Stato attuale del codice, misurato

Esiste una demo funzionante e collaudata: aziende, flotta con icone per tipologia, cruscotto del
mezzo, pianificazione percorsi su mappa con ricerca indirizzi, ripartizione automatica fra i mezzi,
calcolo costi e sezione report con filtri, mappa di calore e suggerimenti di ottimizzazione, su
otto mesi di dati dimostrativi.

**Questa tabella è l'unico posto in cui le misure di stato si scrivono.** Ogni altro documento
rimanda qui: quando la stessa misura viveva in tre file, quattro numeri su sei erano già divergenti
— [D36](00-decisioni-tecniche.md). I numeri con un comando accanto si rifanno lanciando quello.

| Misura                                     | Valore, il 10 novembre 2026, dopo i due merge della seconda ondata                                                                                                                                                                                                                                                                                                                                          | Comando                         |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Il cancello unico                          | **verde** il 10 novembre su `main` dopo i merge di A2 e B2, per tipi, test, lint, formattazione e guardrail, **anche su Windows**: il checkout è stato riletto con `.gitattributes` (`eol=lf`) e `format:check` è tornato verde — [D44](00-decisioni-tecniche.md)                                                                                                                                           | `npm run verify`                |
| TypeScript in `src/`                       | **46.615 righe su 471 file** in `src/`, più **2.047 righe su 31 file** in `electron/`, che i guardrail misurano                                                                                                                                                                                                                                                                                             | `npm run guardrails`            |
| Test                                       | **1.006 verdi su 95 file**, con `electron/` e `scripts/` nel perimetro                                                                                                                                                                                                                                                                                                                                      | `npm run test`                  |
| Lint                                       | esce con 0 errori: **21 avvisi**, dello stesso debito già censito (`set-state-in-effect` sui componenti che riempiono lo stato all'apertura, `refs`, `exhaustive-effect-dependencies`, 2 `no-console` voluti); il dialogo del listino ne aggiunge uno, dichiarato in [D48](00-decisioni-tecniche.md)                                                                                                        | `npm run lint`                  |
| Formattazione                              | pulita sui file toccati (`--end-of-line auto`); `format:check` su Windows rosso per i CRLF finché il checkout non è riletto                                                                                                                                                                                                                                                                                 | `npm run format:check`          |
| Violazioni H1 (`any`, `@ts-ignore`)        | **0**                                                                                                                                                                                                                                                                                                                                                                                                       | `npm run guardrails`            |
| Violazioni H2 (un componente per file)     | **0** — la misura resta al `critic`: una regex ingenua dà **12 falsi positivi su 140 file**                                                                                                                                                                                                                                                                                                                 | il `critic`                     |
| Violazioni H3 (350 righe)                  | **0**; il file più lungo resta `src/features/assignment/useAssignmentDraft.ts` (349). Il blocco 9 bis non ha dovuto estrarre per H3: `cleanVehicleDraft` è uscita da `VehicleFormDialog` (243 → 132) perché serviva a **due** scrittori, non perché il file fosse al limite                                                                                                                                 | `npm run guardrails`            |
| Violazioni H4 (Dexie fuori da `src/db/`)   | **0**, nessuna eccezione dichiarata                                                                                                                                                                                                                                                                                                                                                                         | `npm run guardrails`            |
| Violazioni H6 (soglie vecchie di Tailwind) | **0**                                                                                                                                                                                                                                                                                                                                                                                                       | `npm run guardrails`            |
| Utility responsive                         | **215 su 83 file dei 404**. `src/index.css` non è contato: è dove le soglie si **definiscono**, non dove si usano                                                                                                                                                                                                                                                                                           | `npm run guardrails`            |
| Caselle del piano                          | **419**: 312 fatte, 36 a metà, 64 aperte, 7 rientrate. Dopo la seconda ondata: Step 10 a 5/15 e 9 a metà, Step 19 a 16/21                                                                                                                                                                                                                                                                                   | `npm run checkboxes`            |
| Versione di Dexie / del **file** di backup | **5 / 6**: il blocco 10 bis aggiunge due tabelle (`carriers`, `carrierRateCards`) con la loro `version(5)` e il passo `fromV5` del backup — [D31](00-decisioni-tecniche.md), [D43](00-decisioni-tecniche.md)                                                                                                                                                                                                | [D31](00-decisioni-tecniche.md) |
| Sbordo orizzontale, cinque larghezze       | **0 su tutte le schermate toccate dai blocchi 9 bis e 10** (la pista D ha misurato primo avvio, le cinque pagine senza titolare, il dialogo del viaggio e `/settings`), misurate a 375×812, 375×667, 768×1024, 1024×768 e 1280×900: i sei passi del percorso guidato, il cruscotto con il riquadro «cosa manca» e `/companies` con i due ingressi nuovi. Le altre schermate restano alla loro ultima misura | skill `measure-screen`          |
| Bersagli toccabili sotto i 44/24 px        | **0** sulle schermate toccate. Le eccezioni restano le tre di sempre. **Trovata l'ottava trappola del metodo di misura**: un controllo **disabilitato** risulta sempre `0/4` perché `Button` porta `disabled:pointer-events-none`, anche con un riquadro da 84×44 — si legge dal `box`, e si toglie compilando il campo che accende il pulsante. Registrata nella skill e nel frammento                     | skill `measure-screen`          |
| Contrasto dei token di stato               | **0 misure sotto il 4,5:1** su 56, in entrambi i temi — [D29](00-decisioni-tecniche.md)                                                                                                                                                                                                                                                                                                                     |                                 |
| `navigator.storage.persist()`              | chiesta dentro un gesto dell'utente. **Chromium risponde no**, in silenzio: `false` è il caso normale, non un guasto                                                                                                                                                                                                                                                                                        |                                 |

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
| **Primo avvio**     | **Chiuso dal blocco 9 bis.** Chi sceglie «Parti da zero» entra in un percorso di cinque passi che salva alla conferma, su una rotta fuori dal guscio; chi lo abbandona ritrova quello che ha già creato e un cruscotto che gli dice che cosa manca; «Nuova azienda» e «Nuovo garage» riaprono lo stesso percorso. Fuori: i dati fiscali del titolare, ibrido e plug-in al passo del mezzo — [D40](00-decisioni-tecniche.md)       |
| **Uso personale**   | **Chiuso dal blocco 9.** Il garage personale è un titolare come un'azienda, con la sua migrazione; un viaggio personale non paga costo fisso né autista; il comparatore dice con quale mezzo conviene e **di quanto**, riusando l'itinerario già calcolato; il consumo **misurato** entra nei costi al posto del dichiarato. Fuori: il registro dei pieni, e i motocicli — rientrati — [D39](00-decisioni-tecniche.md)            |
| **Export**          | **Interfaccia fatta** ([D47](00-decisioni-tecniche.md)): menu «Esporta», CSV, GeoJSON, stampa del browser, copia indirizzi. Note e autista restano fuori dai file ([D49](00-decisioni-tecniche.md)); il QR c'è. Mancano l'importazione del JSON del viaggio, il PDF con mappa statica e la prova di ogni file in un programma reale                                                                                               |
| **Vettore**         | **Schermata fatta** ([D48](00-decisioni-tecniche.md)): dialogo del confronto dalla tappa, gestione di vettori e listino, regione, limite ore. Restano le 5 fuori sequenza e il caso del foglio con i **dati veri** (oggi ingressi ricostruiti)                                                                                                                                                                                    |
| **Motorizzazioni**  | **Chiuso dal blocco 7.** Contrassegno per forma (non colore) su griglia flotta e scheda mezzo, e filtro flotta per motorizzazione. Il modello a due fonti di energia c'è dal blocco 5; pianificatore e report restano senza contrassegno, fuori dal perimetro del blocco                                                                                                                                                          |
| **Ottimizzazione**  | Matrice distanze, Web Worker e vincoli morbidi restano fuori, ciascuno con il numero che lo giustifica — [D34](00-decisioni-tecniche.md). Il pannello dichiara l'obiettivo (costo totale in euro) dal 10 novembre                                                                                                                                                                                                                 |
| **Schermi piccoli** | Chiusa, con un limite: la mappa nasce dentro un `display: none` e su **WebKit non è verificato**. Va provato su un iPhone vero — [D35](00-decisioni-tecniche.md)                                                                                                                                                                                                                                                                  |

## Documenti di supporto

- [00-decisioni-tecniche.md](00-decisioni-tecniche.md) — scelte architetturali e perché
- [RIPRENDI-QUI.md](RIPRENDI-QUI.md) — punto di ripartenza per la sessione successiva
- [storia.md](storia.md) — che cosa ha chiuso ogni blocco, e i difetti che ha trovato
- [glossario.md](glossario.md) — terminologia di dominio usata nel codice
- [rischi-e-note.md](rischi-e-note.md) — rischi aperti, limiti API, domande da chiarire
- [proposte-da-valutare.md](proposte-da-valutare.md) — proposte non ancora scelte dal committente, 54 voci
- [../regole-codice.md](../regole-codice.md) — regole operative di codice
- [../../CLAUDE.md](../../CLAUDE.md) — convenzioni vincolanti e guardrail
