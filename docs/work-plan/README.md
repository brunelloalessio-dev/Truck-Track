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

I contatori dicono **quante caselle sono davvero chiuse**, non quante sembrano. Sono stati
rifatti il 18 agosto 2026 verificando ogni singola casella contro il codice, con una
controverifica avversariale su ogni verdetto che ribaltava un segno. Il metodo e i numeri
stanno in [D14](00-decisioni-tecniche.md).

---

## La sequenza di lavoro

Non è l'ordine di numerazione degli step, ed è questo il punto: **gli step sono unità di
argomento, i blocchi sono unità di lavoro.** Il criterio che li ordina è uno solo — togliere
lavoro doppio. Ogni spostamento ha il suo motivo in [D14](00-decisioni-tecniche.md).

| #         | Blocco                       | Da quali step                              | Perché qui                                                                                                                                                                                                                                 |
| --------- | ---------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1**     | **Pulizia e piano** ✅       | 01, 02, 14                                 | Chiuso il 18 agosto 2026. H4, linter, Prettier, campo morto, due difetti residui dello Step 14                                                                                                                                             |
| **2**     | **Guscio responsive** ✅     | 16A                                        | Chiuso il 18 agosto 2026. Prima di ogni schermata nuova, o le schermate nuove si costruiscono due volte                                                                                                                                    |
| **2 bis** | **Tenuta dei dati** ✅       | 02, 01                                     | Chiuso il 19 agosto 2026. Conservazione chiesta al browser, primo avvio esplicito, data del backup, spazio, avvio che non resta bianco, chiave ORS fuori dal backup — [D28](00-decisioni-tecniche.md) e [D29](00-decisioni-tecniche.md)    |
| **3**     | **Dettaglio tappa** ✅       | 06, 02, 03                                 | Chiuso il 19 agosto 2026. Il primo chiamante di `stopRepo.update`, i bancali di [D24](00-decisioni-tecniche.md), il pulsante che raggiunge `tripRepo.duplicate`, e l'innalzamento del **file** di backup — [D31](00-decisioni-tecniche.md) |
| **4**     | **Manutenzioni e scadenze**  | 17A                                        | Due tabelle nuove e una migrazione: prima che i campi di scadenza sul mezzo guadagnino altri dipendenti, e prima che il modello dei costi si chiuda senza sapere che esistono spese non chilometriche — [D21](00-decisioni-tecniche.md)    |
| **5**     | **Modello dei costi**        | 08, più la motorizzazione dello 03         | Il prezzo storicizzato e le due fonti di energia prima di chi li consuma                                                                                                                                                                   |
| **6**     | **Ripartizione fra i mezzi** | 07                                         | Ora i vincoli hanno dati e la funzione obiettivo può essere in euro davvero                                                                                                                                                                |
| **6 bis** | **Pianificatore responsive** | 16B                                        | Dopo che 3 e 6 ne hanno fissato la forma                                                                                                                                                                                                   |
| **7**     | **Anagrafiche e cruscotti**  | 03, 04, 05 residui                         | Sedi, scheda del mezzo, rubrica: lavoro ampio e senza dipendenze                                                                                                                                                                           |
| **8**     | **Report**                   | 09, più i report di manutenzione dello 17B | Su numeri ormai storicizzati dai blocchi 4 e 5                                                                                                                                                                                             |
| **9**     | **Area personale**           | 15                                         | Il comparatore vive sul modello dei costi del blocco 5; il garage è un titolare come gli altri (D23)                                                                                                                                       |
| **10**    | **Export**                   | 10, più l'esportazione dello 09            | CSV e PDF scritti una volta sola                                                                                                                                                                                                           |
| **11**    | **Desktop**                  | 11                                         |                                                                                                                                                                                                                                            |
| **12**    | **Cloud e account**          | 12, 13                                     | Per ultimo perché dipende da una decisione del committente e da uno schema locale ormai fermo. Il vincolo della doppia migrazione è caduto con D23                                                                                         |

```
1 ─> 2 ─> 2bis ─> 3 ─> 4 ─> 5 ─> 6 ─┬─> 6bis
                                    ├─> 7 ─> 8
                                    └─> 9 ─> 10 ─> 11 ─> 12
```

**Non si rinumera, ed è deliberato.** «2 bis» segue la convenzione che il documento già usa con
«6 bis». Rinumerare costerebbe la riscrittura di ogni riferimento «blocco N» sparso in diciassette
step e in ventinove ADR, per guadagnare soltanto numeri consecutivi — e ogni riferimento non
aggiornato diventerebbe un rimando a un blocco diverso da quello inteso, in silenzio.

