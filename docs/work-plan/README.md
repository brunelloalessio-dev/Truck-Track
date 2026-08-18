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
| `[~]` | In corso |
| `[x]` | Completato (DoD soddisfatto) |
| `[-]` | Rimandato / non necessario |

Taglie: **S** = mezza giornata · **M** = 1-2 giorni · **L** = 3-5 giorni · **XL** = oltre una settimana.

---

## Stato globale

### FASE A — Fondamenta

- [x] **Step 00 — [Decisioni tecniche](00-decisioni-tecniche.md)** · S · *Stack, provider, architettura*
- [~] **Step 01 — [Impalcatura progetto](01-fondamenta.md)** · M · *16/21* · *Vite + React + TS, Tailwind, routing, layout, i18n, qualità*
- [~] **Step 02 — [Modello dati e persistenza](02-modello-dati.md)** · M · *9/15* · *Entità, Zod, Dexie, repository, migrazioni, seed*

### FASE B — Anagrafiche

- [~] **Step 03 — [Company e flotta](03-company-flotta.md)** · L · *20/22* · *CRUD company, CRUD mezzi, tipi mezzo con icone, griglia flotta*
- [~] **Step 04 — [Cruscotto del mezzo](04-cruscotto-mezzo.md)** · M · *4/13* · *Scheda tecnica, consumi, scadenze, KPI, storico viaggi*

### FASE C — Mappe e percorsi

- [~] **Step 05 — [Mappa, ricerca luoghi, rubrica](05-mappa-geocoding.md)** · L · *13/18* · *MapLibre, geocoding ORS, cache, rubrica luoghi riutilizzabili*
- [~] **Step 06 — [Pianificazione percorso singolo mezzo](06-pianificazione-percorso.md)** · L · *14/21* · *Viaggio, tappe ordinabili, calcolo itinerario HGV, profilo veicolo*

### FASE D — Intelligenza

- [ ] **Step 07 — [Ottimizzazione multi-mezzo (VRP)](07-ottimizzazione-vrp.md)** · XL · *Matrice distanze, Clarke-Wright, 2-opt/Or-opt, vincoli tipo mezzo*
- [~] **Step 08 — [Costi, carburante e settings](08-costi-carburante.md)** · M · *12/22* · *Prezzo carburante, km/l per mezzo, pedaggi, costo autista, report viaggio*

### FASE E — Analisi e output

- [~] **Step 09 — [Report e grafici](09-report-grafici.md)** · L · *9/18* · *Storico mensile, costi, km, tappe più visitate, utilizzo flotta*
- [ ] **Step 10 — [Export e condivisione](10-export.md)** · M · *GPX, KML, GeoJSON, CSV, PDF foglio di viaggio, link navigatore*

### FASE F — Distribuzione

- [ ] **Step 11 — [Packaging Electron](11-electron.md)** · L · *App desktop Mac + Windows, file system, auto-update*
- [ ] **Step 12 — [Cloud, multiutente e login](12-cloud-login.md)** · XL · *API server, auth, sincronizzazione, ruoli*

### Da decidere

- [ ] **Step 13 — [Account, inviti e condivisione](13-account-e-condivisione.md)** · L · *Google e Apple, codici di invito, aziende condivise*
- [~] **Step 14 — [Libreria di componenti e identità visiva](14-libreria-componenti.md)** · L · *Lotti 0, 1 e 2 di 5* · *Radix dentro i wrapper esistenti, interfaccia monocromatica*
- [ ] **Step 15 — [Area personale e comparatore](15-area-personale.md)** · L · *Auto e moto proprie, quale conviene per un dato viaggio*
- [ ] **Step 16 — [Tablet e schermi piccoli](16-tablet-e-mobile.md)** · L · *Oggi a 375 px la mappa è larga 0 px*

---

## Ordine consigliato e dipendenze

```
00 ─> 01 ─> 02 ─┬─> 03 ─> 04 ────────────┐
                │                        │
                └─> 05 ─> 06 ─> 07 ─> 08 ─┴─> 09 ─> 10 ─> 11 ─> 12
```

Lo Step 08 (costi) dipende dai dati di percorso dello Step 06, ma la parte **Settings +
consumo per mezzo** si può anticipare durante lo Step 03 senza problemi.

Il primo momento in cui l'applicazione è **realmente utilizzabile** è la fine dello Step 06:
si possono creare company, mezzi, e pianificare un percorso reale. Gli step 07-10 sono
valore aggiunto incrementale.

---

## Stato attuale del codice

Esiste una **demo funzionante e collaudata**: aziende, flotta con icone per tipologia,
cruscotto del mezzo, pianificazione percorsi su mappa con ricerca indirizzi, calcolo costi
e sezione report, su otto mesi di dati dimostrativi.

I contatori accanto a ogni step dicono quanti punti sono chiusi. La demo è un punto di
partenza collaudabile, non uno step completato: quello che manca è spuntabile leggendo i
singoli file.

### Prossima cosa da fare

**Step 14 — [Libreria di componenti e identità visiva](14-libreria-componenti.md), Lotto 3.**
I Lotti 0 (difetti reali), 1 (ripittura monocromatica) e 2 (Radix sotto i wrapper) sono chiusi.
Le regole grafiche sono ora scritte in [CLAUDE.md](../../CLAUDE.md), con i guardrail S4, S5 e S6.
Ora tocca alle conferme: i 5 `window.confirm` coprono le azioni più distruttive dell'applicazione
e nessuna ha una gestione dell'errore.

Le due decisioni prese sono [D11](00-decisioni-tecniche.md) (Radix diretto, **non** la CLI di
shadcn/ui: rivede D06) e [D12](00-decisioni-tecniche.md) (interfaccia in bianco e nero, colore
riservato agli stati).

### Cosa manca nella demo, in sintesi

| Ambito | Non ancora fatto |
|---|---|
| Qualità | ESLint e Prettier non sono configurati. Vitest gira: 54 test sugli schemi di dominio, nessuno sulla UI |
| Validazione | Fatto: schemi Zod con 54 test, form mezzo su react-hook-form, import backup validato prima di scrivere |
| Tappe | I campi della tappa (carico, sosta, finestra oraria, mezzo richiesto) non sono modificabili dall'interfaccia |
| Riordino | Le tappe si spostano con le frecce, non con il trascinamento |
| Ottimizzazione | Le funzioni di ripartizione tra mezzi esistono in `src/services/optimizer.ts` ma non hanno interfaccia: lo Step 07 è tutto da fare |
| Depositi | Le sedi si creano solo nei dati dimostrativi, manca la gestione dall'interfaccia |
| Costi | Nessuno storico dei prezzi carburante, nessun consuntivo, nessun override manuale |
| Motorizzazioni | Mancano ibrido e ibrido plug-in; nessun contrassegno visivo per riconoscere la motorizzazione a colpo d'occhio |
| Schermi piccoli | A 375 px la pagina sborda di 113 px e nel pianificatore la mappa scompare del tutto |
| Uso personale | Nessuna area separata per i mezzi propri, nessun confronto fra mezzi su uno stesso itinerario |
| Export | Step 10 non iniziato: niente GPX, KML, CSV o PDF |

## Documenti di supporto

- [00-decisioni-tecniche.md](00-decisioni-tecniche.md) — scelte architetturali e perché
- [glossario.md](glossario.md) — terminologia di dominio usata nel codice
- [rischi-e-note.md](rischi-e-note.md) — rischi aperti, limiti API, domande da chiarire
- [../regole-codice.md](../regole-codice.md) — regole operative di codice
- [../../CLAUDE.md](../../CLAUDE.md) — convenzioni vincolanti e guardrail
