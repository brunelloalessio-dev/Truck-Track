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
| **3**     | **Dettaglio tappa**          | 06                                         | Senza carichi veri i vincoli del blocco 6 non possono mai mordere                                                                                                                                                                       |
| **4**     | **Manutenzioni e scadenze**  | 17A                                        | Due tabelle nuove e una migrazione: prima che i campi di scadenza sul mezzo guadagnino altri dipendenti, e prima che il modello dei costi si chiuda senza sapere che esistono spese non chilometriche — [D21](00-decisioni-tecniche.md) |
| **5**     | **Modello dei costi**        | 08, più la motorizzazione dello 03         | Il prezzo storicizzato e le due fonti di energia prima di chi li consuma                                                                                                                                                                |
| **6**     | **Ripartizione fra i mezzi** | 07                                         | Ora i vincoli hanno dati e la funzione obiettivo può essere in euro davvero                                                                                                                                                             |
| **6 bis** | **Pianificatore responsive** | 16B                                        | Dopo che 3 e 6 ne hanno fissato la forma                                                                                                                                                                                                |
| **7**     | **Anagrafiche e cruscotti**  | 03, 04, 05 residui                         | Sedi, scheda del mezzo, rubrica: lavoro ampio e senza dipendenze                                                                                                                                                                        |
| **8**     | **Report**                   | 09, più i report di manutenzione dello 17B | Su numeri ormai storicizzati dai blocchi 4 e 5                                                                                                                                                                                          |
| **9**     | **Area personale**           | 15                                         | Il proprietario esplicito nel modello dati                                                                                                                                                                                              |
| **10**    | **Export**                   | 10, più l'esportazione dello 09            | CSV e PDF scritti una volta sola                                                                                                                                                                                                        |
| **11**    | **Desktop**                  | 11                                         |                                                                                                                                                                                                                                         |
| **12**    | **Cloud e account**          | 12, 13                                     | Dopo il proprietario esplicito del blocco 9, altrimenti si migra due volte                                                                                                                                                              |

```
1 ─> 2 ─> 3 ─> 4 ─> 5 ─> 6 ─┬─> 6bis
                            ├─> 7 ─> 8
                            └─> 9 ─> 10 ─> 11 ─> 12
```

---

## Stato globale

### FASE A — Fondamenta

- [x] **Step 00 — [Decisioni tecniche](00-decisioni-tecniche.md)** · S · _Stack, provider, architettura_
- [~] **Step 01 — [Impalcatura progetto](01-fondamenta.md)** · M · _15/21, 4 a metà, 2 rientrati_ · _blocco 7_
- [~] **Step 02 — [Modello dati e persistenza](02-modello-dati.md)** · M · _6/15, 6 a metà_ · _blocchi 1, 3 e 7_

### FASE B — Anagrafiche

- [~] **Step 03 — [Company e flotta](03-company-flotta.md)** · L · _14/25, 7 a metà_ · _blocco 7_
- [~] **Step 04 — [Cruscotto del mezzo](04-cruscotto-mezzo.md)** · M · _1/13, 6 a metà_ · _blocco 7_

### FASE C — Mappe e percorsi

- [~] **Step 05 — [Mappa, ricerca luoghi, rubrica](05-mappa-geocoding.md)** · L · _9/20, 6 a metà_ · _blocco 7_
- [~] **Step 06 — [Pianificazione percorso singolo mezzo](06-pianificazione-percorso.md)** · L · _10/21, 9 a metà_ · _blocco 3_

### FASE D — Intelligenza

- [ ] **Step 07 — [Ottimizzazione multi-mezzo (VRP)](07-ottimizzazione-vrp.md)** · L · _0/23, 6 a metà_ · _blocco 6_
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
- [ ] **Step 15 — [Area personale e comparatore](15-area-personale.md)** · L · _0/16, 1 a metà_ · _blocco 9_
- [~] **Step 16 — [Tablet e schermi piccoli](16-tablet-e-mobile.md)** · L · _8/10, 16A chiuso_ · _16B → blocco 6 bis_
- [ ] **Step 17 — [Manutenzioni, scadenze e incombenze](17-manutenzioni-scadenze.md)** · L · _0/22_ · _17A → blocco 4 · 17B → blocco 8_

---

## Prossima cosa da fare

**Blocco 3 — [Step 06](06-pianificazione-percorso.md): il dettaglio della tappa.**

`stopRepo.update` non ha un solo chiamante in tutto il progetto, quindi **ogni tappa creata
dall'interfaccia nasce con 0 kg, 0 m³ e nessuna tipologia richiesta, e resta così per sempre.** Un
solo dialogo di dettaglio tappa chiude tre caselle dello Step 06 e rende sensato l'intero Step 07:
finché i carichi non sono veri, i vincoli della ripartizione fra i mezzi non possono mai mordere, e
un pannello costruito su quei dati si vedrebbe funzionare per poi essere rifatto.