---

## Stato globale

### FASE A — Fondamenta

- [x] **Step 00 — [Decisioni tecniche](00-decisioni-tecniche.md)** · S · _Stack, provider, architettura_
- [~] **Step 01 — [Impalcatura progetto](01-fondamenta.md)** · M · _18/26, 4 a metà, 2 rientrati_ · _blocco 7_
- [~] **Step 02 — [Modello dati e persistenza](02-modello-dati.md)** · M · _14/25, 7 a metà_ · _blocchi 4 e 7_

### FASE B — Anagrafiche

- [~] **Step 03 — [Company e flotta](03-company-flotta.md)** · L · _15/26, 7 a metà_ · _blocco 7_
- [~] **Step 04 — [Cruscotto del mezzo](04-cruscotto-mezzo.md)** · M · _1/13, 6 a metà_ · _blocco 7_

### FASE C — Mappe e percorsi

- [~] **Step 05 — [Mappa, ricerca luoghi, rubrica](05-mappa-geocoding.md)** · L · _9/20, 6 a metà_ · _blocco 7_
- [~] **Step 06 — [Pianificazione percorso singolo mezzo](06-pianificazione-percorso.md)** · L · _14/25, 6 a metà_ · _editor delle tappe **chiuso**; il residuo è il calcolo dell'itinerario, con tre caselle nuove sul percorso che deve seguire le strade_

### FASE D — Intelligenza

- [ ] **Step 07 — [Ottimizzazione multi-mezzo (VRP)](07-ottimizzazione-vrp.md)** · L · _0/24, 6 a metà_ · _blocco 6_
- [~] **Step 08 — [Costi, carburante e settings](08-costi-carburante.md)** · L · _8/27, 5 a metà_ · _blocco 5_

### FASE E — Analisi e output

- [~] **Step 09 — [Report e grafici](09-report-grafici.md)** · L · _7/18, 3 a metà_ · _blocco 8_
- [ ] **Step 10 — [Export e condivisione](10-export.md)** · M · _0/15_ · _blocco 10_

### FASE F — Distribuzione

- [ ] **Step 11 — [Packaging Electron](11-electron.md)** · L · _0/17_ · _blocco 11_
- [ ] **Step 12 — [Cloud, multiutente e login](12-cloud-login.md)** · XL · _0/20_ · _blocco 12_

### Trasversali

- [ ] **Step 13 — [Account, inviti e condivisione](13-account-e-condivisione.md)** · L · _0/12_ · _blocco 12, dopo il 9_
- [x] **Step 14 — [Libreria di componenti e identità visiva](14-libreria-componenti.md)** · L · _34/34_ · **chiuso**
- [ ] **Step 15 — [Area personale e comparatore](15-area-personale.md)** · L · _0/17, 1 a metà_ · _blocco 9_
- [~] **Step 16 — [Tablet e schermi piccoli](16-tablet-e-mobile.md)** · L · _8/12, 16A chiuso_ · _16B → blocco 6 bis · **tre** sbordi preesistenti censiti, il terzo trovato dal blocco 3_
- [ ] **Step 17 — [Manutenzioni, scadenze e incombenze](17-manutenzioni-scadenze.md)** · L · _0/29_ · _17A → blocco 4 · 17B → blocco 8_

---

## Prossima cosa da fare

**Blocco 4 — [Step 17](17-manutenzioni-scadenze.md), le manutenzioni e le scadenze.**

È il blocco che apre la **prima `version(2)` di Dexie** della storia del progetto: due tabelle
nuove, e le due date di scadenza che lasciano `Vehicle` per diventare scadenze vere
([D23](00-decisioni-tecniche.md)). Una migrazione sbagliata non si annulla, quindi è il blocco in
cui il `supervisor` e il `critic` contano più che altrove.

**Il perimetro è più largo di com'era il 18 agosto.** Con [D25](00-decisioni-tecniche.md) il criterio
è «tutto ciò che condiziona la possibilità di far circolare il mezzo», e ci entrano **patente, CQC,
carta tachigrafica e visita medica di chi guida**. Ne segue una dipendenza che prima non c'era: le
scadenze hanno un intestatario di tre specie, quindi serve una **rubrica minima degli autisti**, e
`Vehicle.driverName` — oggi una stringa libera — diventa `driverId`.

