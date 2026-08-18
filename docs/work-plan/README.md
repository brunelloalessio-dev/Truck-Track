# Truck Track — Work Plan

Route planner per flotte aziendali: gestione company e mezzi, pianificazione percorsi su
mappa, ripartizione automatica delle tappe tra i veicoli, calcolo costi carburante e
reportistica storica.

Questo file è **l'indice e lo stato globale** del progetto. Ogni step ha un file dedicato
con task spuntabili e un criterio di completamento (DoD). Man mano che il lavoro avanza si
spuntano le caselle qui sotto e dentro il file dello step.

---

## Legenda stato

| Simbolo | Significato |
|---|---|
| `[ ]` | Da fare |
| `[~]` | A metà: qualcosa esiste, la casella come è scritta non è soddisfatta |
| `[x]` | Completato (DoD soddisfatto) |
| `[-]` | Rientrato: non si fa più, con il motivo scritto accanto |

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

| # | Blocco | Da quali step | Perché qui |
|---|---|---|---|
| **1** | **Pulizia e piano** ✅ | 01, 02, 14 | Chiuso il 18 agosto 2026. H4, ESLint, Prettier, campo morto, due difetti residui dello Step 14 |
| **2** | **Guscio responsive** | 16A | Prima di ogni schermata nuova, o le schermate nuove si costruiscono due volte |
| **3** | **Dettaglio tappa** | 06 | Senza carichi veri i vincoli del blocco 5 non possono mai mordere |
| **4** | **Modello dei costi** | 08, più la motorizzazione dello 03 | Il prezzo storicizzato e le due fonti di energia prima di chi li consuma |
| **5** | **Ripartizione fra i mezzi** | 07 | Ora i vincoli hanno dati e la funzione obiettivo può essere in euro davvero |
| **5 bis** | **Pianificatore responsive** | 16B | Dopo che 3 e 5 ne hanno fissato la forma |
| **6** | **Anagrafiche e cruscotti** | 03, 04, 05 residui | Sedi, scheda del mezzo, rubrica: lavoro ampio e senza dipendenze |
| **7** | **Report** | 09 | Su numeri ormai storicizzati dal blocco 4 |
| **8** | **Area personale** | 15 | Il proprietario esplicito nel modello dati |
| **9** | **Export** | 10, più l'esportazione dello 09 | CSV e PDF scritti una volta sola |
| **10** | **Desktop** | 11 | |
| **11** | **Cloud e account** | 12, 13 | Dopo il proprietario esplicito del blocco 8, altrimenti si migra due volte |

```
1 ─> 2 ─> 3 ─> 4 ─> 5 ─┬─> 5bis
                       ├─> 6 ─> 7
                       └─> 8 ─> 9 ─> 10 ─> 11
```

---

## Stato globale

### FASE A — Fondamenta

- [x] **Step 00 — [Decisioni tecniche](00-decisioni-tecniche.md)** · S · *Stack, provider, architettura*
- [~] **Step 01 — [Impalcatura progetto](01-fondamenta.md)** · M · *15/21, 4 a metà, 2 rientrati* · *blocco 6*
- [~] **Step 02 — [Modello dati e persistenza](02-modello-dati.md)** · M · *6/15, 6 a metà* · *blocchi 1, 3 e 6*

### FASE B — Anagrafiche

- [~] **Step 03 — [Company e flotta](03-company-flotta.md)** · L · *14/25, 7 a metà* · *blocco 6*
- [~] **Step 04 — [Cruscotto del mezzo](04-cruscotto-mezzo.md)** · M · *1/13, 6 a metà* · *blocco 6*

### FASE C — Mappe e percorsi

- [~] **Step 05 — [Mappa, ricerca luoghi, rubrica](05-mappa-geocoding.md)** · L · *9/20, 6 a metà* · *blocco 6*
- [~] **Step 06 — [Pianificazione percorso singolo mezzo](06-pianificazione-percorso.md)** · L · *10/21, 9 a metà* · *blocco 3*

### FASE D — Intelligenza

- [ ] **Step 07 — [Ottimizzazione multi-mezzo (VRP)](07-ottimizzazione-vrp.md)** · L · *0/23, 6 a metà* · *blocco 5*
- [~] **Step 08 — [Costi, carburante e settings](08-costi-carburante.md)** · L · *8/27, 5 a metà* · *blocco 4*

### FASE E — Analisi e output

- [~] **Step 09 — [Report e grafici](09-report-grafici.md)** · L · *7/18, 3 a metà* · *blocco 7*
- [ ] **Step 10 — [Export e condivisione](10-export.md)** · M · *0/15* · *blocco 9*

### FASE F — Distribuzione

- [ ] **Step 11 — [Packaging Electron](11-electron.md)** · L · *0/17* · *blocco 10*
- [ ] **Step 12 — [Cloud, multiutente e login](12-cloud-login.md)** · XL · *0/20* · *blocco 11*

