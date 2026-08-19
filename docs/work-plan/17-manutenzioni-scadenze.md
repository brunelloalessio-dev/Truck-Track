# Step 17 — Manutenzioni, scadenze e incombenze

> Stato: **[x] Completato — 30/30** · Taglia: **L** · Dipende da: 03 (flotta)
>
> **17A è chiuso** — il blocco 4, il 19 agosto 2026. **17B è chiuso** — il blocco 8, il 19 agosto 2026.
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md), [D21](00-decisioni-tecniche.md)):**
> **17A** registro, scadenze e incombenze → blocco 4, dopo il dettaglio tappa.
> **17B** i report della manutenzione → blocco 8, insieme agli altri report.

## Il punto

Un mezzo costa anche quando è fermo. Assicurazione, bollo, revisione, tagliandi, gomme, un guasto
che capita a marzo: sono le uscite che chi possiede un mezzo conosce a memoria e che l'applicazione
oggi **non registra da nessuna parte**. Il costo che sa calcolare è quello di un viaggio; il costo
di possedere il mezzo non lo vede.

E c'è la metà che vale di più, che non è la contabilità ma l'avviso: **sapere che cosa scade nelle
prossime settimane senza doverlo andare a cercare.** Una scadenza che si trova solo aprendo la
scheda giusta è una scadenza che si scopre in ritardo.

## Il criterio, che decide tutto il resto

Il committente non ha dato un elenco di scadenze, ha dato la regola che le seleziona
([D25](00-decisioni-tecniche.md)):

> **Entra nel registro ciò che condiziona la possibilità di usare o far circolare il mezzo.**

**Non è il possesso, è la circolazione**, ed è una differenza che sposta il perimetro in tutte e due
le direzioni. La revisione del camion entra, perché senza il mezzo non parte. **La patente e la CQC
di chi guida entrano**, per la stessa ragione applicata alla persona: un autista senza patente
valida ferma il mezzo esattamente come una revisione scaduta. Un contratto di fornitura non entra.
Un corso di formazione non entra, a meno che sia quello che tiene viva la CQC.

Il criterio decide da solo i casi futuri, ed è per questo che sta scritto qui al posto di una lista.

## Cosa esiste già, e perché non basta