**Due cose il blocco 4 non deve più costruire, e vanno sapute prima di preventivarlo.** La catena di
innalzamento del **file** di backup esiste già, collaudata, con il campione v1 congelato nel
repository: al blocco 4 tocca aggiungerle un passo `2→3` che metta le due tabelle nuove a elenco
vuoto, non inventarla. E c'è un test che **fallisce da solo** se quel passo non viene scritto. Il
resto dell'elenco della `version(2)` — `companyId` su `Stop` e `VehicleRoute`, `archivedAt` — è
rimasto dov'era: vedi [02-modello-dati.md](02-modello-dati.md) e
[D31](00-decisioni-tecniche.md).

**E adesso una tappa si può descrivere davvero**, il che significa che i vincoli del blocco 6
avranno dati su cui mordere, e che l'applicazione si può finalmente usare su casi veri — che è
quello che lo [Step 06](06-pianificazione-percorso.md) suggerisce nelle sue Note, e che da oggi è
una cosa sensata da fare.

---

## Stato attuale del codice, misurato

Esiste una demo funzionante e collaudata: aziende, flotta con icone per tipologia, cruscotto
del mezzo, pianificazione percorsi su mappa con ricerca indirizzi, calcolo costi e sezione
report, su otto mesi di dati dimostrativi.

| Misura                                     | Valore, il 19 agosto 2026, a fine blocco 3                                                                                                                                                                                                                                    |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript in `src/`                       | 12.294 righe su 165 file — erano 10.921 su 159                                                                                                                                                                                                                                |
| `npm run build`                            | verde                                                                                                                                                                                                                                                                         |
| `npx vitest run`                           | **120 test verdi su 7 file** — erano 74 su 4. I 46 nuovi stanno tutti su funzioni pure: la catena di innalzamento del backup, le conversioni del form della tappa, e `clock`/`parseClock`                                                                                     |
| `npm run lint`                             | esce con 0: 15 avvisi, tutti preesistenti, errori nessuno                                                                                                                                                                                                                     |
| `npm run format:check`                     | verde                                                                                                                                                                                                                                                                         |
| Violazioni H1 (`any`, `@ts-ignore`)        | **0**                                                                                                                                                                                                                                                                         |
| Violazioni H2 (un componente per file)     | **0**                                                                                                                                                                                                                                                                         |
| Violazioni H3 (350 righe)                  | **0** — il file più lungo di tutto `src/` è `entities/schemas.ts` con 287                                                                                                                                                                                                     |
| Violazioni H4 (Dexie fuori da `src/db/`)   | **1**: `src/app/data.ts`. Invariata — il blocco 3 non ne ha aggiunte                                                                                                                                                                                                          |
| Violazioni H6 (soglie vecchie di Tailwind) | **0**                                                                                                                                                                                                                                                                         |
| Utility responsive                         | 102, su 40 file dei 165                                                                                                                                                                                                                                                       |
| Versione di Dexie / del **file** di backup | **1 / 2**, e da oggi divergono di proposito — [D31](00-decisioni-tecniche.md). I quattro campi nuovi non sono indicizzati, quindi Dexie non ha nulla da migrare                                                                                                               |
| Innalzamento di un backup v1               | **verificato dall'interfaccia vera**, non simulato: il campione congelato importato dalla schermata di primo avvio, e le righe risultanti controllate in IndexedDB — nessun campo inventato                                                                                   |
| Cancellazione di un campo della tappa      | **verificata sulle chiavi in archivio**: `undefined` esplicito cancella davvero la proprietà, e la riga torna esattamente alle chiavi che aveva. Una chiave omessa non l'avrebbe fatto                                                                                        |
| Sbordo orizzontale a 375, 768 e 1024 px    | **0 dentro le schermate nuove** — dialogo del dettaglio tappa compreso, misurato a tutte e tre le larghezze ([D22](00-decisioni-tecniche.md)). Il pianificatore dietro al dialogo sborda come sempre, ed è lo Step 16B. Un terzo sbordo **preesistente** è stato censito oggi |
| Bersagli toccabili sotto i 44 px           | **0** a 375 e a 768 px, fuori dal pianificatore                                                                                                                                                                                                                               |
| Contrasto dei token di stato               | **0 misure sotto il 4,5:1** su 56, in entrambi i temi — erano 22 su 60 — dopo la correzione di [D29](00-decisioni-tecniche.md)                                                                                                                                                |
| `navigator.storage.persist()`              | chiesta dentro un gesto dell'utente. **Chromium risponde no**, in silenzio: `false` è il caso normale, non un guasto                                                                                                                                                          |

### Cosa manca, in sintesi

