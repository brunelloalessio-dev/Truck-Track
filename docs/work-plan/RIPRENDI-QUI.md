# Riprendi qui

Punto di ripartenza per una nuova sessione. Va aggiornato alla fine di ogni sessione di
lavoro, così la successiva non deve ricostruire il contesto.

**Ultimo aggiornamento:** 19 agosto 2026 · **Blocco 5 chiuso** (modello dei costi) · **un ADR nuovo,
[D33](00-decisioni-tecniche.md)**

---

## Dove siamo

Demo funzionante e verificata nel browser, su `https://github.com/brunelloalessio-dev/Truck-Track`,
ramo `main`. Aziende, flotta, cruscotto del mezzo, pianificazione percorsi su mappa con ricerca
indirizzi, ottimizzazione dell'ordine delle tappe, calcolo costi, report su otto mesi di dati
dimostrativi, backup JSON. Si usa anche su telefono e su tablet, salvo il pianificatore, che è
deliberatamente rimasto indietro e ha il suo motivo.

**Da oggi un costo ha una data, e non cambia più da solo.** Il blocco 5 ha aperto la `version(3)` di
Dexie: il prezzo del carburante è diventato uno **storico** con data di validità, quindi un viaggio
di marzo si paga al prezzo di marzo e un rincaro alla pompa non riscrive più all'indietro mesi di
consuntivo già chiuso. `Settings` si è spezzata — prezzi e tariffe operative sono **per azienda**, e
due aziende hanno smesso di condividere un solo prezzo del gasolio.

**E il calcolo dei costi ha finalmente dei test**: erano zero su una funzione pura che decide ogni
numero mostrato dall'applicazione, e oggi sono 21, più 15 sulla selezione del prezzo storico. Nello
stesso blocco è nato `Powertrain`, separato da `FuelType`, con il plug-in modellato a **due fonti di
energia**: «ibrido» non è un carburante e non ha un prezzo.

**La cosa che va saputa prima di tutto: nessun numero già mostrato è cambiato.** La migrazione data i
prezzi al giorno in cui gira, quindi ogni viaggio in archivio cade sul ripiego di `priceAt` — «il
prezzo più vecchio conosciuto» — e mantiene esattamente il valore che aveva. Misurato prima e dopo,
nel browser: 60.218 € e 59.259 € identici al centesimo.

L'avanzamento puntuale è in [README.md](README.md), la sequenza di lavoro pure.

