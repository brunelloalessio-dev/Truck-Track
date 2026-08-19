# Riprendi qui

Punto di ripartenza per una nuova sessione. Va aggiornato alla fine di ogni sessione di
lavoro, così la successiva non deve ricostruire il contesto.

**Ultimo aggiornamento:** 19 agosto 2026 · **Blocco 3 chiuso** (dettaglio della tappa) · **un ADR
nuovo, [D31](00-decisioni-tecniche.md)**

---

## Dove siamo

Demo funzionante e verificata nel browser, su `https://github.com/brunelloalessio-dev/Truck-Track`,
ramo `main`. Aziende, flotta, cruscotto del mezzo, pianificazione percorsi su mappa con ricerca
indirizzi, ottimizzazione dell'ordine delle tappe, calcolo costi, report su otto mesi di dati
dimostrativi, backup JSON. Si usa anche su telefono e su tablet, salvo il pianificatore, che è
deliberatamente rimasto indietro e ha il suo motivo.

**Da oggi una tappa si può descrivere.** Era il buco più grosso rimasto fra modello e interfaccia:
`stopRepo.update` non aveva **un solo chiamante** in tutto il progetto, quindi ogni tappa nasceva con
0 kg e restava così per sempre, e i carichi realistici si vedevano solo perché li inventava il seed.
Adesso carico, bancali, sosta, finestra oraria, priorità, tipologia richiesta e note si compilano da
un dialogo — e i vincoli del blocco 6 avranno dati su cui mordere.

L'avanzamento puntuale è in [README.md](README.md), la sequenza di lavoro pure.

| Comando                | Esito, il 19 agosto 2026                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| `npm run build`        | verde                                                                                    |
| `npx vitest run`       | **120 test verdi su 7 file** — erano 74 su 4                                             |
| `npm run lint`         | esce con 0 — 15 avvisi, tutti preesistenti, errori nessuno                               |
| `npm run format:check` | verde                                                                                    |
| Verifica nel browser   | importazione di un backup v1, dialogo, cancellazione dei campi, duplicazione, tre soglie |

## La prossima cosa da fare

**Blocco 4 — [Step 17](17-manutenzioni-scadenze.md), le manutenzioni e le scadenze.** Il prompt
pronto da incollare è in fondo a questo documento.

È il blocco che apre la **prima `version(2)` di Dexie** della storia del progetto. E il suo perimetro
è **più largo di com'era il 18 agosto**: con [D25](00-decisioni-tecniche.md) entrano anche patente,
CQC, carta tachigrafica e visita medica di chi guida, quindi il blocco 4 dipende da una **rubrica
autisti** che prima non era prevista.

## Che cosa ha chiuso il blocco 3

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

## Cose da sapere prima di toccare il codice

- **Regole vincolanti:** `CLAUDE.md` alla radice. Un componente per file, massimo 350 righe, niente
  `any`, la UI non importa mai Dexie direttamente, ogni chiamata esterna passa da
  `src/services/cache.ts`, due sole soglie responsive (`tablet:`, `desktop:`) più `touch:`.
- **Nuovo da oggi:**
  1. **La versione del file di backup e quella di Dexie sono due numeri diversi.** Chi aggiunge una
     tabella al backup aggiunge un passo alla catena in `src/db/backupUpgrades.ts`, e c'è un test che
     diventa rosso se se ne dimentica. Chi cambia gli **indici** tocca `db.version(n)`, che è un'altra
     cosa. [D31](00-decisioni-tecniche.md).
  2. **Per cancellare un campo si passa `undefined` esplicito**, non si omette la chiave.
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

I primi tre della lista precedente sono chiusi: i campi della tappa si compilano, `tripRepo.duplicate`
è raggiungibile, e il file di backup di oggi continuerà ad aprirsi dopo il blocco 4.

1. **Cancellare un mezzo azzera all'indietro i suoi consuntivi**, e cancellare una sede lascia il
   viaggio senza punto di partenza. Blocco 4, [D26](00-decisioni-tecniche.md).
2. **Nessun registro di manutenzione**, e dal 19 agosto il perimetro comprende le scadenze di chi
   guida, quindi il blocco 4 dipende da una **rubrica autisti**.
   [Step 17](17-manutenzioni-scadenze.md).
