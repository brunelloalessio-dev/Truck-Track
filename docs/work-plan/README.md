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

| #         | Blocco                       | Da quali step                              | Perché qui                                                                                                                                                                                                                              |
| --------- | ---------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1**     | **Pulizia e piano** ✅       | 01, 02, 14                                 | Chiuso il 18 agosto 2026. H4, linter, Prettier, campo morto, due difetti residui dello Step 14                                                                                                                                          |
| **2**     | **Guscio responsive** ✅     | 16A                                        | Chiuso il 18 agosto 2026. Prima di ogni schermata nuova, o le schermate nuove si costruiscono due volte                                                                                                                                 |
| **2 bis** | **Tenuta dei dati**          | 02, 01                                     | Circa un giorno. L'archivio è sfrattabile dal browser e il seed **maschera la perdita**: finché non ci si fida, i blocchi seguenti si collaudano per sempre sui dati dimostrativi — [D27](00-decisioni-tecniche.md)                     |
| **3**     | **Dettaglio tappa**          | 06                                         | Senza carichi veri i vincoli del blocco 6 non possono mai mordere                                                                                                                                                                       |
| **4**     | **Manutenzioni e scadenze**  | 17A                                        | Due tabelle nuove e una migrazione: prima che i campi di scadenza sul mezzo guadagnino altri dipendenti, e prima che il modello dei costi si chiuda senza sapere che esistono spese non chilometriche — [D21](00-decisioni-tecniche.md) |
| **5**     | **Modello dei costi**        | 08, più la motorizzazione dello 03         | Il prezzo storicizzato e le due fonti di energia prima di chi li consuma                                                                                                                                                                |
| **6**     | **Ripartizione fra i mezzi** | 07                                         | Ora i vincoli hanno dati e la funzione obiettivo può essere in euro davvero                                                                                                                                                             |
| **6 bis** | **Pianificatore responsive** | 16B                                        | Dopo che 3 e 6 ne hanno fissato la forma                                                                                                                                                                                                |
| **7**     | **Anagrafiche e cruscotti**  | 03, 04, 05 residui                         | Sedi, scheda del mezzo, rubrica: lavoro ampio e senza dipendenze                                                                                                                                                                        |
| **8**     | **Report**                   | 09, più i report di manutenzione dello 17B | Su numeri ormai storicizzati dai blocchi 4 e 5                                                                                                                                                                                          |
| **9**     | **Area personale**           | 15                                         | Il comparatore vive sul modello dei costi del blocco 5; il garage è un titolare come gli altri (D23)                                                                                                                                    |
| **10**    | **Export**                   | 10, più l'esportazione dello 09            | CSV e PDF scritti una volta sola                                                                                                                                                                                                        |
| **11**    | **Desktop**                  | 11                                         |                                                                                                                                                                                                                                         |
| **12**    | **Cloud e account**          | 12, 13                                     | Per ultimo perché dipende da una decisione del committente e da uno schema locale ormai fermo. Il vincolo della doppia migrazione è caduto con D23                                                                                      |

```
1 ─> 2 ─> 2bis ─> 3 ─> 4 ─> 5 ─> 6 ─┬─> 6bis
                                    ├─> 7 ─> 8
                                    └─> 9 ─> 10 ─> 11 ─> 12
```

**Non si rinumera, ed è deliberato.** «2 bis» segue la convenzione che il documento già usa con
«6 bis». Rinumerare costerebbe la riscrittura di ogni riferimento «blocco N» sparso in diciassette
step e in ventisette ADR, per guadagnare soltanto numeri consecutivi — e ogni riferimento non
aggiornato diventerebbe un rimando a un blocco diverso da quello inteso, in silenzio.

---

## Stato globale

### FASE A — Fondamenta

- [x] **Step 00 — [Decisioni tecniche](00-decisioni-tecniche.md)** · S · _Stack, provider, architettura_
- [~] **Step 01 — [Impalcatura progetto](01-fondamenta.md)** · M · _15/26, 4 a metà, 2 rientrati_ · _blocchi 2 bis e 7_
- [~] **Step 02 — [Modello dati e persistenza](02-modello-dati.md)** · M · _6/25, 6 a metà_ · _blocchi 1, **2 bis**, 3, 4 e 7_

### FASE B — Anagrafiche

- [~] **Step 03 — [Company e flotta](03-company-flotta.md)** · L · _14/26, 7 a metà_ · _blocco 7_
- [~] **Step 04 — [Cruscotto del mezzo](04-cruscotto-mezzo.md)** · M · _1/13, 6 a metà_ · _blocco 7_

### FASE C — Mappe e percorsi