| Pezzo                                         | Dove                             | Perché non basta                                                                                                                                                                                  |
| --------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Vehicle.revisionDue`, `Vehicle.insuranceDue` | `src/entities/types.ts`          | Due date sul mezzo, **senza storia e senza importo**. Il bollo non ha dove stare, un cambio gomme nemmeno. Quando la revisione viene fatta, la data va riscritta a mano e quella vecchia si perde |
| `Vehicle.driverName`                          | `src/entities/types.ts:44`       | **Una stringa libera.** È il pezzo che sembra sufficiente e non lo è: una patente non si può attaccare a un testo, e la stessa persona su tre mezzi sono tre stringhe da tenere allineate a mano  |
| `worstExpiry` e i suoi livelli                | `src/lib/expiry.ts` (traslocato) | La logica di stato — a posto, in scadenza, scaduta — **c'è già ed è giusta**: le manca il dato su cui girare. Si riusa e non si riscrive, ma **cambia casa**: vedi la casella dedicata            |
| Pastiglia di scadenza sulla scheda del mezzo  | `VehicleCard.tsx`                | Si vede solo aprendo la flotta, un mezzo alla volta                                                                                                                                               |
| `MaintenanceRecord`                           | **nessuna parte**                | È nella tabella delle entità di questo piano dal primo giorno e non è mai stato scritto                                                                                                           |

**Due caselle arrivano qui da altri step**, per non contare due volte lo stesso lavoro come impone
il criterio di [D14](00-decisioni-tecniche.md): «Registro interventi e scadenze» e «Avvisi: scadenze
in arrivo», che stavano nello [Step 04](04-cruscotto-mezzo.md). Lì resta la _scheda_ del mezzo, che
mostrerà lo storico; qui sta il modello che lo produce.

## Il modello: tre tabelle, un intestatario e una regola

- **`Driver` — chi guida.** Appartiene a una `Company` come tutto il resto. Nome, contatti, e niente
  che non serva: **non è una gestione del personale.** Turni, ore di guida, buste paga e assenze
  stanno fuori, per lo stesso criterio — non condizionano la circolazione del mezzo.
- **`MaintenanceRecord` — quello che è successo.** Intestatario, data, tipo, descrizione, importo,
  fornitore, e — **solo quando l'intestatario è un mezzo** — i chilometri al momento dell'intervento.
  Un movimento, che una volta scritto non cambia.
- **`MaintenanceSchedule` — quello che deve succedere.** Intestatario, tipo, prossima scadenza,
  cadenza, importo previsto. Una riga viva, che si sposta in avanti nel tempo.

### L'intestatario è di tre specie, e non è un dettaglio implementativo

Mezzo, persona, azienda. **Non** un `vehicleId` obbligatorio con due campi nullable accanto: sarebbe
la forma che invita a dimenticare le altre due specie in ogni query e in ogni filtro.

Il polimorfismo qui è corretto **anche se [D23](00-decisioni-tecniche.md) lo ha appena rifiutato per
il proprietario dei mezzi**, e la ragione va conosciuta o sembrerà un'incoerenza: D23 rifiuta perché
azienda e garage hanno la stessa identica struttura, e dove una forma sola descrive due casi le
specie sono una complicazione che non descrive niente. Mezzo, persona e azienda **non** hanno la
stessa struttura — targa e odometro da una parte, patente e CQC dall'altra, niente dei due per
l'azienda — e una forma sola richiederebbe campi vuoti su due terzi delle righe. La regola generale:
si unifica quando le specie hanno la stessa forma, si distingue quando non ce l'hanno.

**L'azienda come intestatario esiste, ma è stretta:** solo le documentazioni legate alla
circolazione. Non è una categoria di comodo dove far finire ciò che non si sa dove mettere.

### Chiudere una scadenza non è sempre «saldare»

La regola che lega le tabelle resta una: **chiudere una scadenza produce un movimento e sposta la
scadenza in avanti.** Pagata l'assicurazione, nasce un movimento con il suo importo e la scadenza va
all'anno dopo.

Ma **il verbo «saldare» era nato quando ogni scadenza era una spesa del mezzo**, e con il criterio
nuovo metà delle righe non si saldano: una patente si rinnova, una visita medica si fa. Il gesto
nell'interfaccia si chiama **«segna come fatta»**, e l'importo è **facoltativo** — una CQC rinnovata
è una scadenza chiusa anche senza uno scontrino.

**Due cose che il documento lasciava indovinare, e che sono state decise scrivendo il codice**
— registrate in [D32](00-decisioni-tecniche.md), perché cambiano la data che l'utente si ritrova in
archivio:

- **Da quale data si conta la cadenza successiva.** _Deciso: dalla **scadenza vecchia**._ Un bollo
  scaduto il 10 marzo e pagato il 25 scade comunque il 10 marzo dell'anno dopo — la cadenza descrive
  il documento, non il gesto. Con un recupero necessario: se la somma cade ancora nel passato si
  aggiunge un'altra cadenza, o si genererebbe una scadenza che nasce già scaduta.
- **Per le scadenze delle persone la data nuova non si calcola affatto.** _Fatto:_ il campo nasce
  **vuoto**, con scritto sotto che è la data che c'è sul documento rinnovato e non un calcolo. I
  **chilometri** invece si contano da adesso e non dalla scadenza vecchia, ed è un'asimmetria voluta:
  l'usura non recupera il ritardo, un adempimento sì.

### Le scadenze non sono tutte della stessa specie

| Specie                  | Esempio                           | Cosa serve                                                   |
| ----------------------- | --------------------------------- | ------------------------------------------------------------ |
| Ricorrente a tempo      | assicurazione, bollo, revisione   | una cadenza in mesi, o in giorni dove i mesi sono grossolani |
| Ricorrente a chilometri | tagliando ogni 30.000 km          | l'odometro del mezzo, che esiste già (`Vehicle.odometerKm`)  |
| Una volta sola          | un pagamento rateale, una pratica | nessuna cadenza: alla chiusura la riga si esaurisce          |

Le tre specie stanno nella stessa tabella con la cadenza opzionale. Quella a chilometri richiede un
dato che oggi nessuno aggiorna con regolarità: va **prevista nel modello e mostrata come stima**,
non come una data certa. E **vale solo se l'intestatario è un mezzo**: una persona non ha un
odometro, e l'azienda nemmeno — il form non deve offrire quella scelta dove non ha senso.

**Il limite dichiarato sul rimorchio** ([D24](00-decisioni-tecniche.md)): motrice e rimorchio sono
un veicolo solo, quindi se un rimorchio ha una revisione propria quella scadenza vive sul mezzo
combinato. È qui che si vede, ed è qui che va detto.

## 17A — Registro, scadenze e incombenze · blocco 4

### Modello e persistenza

- [x] `Driver`: tipo, schema Zod, tabella Dexie, indice per azienda. Vive in
      `src/entities/maintenance.ts` con le altre due, perché `types.ts` arrivava a 400 righe (H3)
- [x] `MaintenanceRecord` e `MaintenanceSchedule`: tipi, schemi Zod, tabelle Dexie con `version(2)`
      e `upgrade`. **Gli indici sono sull'intestatario** — coppia specie più identificativo — e per
      data; e ne serve **uno per azienda**, perché il riquadro delle incombenze legge su tutte
- [x] Migrazione di `revisionDue` e `insuranceDue`: diventano due `MaintenanceSchedule` e
      **spariscono da `Vehicle`** ([D23](00-decisioni-tecniche.md)). Sono 22 occorrenze su 11 file
- [x] **Conversione di `driverName` in `driverId`** ([D25](00-decisioni-tecniche.md)): nove punti nel
      codice più una fixture, **nessuno con logica dentro**. La regola di conversione va scritta e non
      indovinata: **i nomi uguali diventano la stessa persona, i nomi vuoti non generano nulla.**
      Verificato sul seed: gli otto mezzi hanno otto autisti tutti diversi, quindi oggi la
      deduplicazione non ha casi — il che rende la regola facile da scrivere adesso e facile da
      sbagliare quando i casi arriveranno
- [x] **`archivedAt` su `Vehicle`, `Depot` e `Place`** ([D26](00-decisioni-tecniche.md)), nella stessa
      migrazione. La casella vive nello [Step 02](02-modello-dati.md); qui si registra che viaggia con
      questa `version(2)` e non con un'altra
- [x] `expiry.ts` **cambia casa** — ora è `src/lib/expiry.ts`, e ha guadagnato un gemello per i
      chilometri (`odometerExpiryInfo`), perché una scadenza a odometro ha lo stesso stato in tre
      livelli ma non una data. La logica delle date non si è toccata: da `src/features/vehicles/` a un modulo condiviso. Le scadenze non
      sono più solo dei mezzi, e lasciarlo lì costringerebbe la zona manutenzione e il cruscotto a
      importare dalla cartella della flotta. La logica non si tocca, si sposta
- [x] Repository per le tre tabelle in `src/db/repositories.ts`, e hook di lettura in
      `src/app/data.ts`. La rubrica ha un'operazione che le altre non hanno: **cancellare una persona
      che le scadenze citano**, e per il motivo di [D26](00-decisioni-tecniche.md) si archivia
- [x] Backup ed esportazione: le tre tabelle nuove entrano in `BACKUP_TABLES` **e** in
      `backupDataSchema` — sono due elenchi distinti, e che coincidano lo sorveglia solo un test
- [x] **L'esportazione avvisa che il file contiene dati personali** degli autisti e va trattato come
      un documento riservato ([D25](00-decisioni-tecniche.md)). L'avviso sta **accanto al pulsante**,
      dove la decisione si prende, non in un testo che si legge una volta e si dimentica
- [x] Dati dimostrativi: interventi e scadenze plausibili sugli otto mesi già seminati, comprese
      alcune già scadute e almeno una intestata a una persona — uno stato che va visto pieno per
      essere giudicato

### La zona manutenzione

- [x] Rotta e voce di navigazione, per azienda come tutto il resto. Due voci, non una: «Manutenzioni»
      e «Autisti», accanto alla flotta e non fra le secondarie
- [x] Elenco unico delle voci, la più recente in cima, **con l'intestatario sempre visibile** — che
      per un mezzo è la targa e per una persona è il nome
- [x] Registrazione di una voce: tipo, importo **facoltativo**, e i chilometri **solo se
      l'intestatario è un mezzo**
- [x] Scadenze: crearle, modificarle, **segnarle come fatte** — è il gesto che genera il movimento
- [x] Vista per mezzo: aprendo un mezzo si vede la sua storia e le sue scadenze — è la scheda
      «Manutenzione» accanto a «Scheda tecnica» e «Viaggi»
- [x] **Vista per persona**, gemella della precedente. È l'unica schermata in cui la rubrica si
      giustifica davanti a chi la usa: senza, resta un'anagrafica senza scopo visibile

### Cercare e filtrare, che è metà del valore

- [x] Ricerca testuale su descrizione, fornitore, tipo **e nome della persona**
- [x] Filtri per intestatario, per tipo di voce, per intervallo di date e per stato. **Il valore
      predefinito si chiama «Tutte le aperte» e non «Tutti gli stati»**, perché lascia fuori le
      scadenze una-volta-sola già chiuse: un'etichetta che promette tutto e mostra una parte è il
      modo peggiore di filtrare, perché il vuoto non lascia traccia
- [x] **Filtro per specie di intestatario** — mezzi, persone, azienda. È quello che il criterio nuovo
      rende più utile di tutti, perché «che cosa scade fra le persone» è una domanda che si pone da
      sola e che nessun altro filtro sa esprimere
- [x] I filtri si combinano e restano scritti nell'indirizzo, **e anche quale delle due viste**:
      un valore predefinito **esce** dall'indirizzo invece di scriversi, così due viste uguali hanno
      lo stesso collegamento, così una vista utile si può salvare fra
      i preferiti e rimandare a qualcuno

### Le incombenze sul cruscotto

- [x] Riquadro «Incombenze» sul cruscotto: le scadenze entro **30 giorni** e tutte quelle già passate,
      in ordine di data, con l'intestatario e — **quando c'è** — l'importo previsto
- [x] **Si leggono su tutte le aziende, non solo su quella attiva.** Verificato a schermo: una
      scadenza di «Adriatica Trasporti» compare guardando «Brunello Logistica», con il nome
      dell'altra azienda scritto sotto.
      Una scadenza invisibile perché si
      stava guardando un'altra azienda è una scadenza che si scopre in ritardo, ed è esattamente il
      caso che questo riquadro esiste per evitare
- [x] Da lì si agisce: segnare come fatta e **aprire l'intestatario**. «Rimandare» non ha un
      pulsante proprio: è la modifica della scadenza, e un secondo gesto che fa la stessa cosa con
      un altro nome sarebbe un modo in più di ottenere lo stesso archivio — che è il mezzo, la
      persona o l'azienda. Un avviso che non porta a un gesto è solo un avviso in più
- [x] Il colore dice lo stato e nient'altro — scaduta, in scadenza, a posto — come impone
      [D12](00-decisioni-tecniche.md) e il guardrail S4
- [x] Quando non c'è niente in scadenza il riquadro lo dice, invece di sparire: sparendo, sembrerebbe
      rotto

## 17B — I report della manutenzione · blocco 8 · chiuso il 19 agosto 2026

- [x] Sezione manutenzione nei report: spesa per mezzo, per tipo e per mese —
      `src/services/maintenanceReports.ts` + `MaintenanceReportSection.tsx` e i suoi quattro
      sotto-pannelli
- [x] **Che fine fa la spesa che non appartiene a nessun mezzo — deciso in
      [D38](00-decisioni-tecniche.md) prima del codice: resta separata, non si ripartisce.**
      Ripartirla su un mezzo a caso produrrebbe un €/km più alto per un motivo che quel mezzo non ha
      causato — lo stesso principio di [D33](00-decisioni-tecniche.md) sul prezzo del carburante.
      `unattributedMaintenanceSpend` la tiene fuori da ogni totale per mezzo, e il report la mostra
      come nota separata
- [x] Costo di manutenzione al chilometro, per mezzo — `maintenanceCostPerKmByVehicle` riusa
      `actualCostPerKm`, già scritta dal blocco 6/7 per la scheda del mezzo, non la riscrive
- [x] Confronto fra il previsto delle scadenze e lo speso davvero — `scheduleVsActual`, per tipo di
      voce. **Limite dichiarato:** `expectedAmount` si legge oggi dallo schedule, che per le
      ricorrenti si sposta in avanti senza che il valore atteso venga necessariamente aggiornato
      alla chiusura; un record il cui schedule non ha più un `expectedAmount` finisce in `skipped`,
      mai contato come zero
- [x] Le serie usano i prezzi e le date **registrate**, non quelle di oggi — `maintenanceSpendByMonth`
      raggruppa su `record.date`, mai su `todayIso()`/`new Date()`

## Decisioni prese, e quella che resta

Le prime quattro sono state **decise dal committente** e registrate nell'ADR. Si entra nel blocco
senza domande aperte sul modello, ma il modello è più largo di com'era il 18 agosto.

1. **I due campi sul mezzo spariscono — sì**, con migrazione ([D23](00-decisioni-tecniche.md)). Due
   date sganciate dal registro tornerebbero a divergerne al primo intervento: si fa la revisione,
   nasce il movimento, e il campo sul mezzo resta indietro a mentire. **`expiry.ts` non si riscrive**,
   le cambia solo la provenienza delle date — e la casa.
2. **Il garage personale è un titolare come l'azienda** ([D23](00-decisioni-tecniche.md)). Il registro
   **non va progettato per due mondi**: ce n'è uno, e un garage possiede mezzi come qualsiasi altro.
3. **Le scadenze hanno un intestatario di tre specie, e nasce la rubrica degli autisti**
   ([D25](00-decisioni-tecniche.md)), con il criterio della circolazione a decidere che cosa entra.
4. **Mezzi, sedi e luoghi si archiviano invece di essere cancellati**
   ([D26](00-decisioni-tecniche.md)), e `archivedAt` viaggia su questa migrazione.
5. **Resta aperta, ed è del blocco 5: la manutenzione entra nel costo al chilometro?** Oggi `costPerKmExtra` è un valore
   scritto a mano che vuole dire «gomme, usura, manutenzione». Con le spese vere a disposizione, quel
   numero può diventare **calcolato**. È la ragione per cui questo step precede il modello dei costi
   ([D21](00-decisioni-tecniche.md)), ma la scelta fra «lo sostituisce» e «gli si affianca come
   confronto» spetta al blocco 5. **La domanda è cambiata di forma**: nel registro finiranno anche
   spese che al chilometro non stanno in nessun modo — una patente non si consuma guidando — quindi il
   blocco 5 non troverà «la spesa di manutenzione» ma un insieme da cui va prima estratta la parte che
   al mezzo appartiene.

## Definizione di completato

Si registra un tagliando su un mezzo con importo e chilometri, si crea la scadenza dell'assicurazione
e la si segna come fatta: nasce il movimento, la scadenza si sposta all'anno dopo, la spesa compare
nel totale del mezzo.

**Si registra la patente di un autista con la sua scadenza**, e quando manca poco compare fra le
incombenze accanto a quelle dei mezzi, senza che nessun mezzo sia coinvolto.

Una scadenza che cade fra tre settimane su **un'altra** azienda compare comunque sul cruscotto, e da
lì si arriva all'intestatario in un colpo solo.

**Si vende un mezzo:** sparisce dalla flotta attiva, la sua storia di manutenzione resta consultabile
e i totali dei mesi passati non cambiano.

## Note

**Il rischio di questo step è di diventare un gestionale di contabilità.** Non lo è, e il criterio
della circolazione è precisamente il confine che lo impedisce: non «tutte le spese e tutte le date»,
ma «ciò senza cui il mezzo si ferma». Fatture, IVA, scadenzari di pagamento e fornitori con
anagrafica propria stanno fuori, e se serviranno saranno un altro step con un altro nome.

**Il secondo rischio è nuovo, e tira nella direzione opposta.** Con le persone dentro, la deriva
possibile non è più la contabilità: è la gestione del personale. Lo stesso criterio la esclude —
turni, ore di guida, ferie e valutazioni non condizionano la circolazione — ma va detto, perché la
prima richiesta in quella direzione sembrerà piccola e ragionevole.

**Una conseguenza che questo step si porta dietro, ed è già decisa:** patente, CQC e visita medica
sono dati personali, e il backup esporta ogni tabella in chiaro. Restano nel backup — ometterle
renderebbe il file una copia infedele e il ripristino perderebbe le scadenze **in silenzio** — e
l'esportazione lo dice. Il ragionamento completo, e il limite oltre il quale la domanda si riapre,
stanno in [D25](00-decisioni-tecniche.md).

## Che cosa ha chiuso il blocco 4, il 19 agosto 2026

**17A per intero: 25 caselle su 25.** Il residuo dello step è tutto 17B, che è del blocco 8.

**La prima `version(2)` di Dexie della storia del progetto**, con quattro riscritture in una sola
migrazione perché toccano le stesse righe: `driverName` diventa `driverId` e nasce la rubrica, le due
date di scadenza lasciano il mezzo, `archivedAt` compare su mezzi sedi e luoghi, e `companyId` compare
su tappe e percorsi. Le decisioni stanno in `src/db/maintenanceMigration.ts` — puro, senza Dexie e
senza `Date.now()` — che l'`upgrade()` e il passo `2→3` del backup **condividono**: era la ragione per
cui quel modulo era stato previsto, e questo è il blocco in cui è servito davvero.

**Misurato nel browser su un archivio preparato apposta**, non dedotto dal codice. Un IndexedDB alla
`version(1)` costruito a mano con i casi che il seed non ha — due mezzi con lo **stesso** autista
scritto in due grafie, un mezzo senza autista, un mezzo con una sola delle due date — e poi le righe
risultanti lette direttamente in IndexedDB: le tre chiavi vecchie **sparite**, i due omonimi diventati
**una** persona sola, `driverId` **assente** e non `undefined` sul mezzo che non ne aveva uno,
`archivedAt: null` ovunque, `companyId` risalito dal viaggio. Il campione v1 congelato importato
dall'**interfaccia vera**, con lo stesso esito. L'esportazione riparte a `schemaVersion: 3` con
undici tabelle e senza la chiave di OpenRouteService.

**Un difetto trovato misurando, e non leggendo.** Il filtro sugli archiviati introdotto da questo
blocco aveva riportato dentro proprio il difetto che [D26](00-decisioni-tecniche.md) esiste per
togliere: con i report lasciati al valore predefinito, archiviare un mezzo toglieva **4.585 € e
6.808 km** da otto mesi di consuntivo già chiuso — mentre la conferma prometteva il contrario. La
regola che ne è uscita sta in [D32](00-decisioni-tecniche.md): _si filtra dove una cosa si sceglie,
non dove si conta._

**Un secondo difetto è emerso solo guardando lo schermo.** A 375 px la riga dell'elenco era
illeggibile — il nome del tipo ridotto a una lettera, «F», perché la pastiglia di stato e i tre
pulsanti (sotto `touch:` sempre visibili e larghi 44 px) si prendevano metà della riga. La struttura
ora va a capo come l'elenco dei viaggi di [D20](00-decisioni-tecniche.md).

**E un terzo, preesistente e fuori perimetro, segnalato dal committente mentre il blocco si
chiudeva:** nel dialogo del viaggio nuovo, «Da assegnare più avanti» **non si riusciva a
selezionare** — l'effetto che precompilava il mezzo dipendeva dal valore, e appena il campo si
svuotava ci riscriveva dentro il primo mezzo della flotta. Stessa causa di sempre: la stringa vuota
voleva dire due cose. Corretto, benché non appartenga a questo step.