3. **Zero test sul calcolo dei costi**, benché sia un modulo puro e benché `CLAUDE.md` imponga il
   `critic` su ogni sua modifica. Blocco 5.
4. **Il prezzo carburante non è storicizzato**, e i report rivalorizzano ogni viaggio passato al
   prezzo di oggi. Blocco 5.
5. **`optimizer.ts` ha una seconda formula dei costi** che ignora costo fisso e costo autista.
   Blocco 5.
6. **`src/app/data.ts` viola H4**, con 17 dipendenti, e due dei suoi hook leggono tabelle intere di
   tutte le aziende. Blocco 7.
7. **Nessun ambiente DOM per i test**, e manca `fake-indexeddb`. Il blocco 3 ha collaudato con test
   puri tutto ciò che poteva — 46 test nuovi, tutti su funzioni pure — e ha dovuto verificare **a
   mano nel browser** l'importazione di un backup v1, il salvataggio e la cancellazione dei campi, la
   duplicazione e la persistenza. Con `fake-indexeddb` quella verifica sarebbe un test. Blocco 7, da
   valutare se anticiparlo.
8. **`VehicleRoute` non ha le tratte (`legs`)**, benché il client di routing le calcoli e le
   restituisca: vengono scartate. È la casella «riepilogo per tratta» dello Step 06, e richiede una
   migrazione vera — quindi conviene farla viaggiare con una che si fa comunque.
9. **La gestione delle sedi non esiste dall'interfaccia:** `depotRepo` ha zero chiamanti in
   scrittura. Quando nascerà, deve nascere **già con l'archiviazione**. Blocco 7.
10. **Motorizzazioni ibride e plug-in.** Blocco 5.
11. **Manca la schermata per le eccezioni di rendering:** nessun `errorElement`, nessun error
    boundary. Blocco 7.
12. **Il pianificatore su schermo stretto è ancora rotto**, ed è voluto. Step 16B, blocco 6 bis.
13. **Tre sbordi orizzontali preesistenti**, censiti nello [Step 16](16-tablet-e-mobile.md): due dal
    19 agosto mattina, il terzo — la notifica a 375 px — trovato dal blocco 3.
14. **Nessuna copia dei dati fuori da questo browser.** Non è un debito di codice: è la domanda di
    [D27](00-decisioni-tecniche.md), e aspetta il committente.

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

**A valle dei blocchi**, in [D28](00-decisioni-tecniche.md), [D29](00-decisioni-tecniche.md),
[D30](00-decisioni-tecniche.md) e [D31](00-decisioni-tecniche.md): le scelte di implementazione con i
loro limiti dichiarati. D31 è del blocco 3 e riguarda le due versioni, la catena e la forma di
`timeWindow` e `priority`.

## Decisioni che aspettano ancora il committente

- **La domanda di [D27](00-decisioni-tecniche.md), che è la più importante di tutte:** _chi installa
  il programma e chi lo apre da un link devono vedere gli stessi dati?_ Da lì dipendono Electron,
  SQLite, la copia remota e lo Step 12.
- **Step 13:** se e quando introdurre account e aziende condivise. La raccomandazione era Supabase, e
  va **riletta contro i vincoli di D27** invece che presa com'è.
- **Step 15:** le voci di costo attive su un viaggio personale, e il profilo di percorso per i
  motocicli.
- **Step 17:** se la manutenzione registrata **sostituisce** `costPerKmExtra` o gli si affianca come
  confronto. Spetta al blocco 5.
- **Step 06, e va decisa prima che il blocco 4 cominci:** se le **tratte (`legs`)** e il **motivo del
  ripiego** su `VehicleRoute` viaggino dentro la `version(2)` che il blocco 4 apre comunque. Due
  righe adesso, una migrazione dedicata dopo. È la domanda nata dalla richiesta del committente sul
  percorso che deve seguire le strade.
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
4 e la 5. Restano segnate «chiusa» in elenco invece di sparire, perché il numero è l'identificativo
con cui le sezioni si citano a vicenda.

Chi apre una sessione nuova non deve leggerlo tutto: serve quando ci si chiede «questa cosa l'ha già
notata qualcuno?». Vale la pena guardare le voci **6 e 7**, che sono marcate _prima del blocco 4_ e
quindi hanno una finestra che si chiude adesso.