- [~] **Step 05 — [Mappa, ricerca luoghi, rubrica](05-mappa-geocoding.md)** · L · _9/20, 6 a metà_ · _blocco 7_
- [~] **Step 06 — [Pianificazione percorso singolo mezzo](06-pianificazione-percorso.md)** · L · _10/22, 9 a metà_ · _blocco 3_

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
- [~] **Step 16 — [Tablet e schermi piccoli](16-tablet-e-mobile.md)** · L · _8/10, 16A chiuso_ · _16B → blocco 6 bis_
- [ ] **Step 17 — [Manutenzioni, scadenze e incombenze](17-manutenzioni-scadenze.md)** · L · _0/29_ · _17A → blocco 4 · 17B → blocco 8_

---

## Prossima cosa da fare

**Blocco 2 bis — [Step 02](02-modello-dati.md), sezione «Tenuta dei dati»: circa un giorno.**

Non porta funzionalità, e viene prima del dettaglio tappa per una ragione che vale più di una
funzionalità: **oggi l'archivio si può perdere senza che l'utente faccia niente, e l'applicazione
copre la perdita invece di segnalarla.** `navigator.storage.persist()` non compare da nessuna parte
in `src/`, quindi il browser può sfrattare i dati da solo; e `ensureSeeded()` semina i dati
dimostrativi quando il database è vuoto, il che rende un archivio sfrattato **indistinguibile** da un
primo avvio.

Il ritorno non è tecnico. Lo [Step 06](06-pianificazione-percorso.md) dice, nelle sue Note, che vale
la pena fermarsi e usare l'applicazione su casi veri prima di procedere: **in uno strumento di cui
non ci si fida non si mettono dati veri**, e senza dati veri i blocchi 3, 4 e 5 si collaudano sul
seed — che è esattamente il difetto che il blocco 3 esiste per correggere sui carichi delle tappe.

Comprende anche il gate su `bootstrap()` — un avvio che fallisce oggi lascia la pagina bianca, e
l'`errorElement` non lo copre perché il router non arriva a montarsi — e la chiave del servizio di
routing che esce dal file di backup, dove oggi viaggia in chiaro.

**Che cosa NON comprende, ed è deliberato:** Electron, SQLite, e qualunque scelta sul futuro del
database. Il motivo, con le verifiche, sta in [D27](00-decisioni-tecniche.md).

Subito dopo viene il **blocco 3**, il dettaglio della tappa: `stopRepo.update` non ha un solo
chiamante, quindi ogni tappa nasce con 0 kg e resta così per sempre.

---

## Stato attuale del codice, misurato

Esiste una demo funzionante e collaudata: aziende, flotta con icone per tipologia, cruscotto
del mezzo, pianificazione percorsi su mappa con ricerca indirizzi, calcolo costi e sezione
report, su otto mesi di dati dimostrativi.

| Misura                                     | Valore, il 18 agosto 2026, a fine blocco 2                                                                                                                                                                                                                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript in `src/`                       | 9.287 righe su 141 file                                                                                                                                                                                                                                                                                    |
| `npm run build`                            | verde                                                                                                                                                                                                                                                                                                      |
| `npx vitest run`                           | **54 test verdi su 2 file.** I «108 su 4» misurati a fine blocco 2 erano gli stessi contati due volte: `vitest` raccoglieva anche le copie dentro un worktree Git sotto `.claude/worktrees/`. Rimosso il worktree, il numero vero è questo — ed è quello che lo [Step 01](01-fondamenta.md) dice da sempre |
| `npm run lint`                             | esce con 0: avvisi sì, errori nessuno                                                                                                                                                                                                                                                                      |
| `npm run format:check`                     | verde. Era **rosso su 26 file, tutti di documentazione**, e non lo si sapeva: la riformattazione di D17 aveva coperto `src/` e non i documenti. Rimesso in riga nel blocco 2, in un commit dedicato                                                                                                        |
| Moduli di logica pura senza test           | 662 righe, 29 funzioni esportate                                                                                                                                                                                                                                                                           |
| Violazioni H1 (`any`, `@ts-ignore`)        | **0**                                                                                                                                                                                                                                                                                                      |
| Violazioni H2 (un componente per file)     | **0**                                                                                                                                                                                                                                                                                                      |
| Violazioni H3 (350 righe)                  | **0** — il file più lungo è `entities/schemas.test.ts` con 268                                                                                                                                                                                                                                             |
| Violazioni H4 (Dexie fuori da `src/db/`)   | **1**: `src/app/data.ts`, con 17 dipendenti — era 3                                                                                                                                                                                                                                                        |
| Violazioni H6 (soglie vecchie di Tailwind) | **0**                                                                                                                                                                                                                                                                                                      |
| Utility responsive                         | 94, su 37 file dei 141 — erano 24 su 13                                                                                                                                                                                                                                                                    |
| Sbordo orizzontale a 375, 768 e 1024 px    | **0** su tutte le pagine tranne il pianificatore, misurato su `main` e non solo sul documento — vedi [D22](00-decisioni-tecniche.md)                                                                                                                                                                       |
| Bersagli toccabili sotto i 44 px           | **0** a 375 e a 768 px, fuori dal pianificatore                                                                                                                                                                                                                                                            |