| Comando                | Esito, il 19 agosto 2026                                                                                                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run build`        | verde                                                                                                                                                                                    |
| `npx vitest run`       | **233 test verdi su 14 file** — erano 154 su 9                                                                                                                                           |
| `npm run lint`         | esce con 0 — 16 avvisi, errori nessuno: invariati                                                                                                                                        |
| `npm run format:check` | verde                                                                                                                                                                                    |
| Verifica nel browser   | totali dei report misurati **prima e dopo** la `version(3)` e trovati identici; un prezzo storico aggiunto e tolto con i totali che tornano; un plug-in creato e valorizzato a due fonti |

## La prossima cosa da fare

**Blocco 6 — [Step 07](07-ottimizzazione-vrp.md), la ripartizione fra i mezzi.** Il prompt pronto da
incollare è in fondo a questo documento.

È il pezzo tecnicamente più ambizioso del progetto, ed è il primo che arriva con tutti i dati che gli
servono già in archivio. `assignStopsToVehicles` esiste dal primo giorno e non ha **ancora un solo
chiamante**: oggi un viaggio con più mezzi si ripartisce a mano.

**La funzione obiettivo può finalmente essere in euro veri**, ed è ciò che il blocco 5 gli lascia:
`costPerKm` dell'ottimizzatore non ha più una formula propria, chiama `computeCost` con il prezzo del
carburante alla data del viaggio e le tariffe dell'azienda giusta. Fino a ieri assegnava le tappe a un
numero e il rendiconto ne mostrava un altro.

## Che cosa ha chiuso il blocco 5

**21 caselle su 28** dello [Step 08](08-costi-carburante.md) — erano 8 — più una dello
[Step 02](02-modello-dati.md), quella che il blocco 4 aveva rimandato qui con il motivo scritto. Le
scelte stanno in [D33](00-decisioni-tecniche.md); qui il senso.

- **Il prezzo del carburante ha una data.** Tabella `fuelPrices`, una riga per (azienda, carburante,
  giorno di validità), e `computeCost` riceve **la data del viaggio** come parametro obbligatorio —
  un predefinito a «oggi» avrebbe lasciato il difetto in piedi per ogni chiamante distratto. La
  regola che va conosciuta è il **ripiego**: un viaggio più vecchio di tutto lo storico prende il
  prezzo più vecchio conosciuto, non quello di oggi e non zero.
- **`Settings` si è spezzata in tre.** Restano `currency`, `theme` e `activeCompanyId`; i prezzi sono
  `fuelPrices`, le tariffe operative `companySettings`. Il criterio per il futuro è scritto: **se
  cambiando azienda la risposta cambia, non appartiene alla riga globale**.
- **`Powertrain` è nato separato da `FuelType`**, e il plug-in è l'unico caso a due tratti: fino
  all'autonomia si paga la corrente, oltre il carburante, e la CO₂ esce solo dai chilometri termici.
  `CostBreakdown.fuelLiters` significa da oggi **solo litri**, con `energyKwh` accanto.
- **L'ottimizzatore ha smesso di avere una formula propria.** Era il rilievo più insidioso della
  verifica del 18 agosto: due formule significavano assegnare a un costo e rendicontarne un altro.
- **Il calcolo costi ha dei test**, e sono il debito più economico che il progetto avesse: 21 casi
  con i valori attesi **calcolati a mano nei commenti**, perché un test che rifà la stessa formula
  della funzione verifica solo che la funzione sia sé stessa.

### Due difetti trovati misurando, e nessuno dei due leggendo il codice

1. **Portando un plug-in a «Termica», i due campi elettrici restavano scritti in archivio.**
   `react-hook-form` conserva il valore di un controllo smontato, e il salvataggio riscriveva
   l'autonomia elettrica di un camion a gasolio. Non cambiava nessun costo, ma era un dato falso che
   il primo lettore futuro avrebbe preso per buono. Ora li cancella la **motorizzazione**, non il
   fatto che il campo sia vuoto.
2. **`Number(null)` vale zero**, e un campo facoltativo mai toccato arrivava a `setValueAs` come
   `null`: diventava «questo mezzo ha zero posti a pavimento». Il rimedio è
   `src/features/vehicles/blankableNumber.ts`, e vale anche per i bancali, che avevano lo stesso
   difetto latente dal blocco 3.

---

## Storia: che cosa ha chiuso il blocco 4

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
  1. **Il costo di un viaggio si calcola alla data del viaggio.** `computeCost` riceve `date`,
     `rates` (le tariffe dell'azienda) e `fuelPrices` (il suo storico): il prezzo lo sceglie
     `priceAt` di `src/services/fuelPrices.ts`. Chi aggiunge un chiamante gli passa la data del
     viaggio, non «oggi» — [D33](00-decisioni-tecniche.md).
  2. **Il ripiego di `priceAt` è la parte che si sbaglia**: un viaggio più vecchio di tutto lo
     storico prende il prezzo **più vecchio conosciuto**. Non è un caso limite, è la strada normale
     subito dopo la migrazione, ed è ciò che ha tenuto fermi i consuntivi già chiusi.
  3. **Se cambiando azienda la risposta cambia, non va in `Settings`.** Quella riga è una sola per
     tutte: oggi ci restano `currency`, `theme` e `activeCompanyId`. I costi stanno in
     `companySettings` e `fuelPrices`, e `companyRepo.create` li scrive in transazione.
  4. **«Ibrido» non è un carburante.** `FuelType` è ciò che si compra e ha un prezzo; come il mezzo
     si muove lo dice `Powertrain`. `CostBreakdown.fuelLiters` sono **solo litri**, i kWh stanno in
     `energyKwh`, e il costo dei due resta una voce sola.
  5. **Un campo numerico facoltativo passa da `blankableNumber`**, in
     `src/features/vehicles/`: `Number(null)` vale zero, e un campo mai toccato arriva a
     `setValueAs` come `null`, non come stringa vuota.
  6. **Si filtra dove una cosa si sceglie, non dove si conta.** Gli hook che leggono anagrafiche
     archiviabili nascondono gli archiviati per impostazione predefinita; report, riepiloghi,
     registro e conteggi chiedono `includeArchived: true`. Non è stile: al valore predefinito,
     archiviare un mezzo toglieva 4.585 € da otto mesi di consuntivo. [D32](00-decisioni-tecniche.md).
  7. **Un menu di scelta tiene dentro il valore già selezionato anche se archiviato**, o cade sul
     vuoto e lo scrive in archivio al primo salvataggio. La regola è `src/lib/archivable.ts`.
  8. **Le decisioni di una migrazione stanno in funzioni pure**, condivise fra l'`upgrade()` di Dexie
     e il passo del backup: `src/db/maintenanceMigration.ts` e `src/db/pricingMigration.ts` sono i
     due modelli da seguire. Due copie divergono al primo campo, e a scoprirlo è chi reimporta un
     backup.
  9. **Un tipo nuovo di voce del registro dichiara a quali specie di intestatario appartiene**, in
     `src/entities/maintenanceTypes.ts`. Non è una regola di form: decide form, filtri e validazione
     insieme, e un controllo di compilazione impedisce di aggiungerne uno senza descriverlo.
- **Restano vive dal blocco 3:**
  1. **La versione del file di backup e quella di Dexie sono due numeri diversi**, e da oggi sono
     **3 e 4**. Chi aggiunge una tabella al backup aggiunge un passo alla catena in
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

Il primo della lista precedente è chiuso dal blocco 5: **i report non rivalorizzano più il passato al
prezzo di oggi**, e con esso è sparita la doppia formula del costo al chilometro.

1. **`assignStopsToVehicles` ha zero chiamanti**, il vincolo dei bancali non è implementato e manca
   il terzo canale di `AssignmentResult` — blocco 6, [D24](00-decisioni-tecniche.md). La funzione
   obiettivo minimizza metri, non euro: ora **può** essere in euro veri, perché `costPerKm` chiama
   `computeCost`.
2. **Il pianificatore su schermo stretto**: a 375 px la mappa è larga 0 px, a 768 px si riduce a 160.
   È lo Step 16B, blocco 6 bis. Fuori da lì lo sbordo è a zero.
3. **Chi inserisce la chiave di OpenRouteService non riottiene i percorsi già stimati**, quindi lo
   storico resta in linea d'aria e con lui ogni costo che ci poggia sopra — Step 06, blocco 6.
4. **`useVehicleStats` non conta i tempi di servizio**, mentre `vehicleUsage` dei report sì: lo
   stesso mezzo mostra 15.618 € nella propria scheda e 16.031 € nella tabella di confronto.
   **Preesistente al blocco 5** e fuori dal suo perimetro — la riga era già così — ma va deciso: o la
   scheda del mezzo somma le soste, o la differenza si dichiara a schermo. È del blocco 7, con la
   scheda del mezzo.
5. **Il `set-state-in-effect` dei dialoghi**: sette componenti riempiono lo stato del form dentro un
   effetto all'apertura, e il linter lo segnala su tutti. È uno schema solo e coerente, non sette
   difetti diversi; se un giorno si cambia, si cambia in blocco — la strada è rimontare il dialogo
   con `key` invece di riempirlo.
6. **`src/app/data.ts` interroga Dexie direttamente** in tredici punti: è la violazione H4 censita da
   [D15](00-decisioni-tecniche.md). I due hook aggiunti dal blocco 5 passano dai repository e non ne
   hanno aggiunte, come i dodici del blocco 4.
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

**Il 19 agosto, due decisioni del committente prima del blocco 5**, in
[D33](00-decisioni-tecniche.md): il costo di usura ricavato dal registro **si affianca** a
`costPerKmExtra` invece di sostituirlo — un mezzo con le spese registrate a metà risulterebbe più
economico di uno per cui nessuno ha registrato niente — e nel conto entrano **tutte le voci
intestate al mezzo**, assicurazione, bollo e revisione comprese. Patenti, CQC e voci dell'azienda no.

**A valle dei blocchi**, in [D28](00-decisioni-tecniche.md), [D29](00-decisioni-tecniche.md),
[D30](00-decisioni-tecniche.md), [D31](00-decisioni-tecniche.md),
[D32](00-decisioni-tecniche.md) e [D33](00-decisioni-tecniche.md): le scelte di implementazione con i
loro limiti dichiarati. D31 è del blocco 3 e riguarda le due versioni e la catena; **D32 è del blocco
4**: la regola della cadenza, la data che per le persone si chiede invece di calcolarsi, il filtro
sugli archiviati, e l'odometro in chilometri come eccezione dichiarata a S1. **D33 è del blocco 5**:
la data di validità del prezzo con il suo ripiego, la separazione di `Settings`, `Powertrain`
separato da `FuelType`, e i 100 km di riferimento dell'ottimizzatore.

## Decisioni che aspettano ancora il committente

- **La domanda di [D27](00-decisioni-tecniche.md), che è la più importante di tutte:** _chi installa
  il programma e chi lo apre da un link devono vedere gli stessi dati?_ Da lì dipendono Electron,
  SQLite, la copia remota e lo Step 12.
- **Step 13:** se e quando introdurre account e aziende condivise. La raccomandazione era Supabase, e
  va **riletta contro i vincoli di D27** invece che presa com'è.
- **Step 15:** le voci di costo attive su un viaggio personale, e il profilo di percorso per i
  motocicli.
- **Step 17: chiusa.** Il committente ha deciso il 19 agosto che la manutenzione registrata **si
  affianca** a `costPerKmExtra` come confronto, e che nel conto entrano tutte le voci intestate al
  mezzo — [D33](00-decisioni-tecniche.md). L'indicatore è nella scheda del mezzo. Da qui dipende
  **17B**, i report della manutenzione del blocco 8: hanno un numero già definito da riusare.
- **Step 08, e resta aperta:** se le voci di costo si possano **sovrascrivere a consuntivo** con il
  valore reale, e con esse il confronto preventivo/consuntivo. Sono la stessa cosa vista da due lati,
  richiedono un modello del consuntivo e non un campo, e valgono da sole quanto il blocco 5.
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

Progetto Truck Track. Oggi si fa il blocco 6 della sequenza, e solo quello: la ripartizione delle
tappe fra i mezzi, dallo Step 07. Lavora fino in fondo senza chiedermi il permesso a ogni passo:
fermati solo se una decisione cambia davvero il prodotto.

## Leggi prima

`CLAUDE.md` alla radice (guardrail H1-H6 e S1-S6, regole grafiche, soglie di revisione multiagente),
`docs/work-plan/README.md` per la sequenza, e nell'ordine:

- `docs/work-plan/07-ottimizzazione-vrp.md` — sono le caselle. **Il contatore dice 0/24 con 6 a
  metà**: guardalo prima di fidarti dei segni, come è stato necessario per lo Step 08
- **D24** in `docs/work-plan/00-decisioni-tecniche.md` — le decisioni del committente sul carico, e
  ti riguardano quasi tutte. Due in particolare: **il controllo di capacità cumulativo è corretto e
  non va «aggiustato»**, e una tappa con bancali su un mezzo che non li dichiara **si assegna e si
  segnala**
- **D33** — le decisioni del blocco 5. Ti riguardano tre cose: `computeCost` riceve ora `date`,
  `rates` e `fuelPrices`, quindi la funzione obiettivo può essere in **euro veri**; `costPerKm`
  dell'ottimizzatore non ha più una formula propria; e il plug-in costa in modo diverso a seconda di
  quanti chilometri fa, che è il motivo per cui quella funzione ha una distanza di riferimento
  dichiarata
- **D05** — l'algoritmo scelto e perché, e che cosa il piano prometteva
- `docs/work-plan/06-pianificazione-percorso.md`, per sapere che cosa il pianificatore fa già oggi:
  è l'unica schermata da cui l'assegnazione può partire

## Perché questo blocco viene ora

**`assignStopsToVehicles` esiste dal primo giorno e non ha ancora un solo chiamante.** Nessuna
schermata la invoca, quindi oggi un viaggio con più mezzi si ripartisce a mano — e i vincoli che la
funzione già rispetta (capacità in kg, in m³, tipologia richiesta) non li vede nessuno. Il blocco 6 è
il momento in cui quel codice entra in servizio.

E arriva adesso perché **prima di oggi avrebbe ottimizzato su un numero sbagliato.** Fino al blocco 5
l'ottimizzatore aveva una formula del costo al chilometro tutta sua, diversa da quella con cui i
report poi rendicontavano: avrebbe assegnato le tappe minimizzando una cosa e mostrandone un'altra.
Ora la formula è una sola.

## Tre cose che il blocco 5 ti lascia, e nessuna domanda aperta

1. **La funzione obiettivo può essere in euro veri.** `computeCost` è puro, collaudato con 21 casi, e
   riceve la data del viaggio: il costo che l'ottimizzatore confronta è **lo stesso** che il
   rendiconto mostrerà. `costPerKm` in `src/services/optimizer.ts` è già il ponte fra i due.
2. **Il vincolo dei bancali non è implementato, e il motivo è dichiarato.** `Stop.demandPallets` e
   `Vehicle.capacityPallets` esistono dal blocco 3 e si compilano dal form. Il vincolo si applica
   **solo quando entrambi i lati hanno il dato**; quando ce l'ha solo la tappa, la decisione del
   committente è «assegnare e segnalare» — e questo richiede un **terzo canale** in
   `AssignmentResult`, che oggi ha solo `assignments` e `unassigned`. Aggiungere il controllo senza
   quel canale trasformerebbe la segnalazione in un silenzio, ed è scritto nel codice.
3. **Il controllo di capacità cumulativo è corretto e non va «aggiustato».** Sembra
   un'approssimazione e non lo è: il committente ha deciso in D24 che una tappa è sempre una consegna
   e mai un ritiro, quindi il carico non fa che diminuire, il picco è alla partenza ed è esattamente
   la somma delle consegne. Il commento in `optimizer.ts` lo dice già; se lo trovi e pensi di
   correggerlo, rileggi D24.

## Che cosa comprende

L'assegnazione che entra in servizio: una schermata da cui si lancia, il risultato che si vede prima
di essere accettato, e le tappe non assegnate che dicono **perché** invece di sparire. Il vincolo dei
bancali con il suo terzo canale. Il dettaglio dei costi **per singolo mezzo** nei viaggi multi-mezzo,
che è la casella dello Step 08 rimasta aperta apposta per questo blocco — ora che un viaggio ha più
di un mezzo davvero.

Chiediti che cosa succede a un'assegnazione **già fatta** quando le tappe cambiano, e scrivi la
risposta invece di lasciarla al primo lettore: è la stessa domanda che il pianificatore si pone con
`isStale` sul percorso.

## Che cosa NON comprende, ed è deliberato

Il pianificatore su schermo stretto (blocco 6 bis). I report di manutenzione, 17B (blocco 8) — che
però hanno ora un numero definito da riusare, il costo reale al km di D33. Le anagrafiche, la scheda
del mezzo e la rubrica (blocco 7). Il consuntivo manuale e il confronto preventivo/consuntivo dello
Step 08, che valgono da soli quanto un blocco.

## Quattro cose verificate che ti risparmiano un giro

1. `assignStopsToVehicles` ha **zero chiamanti**: la sua firma è libera, e il blocco 5 l'ha già
   cambiata per farle ricevere tariffe, prezzi e data.
2. `optimizeOrder` invece **ha un chiamante** e funziona: è il pulsante «Ottimizza ordine» del
   pianificatore. Ordina le tappe di **un** mezzo, non le ripartisce fra più mezzi — sono due cose
   diverse e la seconda non esiste ancora sullo schermo.
3. **`VehicleRoute.legs` esiste ed è scritto** da `routeRepo.save`: se ti serve la distanza di una
   singola tratta, il dato c'è già e non costa una chiamata di rete.
4. Una tabella nuova vuole una `version()` di Dexie **e** un passo nella catena del backup, che è
   alla **4** mentre Dexie è alla **3**. Un campo non indicizzato non richiede nessuna delle due —
   D31 e D33.

## Disciplina

Il blocco tocca una funzione di ottimizzazione, quindi il `critic` è obbligatorio a prescindere dalla
dimensione. Il `supervisor` sul piano prima di scrivere, se tocchi più di 3 file o cambi lo schema.

**Misura, non dedurre.** Nel blocco 4 la misura nel browser ha trovato un difetto che la lettura del
codice non aveva visto; nel blocco 5 ne ha trovati altri due, fra cui un campo che restava scritto in
archivio dopo aver cambiato motorizzazione. Qui il rischio ha una forma sua: un'assegnazione è una
**scrittura su molte righe insieme**, e un risultato plausibile a schermo può nascondere tappe messe
sul mezzo sbagliato. Prima di accettare un'assegnazione, verifica a mano che i carichi assegnati
stiano davvero dentro le capacità dichiarate.

## Cosa NON rifare

I blocchi 1, 2, 2 bis, 3, 4 e 5 sono chiusi, e lo Step 14 pure. Prettier è già passato: non
rilanciarlo e non cambiare le impostazioni senza rileggere D17. Esistono e si usano, non si
riscrivono: il modulo degli errori (`src/app/errors.ts`), la schermata di primo avvio, i moduli fuori
da Dexie (`src/lib/localValue.ts`, `src/services/apiKey.ts`, `src/services/backupJournal.ts`), le due
catene di migrazione (`src/db/backupUpgrades.ts`, `src/db/maintenanceMigration.ts`,
`src/db/pricingMigration.ts`), lo stato delle scadenze (`src/lib/expiry.ts`), il calcolo dei costi
(`src/services/costs.ts` e `src/services/fuelPrices.ts`) e le conversioni di `src/lib/format.ts` e
`src/lib/day.ts`.

## Fine sessione

Aggiorna i contatori dello Step 07 e dello Step 08 e lo stato globale in `README.md`, aggiorna
`RIPRENDI-QUI.md` con lo stato reale, e sostituisci questo prompt con quello del **blocco 6 bis** — il
pianificatore su schermo stretto — senza iniziarlo. Ricorda che il prompt del blocco 6 bis deve dire
che a 375 px la mappa è larga **0 px** e a 768 px si riduce a 160, che i tre sbordi preesistenti dello
Step 16 hanno tutti lo stesso profilo — `CardHeader` per due, `AppToaster` per il terzo — e che lo
sbordo si misura **sui contenitori che scorrono e non sul documento** (D22), perché `main` ne
nascondeva 71 px.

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
