# Riprendi qui

Punto di ripartenza per una nuova sessione. Va aggiornato alla fine di ogni sessione di
lavoro, così la successiva non deve ricostruire il contesto.

**Ultimo aggiornamento:** 19 agosto 2026 · **Blocco 4 chiuso** (manutenzioni e scadenze) · **un ADR
nuovo, [D32](00-decisioni-tecniche.md)**

---

## Dove siamo

Demo funzionante e verificata nel browser, su `https://github.com/brunelloalessio-dev/Truck-Track`,
ramo `main`. Aziende, flotta, cruscotto del mezzo, pianificazione percorsi su mappa con ricerca
indirizzi, ottimizzazione dell'ordine delle tappe, calcolo costi, report su otto mesi di dati
dimostrativi, backup JSON. Si usa anche su telefono e su tablet, salvo il pianificatore, che è
deliberatamente rimasto indietro e ha il suo motivo.

**Da oggi il mezzo costa anche quando è fermo, e qualcuno lo guida.** Il blocco 4 ha aperto la
**prima `version(2)` di Dexie della storia del progetto**: le due date di scadenza hanno lasciato il
mezzo per diventare righe di un registro con storia, importo e cadenza; `driverName` è diventato
`driverId` ed è nata la rubrica; mezzi, sedi e luoghi si **archiviano** invece di sparire.

Il perimetro è quello di [D25](00-decisioni-tecniche.md), non «la manutenzione del mezzo»: entra
tutto ciò che condiziona la circolazione, **patente, CQC, carta tachigrafica e visita medica di chi
guida comprese**. È il motivo per cui l'intestatario è di tre specie — mezzo, persona, azienda — e
per cui il cruscotto mostra una patente scaduta accanto a una revisione scaduta.

L'avanzamento puntuale è in [README.md](README.md), la sequenza di lavoro pure.

