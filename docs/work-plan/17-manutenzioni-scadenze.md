# Step 17 — Manutenzioni, scadenze e incombenze

> Stato: **[ ] Da fare — 0/22** · Taglia: **L** · Dipende da: 03 (flotta)
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md), [D21](00-decisioni-tecniche.md)):**
> **17A** registro, scadenze e incombenze → blocco 4, subito dopo il dettaglio tappa.
> **17B** i report della manutenzione → blocco 8, insieme agli altri report.

## Il punto

Un mezzo costa anche quando è fermo. Assicurazione, bollo, revisione, tagliandi, gomme, un guasto
che capita a marzo: sono le uscite che chi possiede un mezzo conosce a memoria e che
l'applicazione oggi **non registra da nessuna parte**. Il costo che sa calcolare è quello di un
viaggio; il costo di possedere il mezzo non lo vede.

E c'è la metà che vale di più, che non è la contabilità ma l'avviso: **sapere che cosa scade nelle
prossime settimane senza doverlo andare a cercare.** Una scadenza che si trova solo aprendo la
scheda del mezzo giusto è una scadenza che si scopre in ritardo.

## Cosa esiste già, e perché non basta

| Pezzo                                         | Dove                              | Perché non basta                                                                                                                                                                                  |
| --------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Vehicle.revisionDue`, `Vehicle.insuranceDue` | `src/entities/types.ts`           | Due date sul mezzo, **senza storia e senza importo**. Il bollo non ha dove stare, un cambio gomme nemmeno. Quando la revisione viene fatta, la data va riscritta a mano e quella vecchia si perde |
| `worstExpiry` e i suoi livelli                | `src/features/vehicles/expiry.ts` | La logica di stato — a posto, in scadenza, scaduta — **c'è già ed è giusta**: le manca il dato su cui girare. È il pezzo che si riusa, non si riscrive                                            |
| Pastiglia di scadenza sulla scheda del mezzo  | `VehicleCard.tsx`                 | Si vede solo aprendo la flotta, un mezzo alla volta                                                                                                                                               |
| `MaintenanceRecord`                           | **nessuna parte**                 | È nella tabella delle entità di questo piano dal primo giorno e non è mai stato scritto                                                                                                           |

**Due caselle arrivano qui da altri step**, per non contare due volte lo stesso lavoro come impone
il criterio di [D14](00-decisioni-tecniche.md): «Registro interventi e scadenze» e «Avvisi:
scadenze in arrivo», che stavano nello [Step 04](04-cruscotto-mezzo.md). Lì resta la _scheda_ del
mezzo, che mostrerà lo storico; qui sta il modello che lo produce.

## Il modello: due tabelle e una regola

- **`MaintenanceRecord` — quello che è successo.** Mezzo, data, tipo, descrizione, importo,
  chilometri al momento dell'intervento, fornitore. Un movimento, che una volta scritto non cambia.
- **`MaintenanceSchedule` — quello che deve succedere.** Mezzo, tipo, prossima scadenza, cadenza,
  importo previsto. Una riga viva, che si sposta in avanti nel tempo.

**La regola che le lega è una sola: saldare una scadenza produce un movimento e sposta la scadenza
in avanti di una cadenza.** Pagata l'assicurazione, nasce un movimento con il suo importo e la
scadenza va all'anno dopo. È tutto il meccanismo, ed è anche il motivo per cui le tabelle sono due
e non una: una scadenza è un fatto che si ripete, un movimento è un fatto avvenuto. Tenerli
insieme obbligherebbe a distinguere le righe «finte» — quelle future — da quelle vere, in ogni
somma e in ogni report.

### Le scadenze non sono tutte della stessa specie

| Specie                  | Esempio                           | Cosa serve                                                  |
| ----------------------- | --------------------------------- | ----------------------------------------------------------- |
| Ricorrente a tempo      | assicurazione, bollo, revisione   | una cadenza in mesi                                         |
| Ricorrente a chilometri | tagliando ogni 30.000 km          | l'odometro del mezzo, che esiste già (`Vehicle.odometerKm`) |
| Una volta sola          | un pagamento rateale, una pratica | nessuna cadenza: alla chiusura la riga si esaurisce         |

Le tre specie stanno nella stessa tabella con la cadenza opzionale. Quella a chilometri è l'unica
che richiede un dato che oggi nessuno aggiorna con regolarità: va **prevista nel modello e
mostrata come stima**, non come una data certa.

## 17A — Registro, scadenze e incombenze · blocco 4

### Modello e persistenza

- [ ] `MaintenanceRecord` e `MaintenanceSchedule`: tipi, schemi Zod, tabelle Dexie con `version(2)`
      e `upgrade`, indici per mezzo e per data
- [ ] Migrazione di `revisionDue` e `insuranceDue`: diventano due `MaintenanceSchedule` e
      **spariscono da `Vehicle`**. Sono ~20 punti nel codice fra tipi, schemi, seed, form e fixture:
      ogni settimana che passa ne guadagnano
- [ ] Repository in `src/db/repositories.ts`, e hook di lettura in `src/app/data.ts`
- [ ] Backup ed esportazione: le due tabelle nuove entrano in `backupSchema.ts`, con i test
- [ ] Dati dimostrativi: interventi e scadenze plausibili sugli otto mesi già seminati, comprese
      alcune già scadute — uno stato che va visto pieno per essere giudicato

### La zona manutenzione

- [ ] Rotta e voce di navigazione, per azienda come tutto il resto
- [ ] Elenco unico degli interventi, il più recente in cima, con il mezzo sempre visibile
- [ ] Registrazione di un intervento: ordinario o straordinario, con importo e chilometri
- [ ] Scadenze del mezzo: crearle, modificarle, **saldarle** — è il gesto che genera il movimento
- [ ] Vista per mezzo: aprendo un mezzo si vede la sua storia e le sue scadenze, non tutto il resto

### Cercare e filtrare, che è metà del valore

- [ ] Ricerca testuale su descrizione, fornitore e tipo
- [ ] Filtri per mezzo, per tipo di voce, per intervallo di date e per stato (da fare, fatto, scaduto)
- [ ] I filtri si combinano e restano scritti nell'indirizzo, così una vista utile si può salvare
      fra i preferiti e rimandare a qualcuno

### Le incombenze sul cruscotto

- [ ] Riquadro «Incombenze» sul cruscotto: le scadenze entro **30 giorni** e tutte quelle già
      passate, in ordine di data, con il mezzo e l'importo previsto
- [ ] **Si leggono su tutte le aziende, non solo su quella attiva.** Una scadenza invisibile perché
      si stava guardando un'altra azienda è una scadenza che si scopre in ritardo, ed è esattamente
      il caso che questo riquadro esiste per evitare
- [ ] Da lì si agisce: saldare, rimandare, aprire il mezzo. Un avviso che non porta a un gesto è
      solo un avviso in più
- [ ] Il colore dice lo stato e nient'altro — scaduta, in scadenza, a posto — come impone
      [D12](00-decisioni-tecniche.md) e il guardrail S4
- [ ] Quando non c'è niente in scadenza il riquadro lo dice, invece di sparire: sparendo,
      sembrerebbe rotto

## 17B — I report della manutenzione · blocco 8

- [ ] Sezione manutenzione nei report: spesa per mezzo, per tipo e per mese
- [ ] Costo di manutenzione al chilometro, per mezzo — il numero che dice quale mezzo sta
      diventando caro prima che lo dica il commercialista
- [ ] Confronto fra il previsto delle scadenze e lo speso davvero
- [ ] Le serie usano i prezzi e le date **registrate**, non quelle di oggi: è lo stesso difetto che
      il blocco 5 corregge sul carburante, e va evitato qui alla nascita invece che corretto dopo

## Decisioni prese, e quella che resta

Le prime due sono state **decise dal committente il 18 agosto 2026** e registrate in
[D23](00-decisioni-tecniche.md). Si entra nel blocco senza domande aperte sul modello.

1. **I due campi sul mezzo spariscono — sì**, con migrazione. `revisionDue` e `insuranceDue`
   diventano due `MaintenanceSchedule` e se ne vanno da `Vehicle`. Due date sganciate dal registro
   tornerebbero a divergere da esso al primo intervento: si fa la revisione, nasce il movimento, e
   il campo sul mezzo resta indietro a mentire. Il costo è una `version(2)` e una ventina di punti
   nel codice. **`expiry.ts` non si riscrive:** la sua logica di stato è giusta, le cambia solo la
   provenienza delle date.
2. **Il garage personale è un titolare come l'azienda** — «una cosa unica, alla fine hanno la stessa
   logica». Il proprietario polimorfo dello Step 15 è **cancellato**: `Company` resta l'unico
   titolare e prenderà un contrassegno di specie nel blocco 9, dove qualcuno lo legge. Per questo
   step non cambia nulla di quanto era già scritto — le incombenze si leggono su tutte le aziende —
   ma cambia qualcosa per chi lo scriverà: **il registro non va progettato per due mondi.** Ce n'è
   uno, e un garage è un titolare che possiede mezzi come qualsiasi altro.
3. **Resta aperta: la manutenzione entra nel costo al chilometro?** Oggi `costPerKmExtra` è un valore scritto a
   mano che vuole dire «gomme, usura, manutenzione». Con le spese vere a disposizione, quel numero
   può diventare **calcolato**. È la ragione per cui questo step precede il modello dei costi
   ([D21](00-decisioni-tecniche.md)), ma la scelta fra «lo sostituisce» e «gli si affianca come
   confronto» spetta al blocco 5.

## Definizione di completato

Si registra un tagliando su un mezzo con importo e chilometri, si crea la scadenza
dell'assicurazione e la si salda: nasce il movimento, la scadenza si sposta all'anno dopo, la
spesa compare nel totale del mezzo. Una scadenza che cade fra tre settimane su **un'altra** azienda
compare comunque sul cruscotto, e da lì si arriva al mezzo in un colpo solo.

## Note

**Il rischio di questo step è di diventare un gestionale di contabilità.** Non lo è: la domanda a
cui deve rispondere è «che cosa devo fare, e questo mezzo quanto mi sta costando», non «tieni la
prima nota». Fatture, IVA, scadenzari di pagamento e fornitori con anagrafica propria stanno fuori,
e se serviranno saranno un altro step con un altro nome.