---

---

## Prompt per la prossima sessione

Da incollare all'inizio di una nuova sessione. Copre **un solo blocco** e si ferma prima del
successivo.

```
Progetto Truck Track. Oggi si fa il blocco 4 della sequenza, e solo quello: le manutenzioni e le
scadenze, dallo Step 17. Lavora fino in fondo senza chiedermi il permesso a ogni passo: fermati solo
se una decisione cambia davvero il prodotto.

## Leggi prima
CLAUDE.md alla radice (guardrail H1-H6 e S1-S6, regole grafiche, soglie di revisione multiagente),
docs/work-plan/README.md per la sequenza, e nell'ordine:
- docs/work-plan/17-manutenzioni-scadenze.md, la parte 17A — sono le caselle. 17B è dei report e
  appartiene al blocco 8: non si anticipa
- D25 in docs/work-plan/00-decisioni-tecniche.md — il criterio che decide quali scadenze entrano
  («tutto ciò che condiziona la possibilità di far circolare il mezzo»), l'intestatario di tre
  specie, e perché QUI il polimorfismo si adotta mentre in D23 si era rifiutato
- D23 — le due date che lasciano Vehicle e diventano scadenze vere: è la migrazione, non un'aggiunta
- D26 — archivedAt su Vehicle, Depot e Place: un meccanismo unico invece di tre soluzioni inventate
- D31 — la versione del FILE di backup e quella di Dexie sono DUE NUMERI DIVERSI, e da oggi
  divergono. Leggilo prima di toccare db.ts, o riallineerai due cose che non vanno riallineate
- docs/work-plan/02-modello-dati.md, sezione «Ciò che deve entrare nella prima version(2)» — è il
  TUO elenco, questa volta. Due delle cinque caselle le ha già chiuse il blocco 3

## Perché questo blocco viene ora
Sul mezzo ci sono due sole date di scadenza, senza storia, senza importo e senza avviso. Il blocco 5
sta per chiudere il modello dei costi, e lo chiuderebbe senza sapere che esistono spese non
chilometriche — è il motivo di D21. E i campi di scadenza sul mezzo, finché restano lì, guadagnano
ogni giorno nuovi dipendenti da riscrivere.

## Il perimetro è PIÙ LARGO di com'era il 18 agosto, e questa è la cosa da non sbagliare
Con D25 il criterio non è «manutenzione del mezzo» ma «tutto ciò che condiziona la possibilità di
far circolare»: ci entrano PATENTE, CQC, CARTA TACHIGRAFICA e VISITA MEDICA di chi guida. Ne segue
una dipendenza che il piano del 18 agosto non prevedeva: le scadenze hanno un intestatario di tre
specie — mezzo, persona, azienda — quindi serve una RUBRICA MINIMA DEGLI AUTISTI, e
Vehicle.driverName, che oggi è una stringa libera, diventa driverId. La stessa persona su tre mezzi
sono oggi tre stringhe, e a un testo non si attacca una patente.

## Che cosa comprende
1. La rubrica degli autisti: entità, repository, hook, schermata minima. Viene PRIMA delle scadenze,
   perché è ciò a cui si agganciano.
2. Le due tabelle nuove, MaintenanceRecord e MaintenanceSchedule, con l'intestatario di tre specie.
3. La prima version(2) di Dexie della storia del progetto, con il suo upgrade(): le due date che
   lasciano Vehicle (D23), driverName che diventa driverId, e archivedAt su Vehicle, Depot e Place
   (D26). L'elenco completo è in 02-modello-dati.md, sezione «prima version(2)»: leggilo, è scritto
   apposta e ha già tolto ciò che era stato valutato e rimandato.
4. Il passo 2→3 della catena di innalzamento del FILE di backup. La catena ESISTE GIÀ, collaudata,
   con il campione v1 congelato in src/db/backup-v1.fixture.json: NON riscriverla. Le si aggiunge un
   passo, e i valori predefiniti vanno in un modulo unico condiviso con l'upgrade() di Dexie — è la
   prima volta che quel modulo serve davvero, perché il blocco 3 non aveva predefiniti da condividere.

## Una domanda da porre PRIMA di scrivere la migrazione, non dopo
La version(2) di Dexie si fa comunque, e su VehicleRoute ci sono due campi che aspettano una
migrazione che non hanno: le TRATTE (legs), già calcolate e restituite dal client di routing e oggi
scartate perché il modello non ha dove metterle, e il MOTIVO DEL RIPIEGO, che serve a distinguere
«nessuna chiave» da «per questo mezzo non esiste un itinerario» — sono le caselle nuove dello Step 06.
Farli viaggiare con questa migrazione costa due righe; farli dopo costa una migrazione dedicata, che
è il lavoro doppio che D14 esiste per togliere. NON è deciso, e non deciderlo tu: chiedilo, e se la
risposta è sì entrano nell'elenco del punto 3.

## Che cosa NON comprende, ed è deliberato
I report di manutenzione (17B, blocco 8). Il modello dei costi e il prezzo storicizzato (blocco 5),
compresa la domanda se la manutenzione registrata sostituisca costPerKmExtra: è del blocco 5 e va
lasciata aperta. Il vincolo dei bancali nell'ottimizzatore e il terzo canale di AssignmentResult
(blocco 6). Il pianificatore su schermo stretto (blocco 6 bis).

## Quattro cose verificate che ti risparmiano un giro
1. La migrazione di Dexie è UNA. D23, D26 e la rubrica autisti entrano nello stesso upgrade(): sono
   tutte riscritture di righe esistenti, e farne tre significa farle rileggere tre volte.
2. La catena del backup ha un test che verifica che NON ABBIA BUCHI. Se aggiungi le due tabelle a
   backupDataSchema senza scrivere il passo 2→3, quel test diventa rosso prima che tu te ne accorga
   altrove. Fidati di lui e non aggirarlo.
3. Aggiungere un campo NON indicizzato non richiede una version() di Dexie — il blocco 3 ne ha
   aggiunti quattro senza. Qui invece la version(2) serve davvero, perché si riscrivono righe
   esistenti e cambiano gli indici. La distinzione è in D31.
4. Un campo che si cancella si scrive con `undefined` ESPLICITO: Table.update di Dexie scorre le
   chiavi che riceve, e una chiave omessa non cancella niente. Vale anche dentro l'upgrade().

## Disciplina
Il blocco tocca src/db/ e apre la PRIMA MIGRAZIONE DI DEXIE del progetto, quindi il `critic` è
obbligatorio a prescindere dalla dimensione, e il `supervisor` sul piano PRIMA di scrivere. Qui è
meno reversibile che nel blocco 3: quella era una migrazione di FILE, che si può rieseguire su una
copia; questa riscrive l'archivio di chi apre l'applicazione, e gira una volta sola.
Misura, non dedurre. Nel blocco 3 la misura nel browser ha trovato una notifica che prometteva una
cosa che il codice non faceva, e un terzo sbordo orizzontale che nessuna misura precedente vedeva.
Un upgrade() si prova su un archivio preparato apposta, non si deduce dal codice.

## Cosa NON rifare
I blocchi 1, 2, 2 bis e 3 sono chiusi, e lo Step 14 pure (34 caselle su 34). Prettier è già passato
su codice e documenti: non rilanciarlo e non cambiare le impostazioni senza rileggere D17. Esistono e
si usano, non si riscrivono: il modulo degli errori (src/app/errors.ts), la schermata di primo avvio,
i moduli fuori da Dexie (src/lib/localValue.ts, src/services/apiKey.ts,
src/services/backupJournal.ts), la catena di innalzamento del backup (src/db/backupUpgrades.ts) e le
conversioni orarie di src/lib/format.ts.

## Fine sessione
Aggiorna i contatori dello Step 17, dello Step 02 e dello Step 03 e lo stato globale in README.md,
aggiorna RIPRENDI-QUI.md con lo stato reale, e sostituisci questo prompt con quello del blocco 5 — il
modello dei costi — senza iniziarlo. Ricorda che il prompt del blocco 5 deve dire che la domanda «la
manutenzione registrata sostituisce costPerKmExtra o gli si affianca?» arriva lì aperta e va posta al
committente, e che il blocco 5 eredita dal 4 il fatto che esistono spese non chilometriche.
```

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