| Comando                | Esito, il 19 agosto 2026                                                                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run build`        | verde                                                                                                                                                                                |
| `npx vitest run`       | **154 test verdi su 9 file** — erano 120 su 7                                                                                                                                        |
| `npm run lint`         | esce con 0 — 16 avvisi, errori nessuno                                                                                                                                               |
| `npm run format:check` | verde                                                                                                                                                                                |
| Verifica nel browser   | `upgrade()` su un archivio v1 costruito a mano, backup v1 importato dall'interfaccia, «segna come fatta» su un mezzo e su una persona, archiviazione misurata sui totali, tre soglie |

## La prossima cosa da fare

**Blocco 5 — [Step 08](08-costi-carburante.md), il modello dei costi.** Il prompt pronto da incollare
è in fondo a questo documento.

È il blocco che smette di far mentire i report sul passato: oggi ogni viaggio di otto mesi fa viene
rivalorizzato al prezzo del gasolio di **oggi**, quindi un rincaro alla pompa riscrive all'indietro
il costo di viaggi già chiusi.

**Arriva con una domanda aperta che il blocco 4 gli lascia**, e va posta al committente invece che
decisa dall'implementazione: il registro ora contiene anche spese che al chilometro non stanno in
nessun modo — una patente non si consuma guidando.

## Che cosa ha chiuso il blocco 4

Tutto 17A — **25 caselle su 25** — più due dello [Step 02](02-modello-dati.md), due dello
[Step 03](03-company-flotta.md) e una mezza dello [Step 06](06-pianificazione-percorso.md). Le
scelte stanno in [D32](00-decisioni-tecniche.md); qui il senso.

- **La prima `version(2)` di Dexie**, con quattro riscritture in una perché toccano le stesse righe:
  la rubrica, le due scadenze che lasciano il mezzo, `archivedAt` su mezzi sedi e luoghi, `companyId`
  su tappe e percorsi. Le decisioni vivono in `src/db/maintenanceMigration.ts` — puro, senza Dexie e
  senza `Date.now()` — che l'`upgrade()` e il passo `2→3` del backup **condividono**: era la ragione
  per cui quel modulo era stato previsto, e questo è il blocco in cui è servito.
- **L'intestatario di tre specie**, con il criterio di [D25](00-decisioni-tecniche.md) scritto nel
  catalogo dei tipi invece che ricordato: un tipo dichiara a quali specie si può attribuire, e il
  form, i filtri e la validazione leggono tutti di lì. Cambiando specie da «Mezzo» a «Persona» il
  campo dei chilometri **sparisce** e i tipi passano da revisione e bollo a patente e CQC.
- **Il riquadro delle incombenze legge su tutte le aziende**, ed è la parte che vale di più: una
  scadenza di un'altra azienda compare comunque, con il nome dell'azienda scritto sotto.
- **`companyId` su `Stop` e `VehicleRoute`** toglie a `useCompanyStops` e `useCompanyRoutes` la
  lettura delle tabelle intere di **tutte** le aziende — su `routes` ogni riga si trascinava dietro
  la geometria del percorso.

### Tre difetti trovati misurando, e nessuno dei tre leggendo il codice

1. **Il filtro sugli archiviati aveva riportato dentro il difetto che [D26](00-decisioni-tecniche.md)
   esiste per togliere.** Con i report al valore predefinito, archiviare un mezzo toglieva **4.585 €
   e 6.808 km** da otto mesi di consuntivo già chiuso, mentre la conferma prometteva il contrario. La
   regola che ne è uscita: _si filtra dove una cosa si sceglie, non dove si conta._
2. **A 375 px la riga dell'elenco era illeggibile** — il nome del tipo ridotto a una lettera, «F»,
   perché la pastiglia di stato e i tre pulsanti (sotto `touch:` sempre visibili, 44 px l'uno) si
   prendevano metà riga. Ora va a capo come l'elenco viaggi di [D20](00-decisioni-tecniche.md).
3. **«Da assegnare più avanti» non si riusciva a scegliere** nel dialogo del viaggio nuovo —
   segnalato dal committente mentre il blocco si chiudeva, preesistente e fuori perimetro, corretto
   comunque. L'effetto che precompilava il mezzo dipendeva dal valore, e appena il campo si svuotava
   ci riscriveva dentro il primo mezzo della flotta.

---

## Storia: che cosa ha chiuso il blocco 3

Quattro caselle dello [Step 06](06-pianificazione-percorso.md), una dello
[Step 03](03-company-flotta.md) e due dello [Step 02](02-modello-dati.md). Le scelte stanno in
[D31](00-decisioni-tecniche.md); qui il senso.

- **`StopDetailDialog` è il primo chiamante di `stopRepo.update`.** Carico in kg, m³ e **bancali**,
  tempo di sosta, finestra oraria, priorità, tipologia di mezzo richiesta, note.
- **I bancali di [D24](00-decisioni-tecniche.md) esistono su entrambi i lati**, `Stop.demandPallets`
  e `Vehicle.capacityPallets`, **opzionali**. Il vincolo che li confronta resta al blocco 6, con il
  terzo canale di `AssignmentResult`. I dati dimostrativi li dichiarano su **una sola** delle due
  aziende, apposta: con un caso solo la regola dei due lati non si vedrebbe.
- **`tripRepo.duplicate` ha un pulsante**, nell'intestazione del pianificatore. Le sue due scritture
  sono ora in transazione: finché non aveva chiamanti, un fallimento a metà non lo vedeva nessuno.
- **La catena di innalzamento del file di backup esiste**, `src/db/backupUpgrades.ts`, pura e senza
  Dexie, e gira **prima** di `safeParse`. Con lei il campione congelato
  `src/db/backup-v1.fixture.json`, catturato mentre v1 è ancora la forma in circolazione.
- **Il commento su `assignStopsToVehicles`**: il controllo di capacità cumulativo **è corretto**,
  perché una tappa non è un ritiro, e non va «aggiustato».

**Tre decisioni che vale la pena conoscere prima di toccare qualcosa** — per esteso in D31:

1. **Dexie è rimasta alla `version(1)`.** I quattro campi nuovi non sono indicizzati, quindi non c'è
   niente da migrare, e una `version(2)` per nulla farebbe partire una transazione di cambio versione
   in ogni browser esistente. La **versione del file** invece è andata a 2, e `SCHEMA_VERSION` si
   chiama ora `BACKUP_SCHEMA_VERSION` proprio per non far confondere i due numeri. **Da oggi
   divergono, ed è corretto: riallinearli sembra una correzione e non lo è.**
2. **Il passo `v1→v2` della catena non fa niente, ma esiste.** Senza uno step dichiarato la catena
   non distinguerebbe «versione conosciuta e a posto» da «versione ignota», e il primo passo vero
   verrebbe scritto dal blocco 4 nel momento in cui serve davvero. Un buco nel registro **solleva**,
   e c'è un test che lo verifica.
3. **L'assenza di `priority` _è_ la priorità normale**, e non si scrive mai `'normal'` in archivio:
   «normale» ha una rappresentazione sola. Ne segue che una cancellazione si scrive con `undefined`
   **esplicito** — `Table.update` di Dexie tratta `undefined` come cancellazione della chiave, mentre
   una chiave omessa non è un'istruzione e lascerebbe lì il valore precedente.

**Due cose trovate solo misurando**, che è il motivo per cui si misura:

1. **La notifica della duplicazione diceva il falso.** Prometteva «il mezzo è da assegnare», e il
   viaggio copiato **tiene** il proprio mezzo: ad azzerarsi è l'assegnazione delle singole tappe. È
   stato corretto il messaggio, non il comportamento — tenere il mezzo è la cosa giusta per una
   consegna che si ripete.
2. **Un terzo sbordo orizzontale preesistente**, censito nello [Step 16](16-tablet-e-mobile.md): a
   375 px la notifica di Sonner dipinge 16 px fuori dallo schermo, perché si dà una larghezza propria
   di 375 px più 16 di margine. Non è del blocco 3 e non è stato toccato: il rimedio è una riga in
   `AppToaster.tsx` ma tocca **tutte** le notifiche, quindi va deciso come gli altri due.

## La domanda del committente sul percorso che segue le strade

Posta il 19 agosto 2026 a blocco 3 chiuso, e la risposta misurata è **sì, è già costruito**:
`calculateRoute` interroga OpenRouteService e passa al profilo `driving-hgv` i vincoli veri del mezzo.
**Serve la chiave gratuita**, in Impostazioni → «Servizio di calcolo itinerari»; senza, la linea retta
è il ripiego dichiarato di `src/services/routing.ts`.

**Tre cose però mancano davvero, e sono diventate caselle** dello
[Step 06](06-pianificazione-percorso.md): la pastiglia «Stima» del pianificatore non porta alla
chiave, il ripiego appiattisce cause che vogliono risposte diverse — «per questo mezzo non esiste un
itinerario» è informazione di dominio, non un guasto — e **chi inserisce la chiave non riottiene i
percorsi già salvati**, perché `isStale` guarda solo le tappe. Su un viaggio singolo basta premere
«Calcola itinerario»; sullo storico serve un ricalcolo di massa, che costa quota ed è blocco 6.

**Una quarta cosa è stata chiusa dal blocco 4:** le **tratte** che il client di routing calcolava e
poi buttava. `VehicleRoute.legs` esiste, `routeRepo.save` lo scrive, e ogni percorso calcolato da
oggi le conserva. Al riepilogo per tratta resta il solo componente — e nessuna migrazione davanti,
perché quella premessa era sbagliata: vedi [D32](00-decisioni-tecniche.md).

## Cose da sapere prima di toccare il codice

- **Regole vincolanti:** `CLAUDE.md` alla radice. Un componente per file, massimo 350 righe, niente
  `any`, la UI non importa mai Dexie direttamente, ogni chiamata esterna passa da
  `src/services/cache.ts`, due sole soglie responsive (`tablet:`, `desktop:`) più `touch:`.
- **Nuovo da oggi:**
  1. **Si filtra dove una cosa si sceglie, non dove si conta.** Gli hook che leggono anagrafiche
     archiviabili nascondono gli archiviati per impostazione predefinita; report, riepiloghi,
     registro e conteggi chiedono `includeArchived: true`. Non è stile: al valore predefinito,
     archiviare un mezzo toglieva 4.585 € da otto mesi di consuntivo. [D32](00-decisioni-tecniche.md).
  2. **Un menu di scelta tiene dentro il valore già selezionato anche se archiviato**, o cade sul
     vuoto e lo scrive in archivio al primo salvataggio. La regola è `src/lib/archivable.ts`.
  3. **Le decisioni di una migrazione stanno in funzioni pure**, condivise fra l'`upgrade()` di Dexie
     e il passo del backup: `src/db/maintenanceMigration.ts` è il modello da seguire. Due copie
     divergono al primo campo, e a scoprirlo è chi reimporta un backup.
  4. **Un tipo nuovo di voce del registro dichiara a quali specie di intestatario appartiene**, in
     `src/entities/maintenanceTypes.ts`. Non è una regola di form: decide form, filtri e validazione
     insieme, e un controllo di compilazione impedisce di aggiungerne uno senza descriverlo.
- **Restano vive dal blocco 3:**
  1. **La versione del file di backup e quella di Dexie sono due numeri diversi**, e da oggi sono
     **2 e 3**. Chi aggiunge una tabella al backup aggiunge un passo alla catena in
     `src/db/backupUpgrades.ts`, e c'è un test che diventa rosso se se ne dimentica. Chi cambia gli
     **indici** tocca `db.version(n)`, che è un'altra cosa. [D31](00-decisioni-tecniche.md).
  2. **Per cancellare un campo si passa `undefined` esplicito** a `Table.update`, non si omette la
     chiave. In **creazione** invece `undefined` non cancella niente: lascia solo una chiave ambigua,
     e i repository della manutenzione la tolgono.
  3. **`clock()` e `parseClock()`** di `src/lib/format.ts` sono le due metà della conversione fra
     "HH:MM" e i minuti dalla mezzanotte. Non se ne scrive una terza dentro un componente.
- **Le due regole del blocco 2 bis restano vive:**
  1. **Ciò che non deve finire nel backup non sta nelle tabelle Dexie**, ma dietro
     `src/lib/localValue.ts`.
  2. **Un errore che l'utente deve vedere passa da `showError`**, e le scritture che partono senza
     essere attese si chiudono con `.catch(reportFailure('…'))`. Esiste un gestore di
     `unhandledrejection`: una promessa rifiutata e dimenticata diventa una notifica generica in
     faccia all'utente, che è peggio di un messaggio scritto bene.
- **La chiave OpenRouteService è opzionale** e **non vive in `Settings`**: si legge con
  `useOrsApiKey()` e si ripulisce con `apiKeyForRequests()`. Senza chiave l'applicazione stima le
  distanze in linea d'aria e usa Nominatim.
- **Si scrive prima il telefono.** La classe senza prefisso è il caso stretto; `tablet:` e
  `desktop:` allargano.
- **Un campo o un pulsante non dichiara la propria altezza:** la prende da `CONTROL_CLASS` o da
  `Button`. Le righe di elenco e di navigazione stanno a `h-9` e non sono controlli — è
  [D30](00-decisioni-tecniche.md).
- **Niente memoria dell'agente su questo progetto.** Tutto ciò che deve sopravvivere alla sessione va
  scritto in un file Markdown nel repository.
- **MapLibre è bloccato alla 5.24**, non aggiornare alla 6: vedi [D10](00-decisioni-tecniche.md).
- **Se qualcosa sembra non muoversi o non reagire nel browser automatico**, leggi
  [D13](00-decisioni-tecniche.md) prima di sospettare il codice. Se ne è aggiunta una **sesta**
  conseguenza il 19 agosto: **il menu a tendina di un `<select>` nativo non si apre**, quindi una
  scelta si verifica impostando il valore e lasciando partire l'evento, non cliccando.
- **La porta del server di sviluppo si può imporre con `PORT`**, e `.claude/launch.json` ha
  `autoPort`. Serve quando due sessioni girano insieme sulla stessa cartella: senza, la seconda non
  ha una porta libera e non può verificare niente nel browser.
- **Prettier è configurato sui numeri del progetto**, non sui valori predefiniti. Non rilanciare la
  riformattazione globale e non cambiare le impostazioni senza rileggere
  [D17](00-decisioni-tecniche.md).

## Debiti tecnici aperti, in ordine di urgenza

I primi due della lista precedente sono chiusi dal blocco 4: **mezzi, sedi e luoghi si archiviano**
invece di sparire, e **il registro di manutenzione esiste** con la rubrica degli autisti che le
scadenze delle persone richiedevano.

1. **I report rivalorizzano il passato al prezzo di oggi.** Un rincaro alla pompa riscrive
   all'indietro il costo di viaggi già chiusi. È il **blocco 5**, ed è la ragione per cui viene ora.
2. **`assignStopsToVehicles` ha zero chiamanti**, il vincolo dei bancali non è implementato e manca
   il terzo canale di `AssignmentResult` — blocco 6, [D24](00-decisioni-tecniche.md). La funzione
   obiettivo minimizza metri, non euro.
3. **Il pianificatore su schermo stretto**: a 375 px la mappa è larga 0 px, a 768 px si riduce a 160.
   È lo Step 16B, blocco 6 bis. Fuori da lì lo sbordo è a zero.
4. **Chi inserisce la chiave di OpenRouteService non riottiene i percorsi già stimati**, quindi lo
   storico resta in linea d'aria e con lui ogni costo che ci poggia sopra — Step 06, blocco 6.
5. **Il `set-state-in-effect` dei dialoghi**: sette componenti riempiono lo stato del form dentro un
   effetto all'apertura, e il linter lo segnala su tutti. È uno schema solo e coerente, non sette
   difetti diversi; se un giorno si cambia, si cambia in blocco — la strada è rimontare il dialogo
   con `key` invece di riempirlo.
6. **`src/app/data.ts` interroga Dexie direttamente** in tredici punti: è la violazione H4 censita da
   [D15](00-decisioni-tecniche.md). I dodici hook aggiunti dal blocco 4 passano dai repository e non
   ne hanno aggiunte.
7. **Tre sbordi orizzontali preesistenti**, tutti con lo stesso profilo: `CardHeader` per due,
   `AppToaster` per il terzo. Step 16.

## Decisioni prese

**Il 18 agosto**, in [D23](00-decisioni-tecniche.md): le due scadenze spariscono da `Vehicle` con
migrazione; il garage personale è un titolare come l'azienda, e il proprietario polimorfo dello
Step 15 è cancellato.

**Il 19 agosto, nove decisioni del committente** in [D24](00-decisioni-tecniche.md),
[D25](00-decisioni-tecniche.md), [D26](00-decisioni-tecniche.md) e
[D27](00-decisioni-tecniche.md). In sintesi:

- **Il carico** (D24): i bancali si contano come terza dimensione **opzionale** — **fatti dal blocco
  3** — e il vincolo si applica solo quando entrambi i lati hanno il dato; il ritiro non si modella,
  da cui il controllo di capacità cumulativo **è corretto**, e ora il codice lo dice; motrice e
  rimorchio sono un mezzo solo. Una tappa con bancali su un mezzo che non li dichiara **si assegna e
  si segnala**, e `AssignmentResult` prende un terzo canale — quello è blocco 6.
- **Le scadenze** (D25): entra nel registro tutto ciò che condiziona la possibilità di far circolare
  il mezzo, **patente e CQC di chi guida comprese**; le scadenze prendono un intestatario di tre
  specie, e nasce una rubrica minima degli autisti — `Vehicle.driverName` diventa `driverId`.
- **L'archiviazione** (D26): mezzi, sedi e luoghi si archiviano con `archivedAt`, non si cancellano
  quando lo storico li cita.
- **Il futuro del database** (D27): non si sceglie. **Electron non si anticipa.** I dati personali
  restano nel backup e l'esportazione lo dichiara.

**Il 19 agosto, una decisione in più del committente**, presa prima che il blocco 4 cominciasse:
sulle **tratte (`legs`)** e sul motivo del ripiego di `VehicleRoute` — vedi
[D32](00-decisioni-tecniche.md). `legs` è entrato, il motivo del ripiego no, e lungo la strada è stata
**corretta la premessa** con cui la domanda era stata posta: nessuno dei due richiedeva una
migrazione dedicata.

**A valle dei blocchi**, in [D28](00-decisioni-tecniche.md), [D29](00-decisioni-tecniche.md),
[D30](00-decisioni-tecniche.md), [D31](00-decisioni-tecniche.md) e
[D32](00-decisioni-tecniche.md): le scelte di implementazione con i loro limiti dichiarati. D31 è del
blocco 3 e riguarda le due versioni e la catena; **D32 è del blocco 4**: la regola della cadenza, la
data che per le persone si chiede invece di calcolarsi, il filtro sugli archiviati, e l'odometro in
chilometri come eccezione dichiarata a S1.

## Decisioni che aspettano ancora il committente

- **La domanda di [D27](00-decisioni-tecniche.md), che è la più importante di tutte:** _chi installa
  il programma e chi lo apre da un link devono vedere gli stessi dati?_ Da lì dipendono Electron,
  SQLite, la copia remota e lo Step 12.
- **Step 13:** se e quando introdurre account e aziende condivise. La raccomandazione era Supabase, e
  va **riletta contro i vincoli di D27** invece che presa com'è.
- **Step 15:** le voci di costo attive su un viaggio personale, e il profilo di percorso per i
  motocicli.
- **Step 17, e arriva al blocco 5 aperta:** se la manutenzione registrata **sostituisce**
  `costPerKmExtra` o gli si affianca come confronto. **La domanda è cambiata di forma con il blocco
  4**: nel registro ci sono anche patenti, CQC e visite mediche, che al chilometro non stanno in
  nessun modo — quindi il blocco 5 non troverà «la spesa di manutenzione» ma un insieme da cui va
  prima estratta la parte che al mezzo appartiene.
- **Step 06:** il **motivo del ripiego** su `VehicleRoute` resta da fare, ma non è più una domanda di
  migrazione — è una casella di implementazione, e la sua parte difficile è distinguere le cause
  dentro `calculateRoute`. La domanda sulle tratte è **chiusa**: `legs` è entrato con il blocco 4.
- **Step 06:** se il riordino delle tappe a trascinamento serva davvero. La domanda è più tiepida di
  ieri: il riordino a frecce funziona, è accessibile da tastiera, e ora che la tappa ha una scheda
  propria il trascinamento è meno centrale di quanto sembrasse.
- **Step 16:** i **tre** sbordi preesistenti hanno tutti lo stesso profilo — un rimedio semplice su un
  componente condiviso. `CardHeader` per due, `AppToaster` per il terzo. Vanno decisi insieme.

## C'è un documento di proposte non ancora valutate

[proposte-da-valutare.md](proposte-da-valutare.md) contiene **cinquanta voci** prodotte da
un'analisi multiagente il 19 agosto, verificate contro il codice, con l'evidenza `file:riga` per
ciascuna. **Non sono piano**: sono materiale da cui il committente sceglie. Il blocco 2 bis ne ha
chiuse sei — 1, 8, 9, 10, 32, 33 — e metà della 31; il **blocco 3** ne ha chiuse altre tre — la 3, la
4 e la 5; il **blocco 4** le voci **6 e 7**, che avevano una finestra che si è chiusa con lui. Restano segnate «chiusa» in elenco invece di sparire, perché il numero è l'identificativo
con cui le sezioni si citano a vicenda.

Chi apre una sessione nuova non deve leggerlo tutto: serve quando ci si chiede «questa cosa l'ha già
notata qualcuno?».

---

---

## Prompt per la prossima sessione

Da incollare così com'è in una sessione nuova.

---

Progetto Truck Track. Oggi si fa il blocco 5 della sequenza, e solo quello: il modello dei costi,
dallo Step 08. Lavora fino in fondo senza chiedermi il permesso a ogni passo: fermati solo se una
decisione cambia davvero il prodotto.

## Leggi prima

CLAUDE.md alla radice (guardrail H1-H6 e S1-S6, regole grafiche, soglie di revisione multiagente),
docs/work-plan/README.md per la sequenza, e nell'ordine:

- docs/work-plan/08-costi-carburante.md — sono le caselle. Le sezioni «Impostazioni globali»,
  «Motore di calcolo» e «Riepilogo costi» sono tue; guarda il contatore prima di fidarti dei segni
- D21 in docs/work-plan/00-decisioni-tecniche.md — perché la manutenzione veniva PRIMA di questo
  blocco, e che cosa quel blocco ti lascia in mano
- D32 — le decisioni del blocco 4. Ti riguardano tre cose: la regola «si filtra dove una cosa si
  sceglie, non dove si conta», l'odometro in chilometri come eccezione dichiarata a S1, e il fatto
  che `legs` su VehicleRoute ora esiste e viene scritto
- D31 — la versione del FILE di backup (3) e quella di Dexie (2) sono DUE NUMERI DIVERSI e
  divergono. Leggilo prima di toccare db.ts, o riallineerai due cose che non vanno riallineate
- docs/work-plan/02-modello-dati.md, la sezione «Che cosa NON entra»: `updatedAt` su tutte le entità
  e la separazione di `Settings` sono stati valutati per la migrazione del blocco 4 e SPOSTATI QUI.
  La separazione di `Settings` risolve un difetto che morde in questo blocco — è il TUO elenco

## Perché questo blocco viene ora

I report **rivalorizzano il passato al prezzo di oggi**: un rincaro alla pompa riscrive all'indietro
il costo di viaggi chiusi mesi fa. È lo stesso difetto che D26 ha appena tolto sui mezzi archiviati,
in un'altra forma — numeri già consuntivati che cambiano da soli, senza che nessuno lo segnali. E il
blocco 6 sta per far diventare la funzione obiettivo dell'ottimizzatore un valore in euro: senza un
costo che sia vero, ottimizzerebbe su un numero sbagliato.

## Due cose che il blocco 4 ti lascia, e una domanda da porre al committente

1. **Esistono spese non chilometriche, e da oggi sono in archivio.** Il registro di manutenzione
   contiene assicurazioni, bolli, revisioni, tagliandi, gomme — e anche patenti, CQC, carte
   tachigrafiche e visite mediche, che al chilometro non stanno in nessun modo: una patente non si
   consuma guidando. Le tabelle sono `maintenanceRecords` e `maintenanceSchedules`, e ogni riga ha
   un **intestatario di tre specie** (mezzo, persona, azienda).

2. **LA DOMANDA ARRIVA QUI APERTA, E VA POSTA AL COMMITTENTE — non decisa dall'implementazione.**
   `costPerKmExtra` è oggi un valore scritto a mano che vuol dire «gomme, usura, manutenzione». Con
   le spese vere a disposizione può diventare **calcolato**. Le due strade sono «lo sostituisce» e
   «gli si affianca come confronto», ed è la ragione per cui lo Step 17 precede questo blocco (D21).
   **La domanda è cambiata di forma con il blocco 4**, e va posta nella forma nuova: non troverai
   «la spesa di manutenzione», troverai un insieme da cui va **prima estratta la parte che al mezzo
   appartiene**. Chiedila presto, perché cambia che cosa costruisci.

## Che cosa comprende

1. **Il prezzo storicizzato**, che è il cuore: una tabella dei prezzi con data di validità, e
   `summarizeTrip` che valorizza ogni viaggio al prezzo **della sua data** invece che a quello di
   oggi. Chiediti dove sta il prezzo di un viaggio già fatto quando lo storico non copre la sua data,
   e scrivi la risposta invece di lasciarla al primo lettore.
2. **La separazione di `Settings`**, che è nell'elenco dello Step 02 e morde proprio qui: oggi due
   aziende condividono un solo prezzo del gasolio, e non è un dettaglio quando i prezzi diventano
   storici.
3. **Le due motorizzazioni mancanti**: ibrido e ibrido plug-in. Il plug-in **non è un valore in più**
   nell'elenco dei carburanti — è il modello a **due fonti di energia**, ed è per questo che sta qui
   e non fra le anagrafiche.
4. **I test sul calcolo costi**, che oggi sono zero su una funzione pura che decide ogni numero
   mostrato dall'applicazione. È il posto dove costano meno e valgono di più.

## Che cosa NON comprende, ed è deliberato

Il vincolo dei bancali nell'ottimizzatore e il terzo canale di `AssignmentResult` (blocco 6). Il
pianificatore su schermo stretto (blocco 6 bis). I report di manutenzione, 17B (blocco 8) — che però
dipenderanno da come chiudi la domanda del punto 2. La rubrica, le sedi e la scheda del mezzo
(blocco 7).

## Quattro cose verificate che ti risparmiano un giro

1. **Il modulo di calcolo costi esiste già ed è puro**: `src/services/costs.ts`. Non si riscrive, gli
   si cambia da dove arriva il prezzo.
2. **Una migrazione di Dexie serve solo se cambiano gli INDICI.** Un campo nuovo non indicizzato non
   ne richiede una — il blocco 3 ne ha aggiunti quattro senza. Una **tabella** nuova sì, e vuole
   anche un passo `3→4` nella catena del backup: c'è un test che diventa rosso se te ne dimentichi.
3. **La catena del backup ha già due passi collaudati** e un campione v1 congelato. Il passo `2→3`
   del blocco 4 è il modello: funzioni pure in un modulo condiviso con l'`upgrade()` di Dexie, mai
   due copie.
4. **`legs` su `VehicleRoute` esiste e viene scritto** da `routeRepo.save`. Se ti serve la distanza
   di una singola tratta per un costo, il dato c'è già.

## Disciplina

Il blocco tocca una funzione di calcolo costi, quindi il `critic` è **obbligatorio a prescindere
dalla dimensione**. Il `supervisor` sul piano prima di scrivere, se tocchi più di 3 file o cambi lo
schema.

**Misura, non dedurre.** Nel blocco 4 la misura nel browser ha trovato un difetto che la lettura del
codice non aveva visto: archiviare un mezzo toglieva 4.585 € da otto mesi di consuntivo, mentre la
conferma prometteva il contrario. Qui il rischio è **identico e più grande**, perché tutto ciò che
tocchi è un numero già mostrato: prima di cambiare il calcolo, **prendi nota dei totali dei report**,
e ricontrollali dopo. Un costo che cambia in silenzio è il modo in cui questa applicazione non deve
sbagliare.

## Cosa NON rifare

I blocchi 1, 2, 2 bis, 3 e 4 sono chiusi, e lo Step 14 pure. Prettier è già passato: non rilanciarlo
e non cambiare le impostazioni senza rileggere D17. Esistono e si usano, non si riscrivono: il modulo
degli errori (src/app/errors.ts), la schermata di primo avvio, i moduli fuori da Dexie
(src/lib/localValue.ts, src/services/apiKey.ts, src/services/backupJournal.ts), la catena di
innalzamento del backup (src/db/backupUpgrades.ts), le funzioni pure della migrazione
(src/db/maintenanceMigration.ts), lo stato delle scadenze (src/lib/expiry.ts) e le conversioni orarie
di src/lib/format.ts.

## Fine sessione

Aggiorna i contatori dello Step 08 e dello Step 02 e lo stato globale in README.md, aggiorna
RIPRENDI-QUI.md con lo stato reale, e sostituisci questo prompt con quello del blocco 6 — la
ripartizione fra i mezzi — senza iniziarlo. Ricorda che il prompt del blocco 6 deve dire che la
funzione obiettivo può finalmente essere in euro veri, che `assignStopsToVehicles` ha ancora zero
chiamanti, e che il controllo di capacità cumulativo **è corretto** e non va «aggiustato» (D24).

---

## Storia: che cosa ha chiuso il blocco 2 bis

Le sei caselle di [Step 02](02-modello-dati.md) «Tenuta dei dati» e le tre di
[Step 01](01-fondamenta.md) «Accessibilità». Le scelte stanno in [D28](00-decisioni-tecniche.md) e
[D29](00-decisioni-tecniche.md).

- **Il primo avvio è una scelta esplicita.** `ensureSeeded()` non esiste più: chi apre un archivio
  vuoto sceglie fra partire da zero, importare un backup e caricare i dati dimostrativi — e il titolo
  dice il fatto, «l'archivio di questo browser è vuoto», non «benvenuto». **La traccia della scelta
  vive dentro l'archivio**, non in `localStorage`: una sentinella scritta fuori sopravviverebbe allo
  sfratto e lo nasconderebbe.
- **La conservazione si chiede al browser**, dentro un gesto dell'utente. **Misurato: Chromium
  risponde no**, in silenzio, con 341 kB occupati su 4,9 GB concessi.
- **La data dell'ultimo backup si vede**, e oltre i 14 giorni compare una pastiglia nella barra
  superiore.
- **La chiave di OpenRouteService è uscita da `Settings`** e quindi dal file di backup, con due
  serrature sulla stessa porta.
- **L'avvio ha sette fasi e un `try/catch`**, gli eventi Dexie `blocked` e `versionchange` compresi.
- **Gli errori arrivano a qualcuno:** `showError` è l'unico punto di uscita, e c'è un gestore di
  `unhandledrejection`.
- **Accessibilità:** contrasto dei token corretto, `prefers-reduced-motion` rispettato, grafici che
  non animano più per un secondo e mezzo, salto al contenuto.

**Quattro difetti trovati solo misurando:** `onBlocked` cablato sulla fase sbagliata — una schermata
diventata codice morto, trovata dal `critic`; 21 px del pulsante di esportazione fuori dal proprio
bordo a 375 px; 4 px della barra superiore; e un terzo punto cieco nella misura dello sbordo, cioè
l'elemento con `overflow: visible` più largo del proprio riquadro.

## Storia: che cosa ha chiuso il blocco 2

Tutte e otto le caselle di 16A. Due soglie sole ([D18](00-decisioni-tecniche.md)), la barra laterale
come pannello con trappola del focus, i bersagli a 44 px con la variante `touch:`
([D19](00-decisioni-tecniche.md)), l'elenco viaggi come struttura sola che va a capo
([D20](00-decisioni-tecniche.md)), e lo sbordo orizzontale portato da 113 px a zero — misurato su
`main` e non sul documento, che è la lezione di [D22](00-decisioni-tecniche.md).