| Ambito              | Non ancora fatto                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tenuta dei dati** | **Chiusa il 19 agosto** ([D28](00-decisioni-tecniche.md)). Resta fuori una cosa sola, e non era di questo blocco: **nessuna copia dei dati fuori da questo browser**. `navigator.storage.persist()` è una richiesta e Chromium l'ha rifiutata; il backup esplicito è la difesa che funziona ovunque, e ora la sua data si vede invecchiare. La domanda che sblocca il resto è quella di [D27](00-decisioni-tecniche.md) |
| ~~Tappe~~           | **Chiusa il 19 agosto** dal blocco 3: carico, bancali, sosta, finestra oraria, priorità, tipologia richiesta e note si compilano dal dialogo di dettaglio, e la duplicazione del viaggio se li porta dietro. Resta fuori il **riepilogo per tratta**, che richiede un campo `legs` su `VehicleRoute` e quindi una migrazione vera                                                                                       |
| Ottimizzazione      | `assignStopsToVehicles` esiste e ha **zero chiamanti**. I vincoli implementati sono due su tre: manca quello dei bancali, insieme al **terzo canale** di `AssignmentResult` che ne porterebbe la segnalazione. La funzione obiettivo minimizza metri, non euro. Il controllo di capacità cumulativo invece **è corretto**, non va toccato, e dal 19 agosto il codice lo dice — [D24](00-decisioni-tecniche.md)          |
| **Itinerari reali** | Il calcolo su strada **esiste** e passa i vincoli veri del mezzo a OpenRouteService: senza la chiave gratuita, però, ripiega su una linea d'aria per 1,32, e la scheda che lo spiega vive nelle impostazioni invece che dove si guarda la mappa. Chi inserisce la chiave **non riottiene** i percorsi già salvati, quindi lo storico resta stimato — tre caselle nuove nello [Step 06](06-pianificazione-percorso.md)   |
| Costi               | Nessuno storico dei prezzi: i report rivalorizzano ogni viaggio passato al prezzo di oggi. Zero test sul calcolo costi                                                                                                                                                                                                                                                                                                  |
| Depositi            | `depotRepo` ha zero chiamanti in scrittura: le sedi nascono solo dal seed. E il modello non è più completo — manca `archivedAt` ([D26](00-decisioni-tecniche.md)), senza cui cancellare una sede lascia il viaggio **senza punto di partenza**                                                                                                                                                                          |
| Schermi piccoli     | **Il guscio è a posto**: resta il pianificatore, dove a 375 px la mappa è ancora larga 0 px e a 768 px si riduce a 160. È lo Step 16B, blocco 6 bis                                                                                                                                                                                                                                                                     |
| Motorizzazioni      | Mancano ibrido e ibrido plug-in. Il plug-in richiede il modello a due fonti di energia, non un valore in più nell'elenco                                                                                                                                                                                                                                                                                                |
| Manutenzione        | Niente registro, niente scadenze, niente incombenze: sul mezzo ci sono due sole date, senza storia e senza importo. Con [D25](00-decisioni-tecniche.md) il perimetro è più largo — entra **tutto ciò che condiziona la circolazione**, comprese patente e CQC di chi guida. È lo [Step 17](17-manutenzioni-scadenze.md), blocco 4                                                                                       |
| **Autisti**         | `Vehicle.driverName` è una **stringa libera**: la stessa persona su tre mezzi sono tre stringhe, e una patente non si può attaccare a un testo. Serve una rubrica minima — [D25](00-decisioni-tecniche.md), blocco 4                                                                                                                                                                                                    |
| **Archiviazione**   | Mezzi, sedi e luoghi **si cancellano davvero**, e cancellare un mezzo azzera all'indietro i chilometri e gli euro dei suoi viaggi. Si archiviano — [D26](00-decisioni-tecniche.md), blocco 4                                                                                                                                                                                                                            |
| Uso personale       | Nessuna area separata, nessun comparatore fra mezzi su uno stesso itinerario                                                                                                                                                                                                                                                                                                                                            |
| Export              | Step 10 non iniziato: niente GPX, KML, CSV o PDF                                                                                                                                                                                                                                                                                                                                                                        |

## Documenti di supporto

- [00-decisioni-tecniche.md](00-decisioni-tecniche.md) — scelte architetturali e perché
- [RIPRENDI-QUI.md](RIPRENDI-QUI.md) — punto di ripartenza per la sessione successiva
- [glossario.md](glossario.md) — terminologia di dominio usata nel codice
- [rischi-e-note.md](rischi-e-note.md) — rischi aperti, limiti API, domande da chiarire
- [../regole-codice.md](../regole-codice.md) — regole operative di codice
- [../../CLAUDE.md](../../CLAUDE.md) — convenzioni vincolanti e guardrail