### Cosa manca, in sintesi

| Ambito              | Non ancora fatto                                                                                                                                                                                                                                                                                                                                   |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tenuta dei dati** | **L'archivio si può perdere senza che l'utente faccia niente**, e il seed lo maschera: `navigator.storage` ha zero occorrenze in `src/`, `ensureSeeded()` rende uno sfratto indistinguibile da un primo avvio, il backup è manuale e senza promemoria, e `orsApiKey` viaggia in chiaro nel file esportato. È il **blocco 2 bis**, la prossima cosa |
| Tappe               | I campi della tappa non sono modificabili: `stopRepo.update` non ha un solo chiamante. Ogni tappa nasce a 0 kg e resta lì. Con [D24](00-decisioni-tecniche.md) la stessa migrazione porta anche i **bancali**, terza dimensione opzionale                                                                                                          |
| Ottimizzazione      | `assignStopsToVehicles` esiste e ha **zero chiamanti**. I vincoli implementati sono due su tre: manca quello dei bancali. La funzione obiettivo minimizza metri, non euro. Il controllo di capacità cumulativo invece **è corretto** e non va toccato — [D24](00-decisioni-tecniche.md)                                                            |
| Costi               | Nessuno storico dei prezzi: i report rivalorizzano ogni viaggio passato al prezzo di oggi. Zero test sul calcolo costi                                                                                                                                                                                                                             |
| Depositi            | `depotRepo` ha zero chiamanti in scrittura: le sedi nascono solo dal seed. E il modello non è più completo — manca `archivedAt` ([D26](00-decisioni-tecniche.md)), senza cui cancellare una sede lascia il viaggio **senza punto di partenza**                                                                                                     |
| Schermi piccoli     | **Il guscio è a posto**: resta il pianificatore, dove a 375 px la mappa è ancora larga 0 px e a 768 px si riduce a 160. È lo Step 16B, blocco 6 bis                                                                                                                                                                                                |
| Motorizzazioni      | Mancano ibrido e ibrido plug-in. Il plug-in richiede il modello a due fonti di energia, non un valore in più nell'elenco                                                                                                                                                                                                                           |
| Manutenzione        | Niente registro, niente scadenze, niente incombenze: sul mezzo ci sono due sole date, senza storia e senza importo. Con [D25](00-decisioni-tecniche.md) il perimetro è più largo — entra **tutto ciò che condiziona la circolazione**, comprese patente e CQC di chi guida. È lo [Step 17](17-manutenzioni-scadenze.md), blocco 4                  |
| **Autisti**         | `Vehicle.driverName` è una **stringa libera**: la stessa persona su tre mezzi sono tre stringhe, e una patente non si può attaccare a un testo. Serve una rubrica minima — [D25](00-decisioni-tecniche.md), blocco 4                                                                                                                               |
| **Archiviazione**   | Mezzi, sedi e luoghi **si cancellano davvero**, e cancellare un mezzo azzera all'indietro i chilometri e gli euro dei suoi viaggi. Si archiviano — [D26](00-decisioni-tecniche.md), blocco 4                                                                                                                                                       |
| Uso personale       | Nessuna area separata, nessun comparatore fra mezzi su uno stesso itinerario                                                                                                                                                                                                                                                                       |
| Export              | Step 10 non iniziato: niente GPX, KML, CSV o PDF                                                                                                                                                                                                                                                                                                   |

## Documenti di supporto

- [00-decisioni-tecniche.md](00-decisioni-tecniche.md) — scelte architetturali e perché
- [RIPRENDI-QUI.md](RIPRENDI-QUI.md) — punto di ripartenza per la sessione successiva
- [glossario.md](glossario.md) — terminologia di dominio usata nel codice
- [rischi-e-note.md](rischi-e-note.md) — rischi aperti, limiti API, domande da chiarire
- [../regole-codice.md](../regole-codice.md) — regole operative di codice
- [../../CLAUDE.md](../../CLAUDE.md) — convenzioni vincolanti e guardrail