### Trasversali

- [ ] **Step 13 — [Account, inviti e condivisione](13-account-e-condivisione.md)** · L · *0/12* · *blocco 11, dopo l'8*
- [x] **Step 14 — [Libreria di componenti e identità visiva](14-libreria-componenti.md)** · L · *34/34* · **chiuso**
- [ ] **Step 15 — [Area personale e comparatore](15-area-personale.md)** · L · *0/16, 1 a metà* · *blocco 8*
- [ ] **Step 16 — [Tablet e schermi piccoli](16-tablet-e-mobile.md)** · L · *0/10* · *16A → blocco 2 · 16B → blocco 5 bis*

---

## Prossima cosa da fare

**Blocco 2 — [Step 16A](16-tablet-e-mobile.md): il guscio responsive e le sue convenzioni.**

Non porta funzionalità, e si fa lo stesso adesso per una ragione sola: i blocchi 3, 4, 5 e 8
costruiscono schermate nuove — il dialogo di dettaglio tappa, lo storico dei prezzi, il pannello di
ripartizione, l'area personale — e oggi il progetto non ha convenzioni di impaginazione da far
ereditare a nessuna di esse. Sono 24 utility responsive su 137 file e 14 griglie a colonne fisse.
Ogni schermata costruita prima di queste convenzioni verrà costruita due volte.

Il pianificatore **non** fa parte del blocco 2: lo riscrivono i blocchi 3 e 5, e la sua versione per
schermo stretto (16B) viene dopo di loro.

---

## Stato attuale del codice, misurato

Esiste una demo funzionante e collaudata: aziende, flotta con icone per tipologia, cruscotto
del mezzo, pianificazione percorsi su mappa con ricerca indirizzi, calcolo costi e sezione
report, su otto mesi di dati dimostrativi.

| Misura | Valore, il 18 agosto 2026 |
|---|---|
| TypeScript in `src/` | 9.061 righe su 138 file |
| `npm run build` | verde |
| `npx vitest run` | 54 test verdi (41 sugli schemi, 13 sul backup) |
| `npm run lint` | esce con 0: 16 avvisi, zero errori |
| `npm run format:check` | pulito |
| Moduli di logica pura senza test | 662 righe, 29 funzioni esportate |
| Violazioni H1 (`any`, `@ts-ignore`) | **0** |
| Violazioni H2 (un componente per file) | **0** |
| Violazioni H3 (350 righe) | **0** — il file più lungo è `entities/schemas.test.ts` con 268 |
| Violazioni H4 (Dexie fuori da `src/db/`) | **1**: `src/app/data.ts`, con 17 dipendenti — era 3 |
| Utility responsive | 24, su 13 file dei 137 |
| Sbordo orizzontale a 375 px | 113 px; la mappa del pianificatore è larga 0 |

### Cosa manca, in sintesi

| Ambito | Non ancora fatto |
|---|---|
| Tappe | I campi della tappa non sono modificabili: `stopRepo.update` non ha un solo chiamante. Ogni tappa nasce a 0 kg e resta lì |
| Ottimizzazione | `assignStopsToVehicles` esiste, con i vincoli implementati, e ha **zero chiamanti**. La funzione obiettivo minimizza metri, non euro |
| Costi | Nessuno storico dei prezzi: i report rivalorizzano ogni viaggio passato al prezzo di oggi. Zero test sul calcolo costi |
| Depositi | Modello completo, `depotRepo` con zero chiamanti in scrittura: le sedi nascono solo dal seed |
| Schermi piccoli | A 375 px la pagina sborda di 113 px e la mappa scompare. A 768 px la mappa si riduce a 160 px |
| Motorizzazioni | Mancano ibrido e ibrido plug-in. Il plug-in richiede il modello a due fonti di energia, non un valore in più nell'elenco |
| Manutenzione | `MaintenanceRecord` è nella tabella delle entità di questo piano e non esiste nel codice |
| Uso personale | Nessuna area separata, nessun comparatore fra mezzi su uno stesso itinerario |
| Export | Step 10 non iniziato: niente GPX, KML, CSV o PDF |

## Documenti di supporto

- [00-decisioni-tecniche.md](00-decisioni-tecniche.md) — scelte architetturali e perché
- [RIPRENDI-QUI.md](RIPRENDI-QUI.md) — punto di ripartenza per la sessione successiva
- [glossario.md](glossario.md) — terminologia di dominio usata nel codice
- [rischi-e-note.md](rischi-e-note.md) — rischi aperti, limiti API, domande da chiarire
- [../regole-codice.md](../regole-codice.md) — regole operative di codice
- [../../CLAUDE.md](../../CLAUDE.md) — convenzioni vincolanti e guardrail