Il guscio responsive del blocco 2 è chiuso, quindi la schermata nuova nasce già con le convenzioni
di impaginazione scritte in `CLAUDE.md` invece di inventarne di proprie.

---

## Stato attuale del codice, misurato

Esiste una demo funzionante e collaudata: aziende, flotta con icone per tipologia, cruscotto
del mezzo, pianificazione percorsi su mappa con ricerca indirizzi, calcolo costi e sezione
report, su otto mesi di dati dimostrativi.

| Misura                                     | Valore, il 18 agosto 2026, a fine blocco 2                                                                                                                                                   |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript in `src/`                       | 9.287 righe su 141 file                                                                                                                                                                      |
| `npm run build`                            | verde                                                                                                                                                                                        |
| `npx vitest run`                           | 108 test verdi su 4 file                                                                                                                                                                     |
| `npm run lint`                             | esce con 0: avvisi sì, errori nessuno                                                                                                                                                        |
| `npm run format:check`                     | **rosso su 26 file, tutti di documentazione**: non lo è mai stato dal giorno in cui Prettier è entrato, e la casella che lo dava per pulito era sbagliata. Nessun file di `src/` è coinvolto |
| Moduli di logica pura senza test           | 662 righe, 29 funzioni esportate                                                                                                                                                             |
| Violazioni H1 (`any`, `@ts-ignore`)        | **0**                                                                                                                                                                                        |
| Violazioni H2 (un componente per file)     | **0**                                                                                                                                                                                        |
| Violazioni H3 (350 righe)                  | **0** — il file più lungo è `entities/schemas.test.ts` con 268                                                                                                                               |
| Violazioni H4 (Dexie fuori da `src/db/`)   | **1**: `src/app/data.ts`, con 17 dipendenti — era 3                                                                                                                                          |
| Violazioni H6 (soglie vecchie di Tailwind) | **0**                                                                                                                                                                                        |
| Utility responsive                         | 94, su 37 file dei 141 — erano 24 su 13                                                                                                                                                      |
| Sbordo orizzontale a 375, 768 e 1024 px    | **0** su tutte le pagine tranne il pianificatore, che è 16B                                                                                                                                  |
| Bersagli toccabili sotto i 44 px           | **0** a 375 e a 768 px, fuori dal pianificatore                                                                                                                                              |

### Cosa manca, in sintesi

| Ambito          | Non ancora fatto                                                                                                                                                                                                                                                     |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tappe           | I campi della tappa non sono modificabili: `stopRepo.update` non ha un solo chiamante. Ogni tappa nasce a 0 kg e resta lì                                                                                                                                            |
| Ottimizzazione  | `assignStopsToVehicles` esiste, con i vincoli implementati, e ha **zero chiamanti**. La funzione obiettivo minimizza metri, non euro                                                                                                                                 |
| Costi           | Nessuno storico dei prezzi: i report rivalorizzano ogni viaggio passato al prezzo di oggi. Zero test sul calcolo costi                                                                                                                                               |
| Depositi        | Modello completo, `depotRepo` con zero chiamanti in scrittura: le sedi nascono solo dal seed                                                                                                                                                                         |
| Schermi piccoli | **Il guscio è a posto**: resta il pianificatore, dove a 375 px la mappa è ancora larga 0 px e a 768 px si riduce a 160. È lo Step 16B, blocco 6 bis                                                                                                                  |
| Motorizzazioni  | Mancano ibrido e ibrido plug-in. Il plug-in richiede il modello a due fonti di energia, non un valore in più nell'elenco                                                                                                                                             |
| Manutenzione    | Niente registro, niente scadenze, niente incombenze: sul mezzo ci sono due sole date, senza storia e senza importo. `MaintenanceRecord` è nella tabella delle entità dal primo giorno e non esiste nel codice. È lo [Step 17](17-manutenzioni-scadenze.md), blocco 4 |
| Uso personale   | Nessuna area separata, nessun comparatore fra mezzi su uno stesso itinerario                                                                                                                                                                                         |
| Export          | Step 10 non iniziato: niente GPX, KML, CSV o PDF                                                                                                                                                                                                                     |

## Documenti di supporto

- [00-decisioni-tecniche.md](00-decisioni-tecniche.md) — scelte architetturali e perché
- [RIPRENDI-QUI.md](RIPRENDI-QUI.md) — punto di ripartenza per la sessione successiva
- [glossario.md](glossario.md) — terminologia di dominio usata nel codice
- [rischi-e-note.md](rischi-e-note.md) — rischi aperti, limiti API, domande da chiarire
- [../regole-codice.md](../regole-codice.md) — regole operative di codice
- [../../CLAUDE.md](../../CLAUDE.md) — convenzioni vincolanti e guardrail
