# Step 02 — Modello dati e persistenza

> Stato: **[~] In corso — 21/26 fatti, 5 a metà** · Taglia: **M** · Dipende da: Step 01
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** Fase A · blocco 2 bis **chiuso** il 19 agosto 2026, il blocco 3 ha chiuso le due caselle del **file** di backup, il **blocco 7** l'ambiente di test e i tre test che ne dipendevano; il residuo — tipi/schema Zod a metà, interfaccia astratta dei repository, import con anteprima — non ha ancora un blocco.

## Obiettivo

Definire il dominio una volta sola e bene, e costruire il livello di accesso ai dati che
permetterà di passare da IndexedDB a un server senza toccare l'interfaccia.

## Entità

| Entità              | Ruolo                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------- |
| `Company`           | Azienda proprietaria di mezzi e viaggi. Radice di tutti i dati.                          |
| `Depot`             | Sede o magazzino: punto di partenza e ritorno dei viaggi                                 |
| `Vehicle`           | Mezzo: dati anagrafici, tecnici, consumo, capacità, costi                                |
| `VehicleType`       | Tipologia standard con icona: furgone, camion, bilico, frigo, cisterna, autovettura      |
| `Place`             | Luogo salvato in rubrica, riutilizzabile tra viaggi                                      |
| `Trip`              | Viaggio: insieme di tappe da servire in una data                                         |
| `Stop`              | Tappa: luogo, carico, tempo di servizio, finestra oraria, mezzo richiesto                |
| `VehicleRoute`      | Percorso calcolato di un mezzo: sequenza tappe, geometria, distanza, durata, costi       |
| `Settings`          | Impostazioni **dell'applicazione**: valuta, tema, azienda attiva. Una riga per tutte     |
| `CompanySettings`   | Tariffe operative **di un'azienda**: costo autista, pedaggi al km, evita pedaggi         |
| `FuelPrice`         | Prezzo di un carburante di un'azienda, **da una data in poi**: uno storico, non un campo |
| `MaintenanceRecord` | Scadenze e interventi: revisione, assicurazione, bollo, tagliando                        |

## Task

### Definizione del dominio

- [~] Scrivere i tipi TypeScript di tutte le entità in `src/entities/`
- [~] Schema Zod per ogni entità, usato sia nella validazione dei form sia in import/export
- [x] Catalogo dei tipi di mezzo con icona, valori di default di capacità, consumo e dimensioni
- [~] Enum e costanti condivise: tipo carburante, stato viaggio, stato tappa, unità di misura

### Database

- [x] Configurare Dexie con lo schema e gli indici (per company, per data, per mezzo)
- [x] Sistema di versioning e migrazioni dello schema. _Il segno è stato alzato dalla rilettura del
      blocco 6 ter, non da lavoro nuovo: era un residuo mai riletto._ Dexie è alla `version(3)` con
      due `upgrade()` che **riscrivono righe esistenti** — `src/db/db.ts` — e il file di backup ha
      il proprio numero, il proprio registro di passi e una catena che solleva sul buco
      (`src/db/backupUpgrades.ts`). Le funzioni pure su cui i due lati poggiano sono condivise
      apposta. La lacuna che resta — l'`upgrade()` di Dexie senza test automatico, in attesa di
      `fake-indexeddb` — ha la propria casella qui sotto, «Test di migrazione», e resta a metà
- [~] Repository per entità, con interfaccia astratta e implementazione Dexie
- [x] Hook React per la lettura reattiva tramite `useLiveQuery`

### Dati e sicurezza

- [x] Dati dimostrativi realistici: due company, sei mezzi, una rubrica di luoghi italiani
- [x] Export completo del database in JSON, con versione dello schema
- [~] Import con validazione Zod, anteprima delle differenze e conferma prima di sovrascrivere
- [x] Funzione di ripristino ai dati dimostrativi

### Tenuta dei dati · blocco 2 bis

> **Chiusa il 19 agosto 2026.** Sei caselle su sei. Il motivo per esteso, e perché **non** serviva
> anticipare Electron, sta in [D27](00-decisioni-tecniche.md); le scelte prese qui, con i loro
> limiti dichiarati, in [D28](00-decisioni-tecniche.md).

Questa sezione è il **blocco 2 bis**, e viene prima del dettaglio tappa. Non porta funzionalità: porta
la fiducia necessaria per mettere dati veri nell'applicazione, e senza quella i blocchi successivi si
collaudano per sempre sui dati del seed. È lo stesso argomento del blocco 2, applicato all'archivio
invece che all'impaginazione.

Il rischio a monte è [R03](rischi-e-note.md), a priorità alta, la cui mitigazione dichiarata — un
«promemoria periodico di backup» — non è mai esistita come casella. Ora esiste, ed è una riga nelle
impostazioni più una pastiglia nella barra superiore.

- [x] **Chiedere al browser di conservare l'archivio** con `navigator.storage.persist()`, e mostrarne
      l'esito reale con `persisted()`. La richiesta parte da dentro un gesto dell'utente — su Firefox
      apre un pannello — e non viene attesa, perché quel pannello si risolve solo quando l'utente
      risponde. L'esito sta nella scheda «Archivio locale» delle impostazioni, in tutti e tre i casi
      possibili. **Misurato:** Chromium ha risposto **no** al primo tentativo, in silenzio, con
      341 kB occupati su 4,9 GB concessi — `false` è davvero il caso normale da progettare
- [x] **Il seed non maschera più una perdita.** `ensureSeeded()` è stata rimossa: il primo avvio è una
      schermata con tre strade — parti da zero, importa un backup, carica i dati dimostrativi — e il
      titolo dice il fatto, «l'archivio di questo browser è vuoto», non «benvenuto». «Vuoto» vuol dire
      nessuna azienda **e** nessuna riga `settings`: la traccia della scelta sta dentro l'archivio,
      perché una sentinella scritta fuori sopravviverebbe allo sfratto e lo nasconderebbe
- [x] **Data dell'ultimo backup riuscito**, con avviso non modale oltre i 14 giorni: una riga nella
      scheda «Dati e backup» e una pastiglia `--warn` nella barra superiore, che porta alle
      impostazioni e sparisce da sola appena il backup c'è. All'importazione si registra la data
      scritta **dentro il file**, non «adesso». Che l'utente abbia poi salvato davvero il file non è
      osservabile da nessuna API, e l'interfaccia non promette di saperlo
- [x] **Spazio occupato e spazio concesso** con `navigator.storage.estimate()`, nella stessa scheda,
      dichiarati come ordine di grandezza e non come misura. Nessuna soglia di comportamento poggia
      su quei numeri: la difesa vera è `QuotaExceededError`, che ora ha un messaggio in italiano
- [x] **Un avvio che fallisce non lascia la pagina bianca.** `bootstrap()` ha un `try/catch` e sette
      fasi lette da `useSyncExternalStore`, fra cui gli eventi Dexie `blocked` e `versionchange` e una
      sentinella di lentezza a otto secondi — un'apertura bloccata non fallisce e non si risolve,
      **resta lì**, ed è il caso in cui la pagina bianca durerebbe per sempre. Quattro schermate
      verificate a schermo, non dedotte
- [x] **La chiave del servizio di routing è uscita da `Settings`, e quindi dal backup.** Vive in
      `src/services/apiKey.ts`, fuori dalle tabelle Dexie: è esclusa dall'esportazione **per
      costruzione** e non per una lista da ricordare. Esportazione e importazione lo dicono. La riga
      già scritta da chi la chiave l'aveva viene ripulita una volta sola da
      `settingsRepo.takeLegacyOrsApiKey()` — **verificato** su un archivio preparato apposta: la
      chiave lascia la riga e ricompare nel campo, funzionante. Nessuna `version(2)`: quel campo non
      era indicizzato

### Ciò che deve entrare nella prima `version(2)` · blocco 4

Il [blocco 4](17-manutenzioni-scadenze.md) apre la **prima migrazione dello schema della storia del
progetto**. Due cose costano poco dentro una migrazione già in corso e molto in una dedicata, quindi
o viaggiano con lei o non si fanno adesso.

> **Due caselle di questa sezione sono state anticipate al blocco 3, e solo due.** L'innalzamento
> del file di backup e il campione congelato sono usciti di qui il 19 agosto perché erano l'unica
> parte che **diventava più cara ogni giorno**: dal blocco 4 in poi esistono file esportati che
> nessuno saprebbe più leggere, e il campione v1 va catturato finché v1 è la forma in circolazione.
> `companyId` e `archivedAt` **restano dove sono**: non deperiscono, e il blocco 3 non li ha
> toccati. Il blocco 4 eredita quindi una catena che esiste già, e le aggiunge un passo `2→3`
> invece di costruirla — vedi [D31](00-decisioni-tecniche.md).
>
> **E la `version(2)` di Dexie non è stata anticipata affatto**: i quattro campi del blocco 3 non
> sono indicizzati, quindi non c'è nulla da migrare. La prima resta questa.

**Che cosa NON entra, e perché va detto:** `updatedAt` su tutte le entità e la separazione di
`Settings` sono stati valutati per questa migrazione e **spostati**. Il primo non ha alcun
consumatore finché i dati vivono in un posto solo, e quando servirà si azzererà a _adesso_ senza
perdere nulla di importante; la seconda risolve un difetto che morde nel **blocco 5**, dove due
aziende smettono di condividere un solo prezzo del gasolio, ed è lì che va. Registrarlo serve a non
riproporli a ogni revisione.

> **La separazione di `Settings` è stata fatta**, nella `version(3)` del blocco 5 — la sezione qui
> sotto. `updatedAt` resta dov'era, e per lo stesso motivo di allora.

- [x] **La catena di innalzamento del file di backup, prima della validazione.** _Fatta nel blocco 3._ `src/db/backupUpgrades.ts`, puro e senza Dexie, entra in `readValidatedBackup` **prima**
      di `safeParse`; il gate «file troppo nuovo» si è spostato lì da `importAll`, così tutta la
      logica di versione sta in un posto solo. Il passo `v1→v2` è **dichiaratamente identità** — i
      campi nuovi sono opzionali — ma esiste, e un buco nel registro solleva invece di passare
      oltre in silenzio: il perché sta in [D31](00-decisioni-tecniche.md). Il testo originale
      resta qui sotto perché descrive il problema, che è la parte che non invecchia.
      `backupDataSchema` è uno `z.object` con le tabelle come chiavi **obbligatorie**: nel momento in
      cui le due tabelle della manutenzione vi entrano, ogni file esportato prima di quel giorno
      fallisce `safeParse` e l'applicazione risponde «il file non è un backup valido». Non è una
      previsione, è la conseguenza meccanica di una casella già scritta. Servono funzioni pure
      `v1→v2` applicate all'oggetto JSON **prima** di validarlo — non un motore di migrazione — e i
      valori predefiniti vanno scritti in un modulo unico condiviso con l'`upgrade()` di Dexie, o la
      riga migrata dal database e quella migrata dal file divergono al primo campo
- [x] **Un backup campione per versione di schema**, tenuto nel repository come dato di prova.
      _Fatto nel blocco 3._ `src/db/backup-v1.fixture.json` è un file nella forma che
      l'esportazione produceva **prima** del blocco 3, e va catturato adesso proprio perché è la
      forma oggi in circolazione. È ciò che rende verificabile la casella «test di migrazione» qui
      sotto — che ora ha su cui girare, per il lato file
- [x] **`companyId` su `Stop` e `VehicleRoute`**, indicizzato, riempito nell'`upgrade` risalendo dal
      viaggio e scritto dai repository in creazione, mai dai chiamanti. _Fatto nel blocco 4._
      `useCompanyStops` e `useCompanyRoutes` ora partono da un indice invece di leggere le tabelle
      intere di tutte le aziende. Una riga **orfana** resta senza `companyId` e la respinge la
      validazione dicendo dove: attaccarla a un'azienda scelta a caso metterebbe la tappa di
      qualcuno dentro i conti di qualcun altro, in silenzio. Sono le uniche due entità che
      non lo portano, e l'appartenenza si deduce solo passando da `Trip`: è il motivo per cui
      `useCompanyRoutes` e `useCompanyStops` leggono **le tabelle intere di tutte le aziende** e
      filtrano in JavaScript — su `routes` ogni riga trascina la geometria del percorso. Paga per
      intero anche se il progetto resta locale per sempre, ed è la ragione per cui entra qui e non
      fra le cose rimandate. L'invariante che rende sicura la denormalizzazione va scritta:
      **un viaggio non cambia mai azienda**
- [x] **`archivedAt` su `Vehicle`, `Depot` e `Place`** — [D26](00-decisioni-tecniche.md): un
      meccanismo unico invece di tre soluzioni inventate una per entità. _Fatto nel blocco 4._ È
      `IsoDate | null` **obbligatorio** e non opzionale, come l'ADR scrive: `null` è un valore che la
      riga porta scritto, l'assenza no, e due modi di dire la stessa cosa sono uno di troppo. Il
      prezzo è dichiarato — da qui in poi ogni file di backup più vecchio ha bisogno che il passo di
      innalzamento glielo materializzi, o fallisce la validazione

### La separazione di `Settings` · blocco 5

> **Chiusa il 19 agosto 2026**, nella `version(3)` di Dexie. È la casella che questo documento aveva
> rimandato dal blocco 4 con il motivo scritto, ed è arrivata dove doveva —
> [D33](00-decisioni-tecniche.md).

- [x] **`Settings` smette di essere una riga sola per tutte le aziende.** I prezzi dei carburanti
      diventano la tabella `fuelPrices`, una riga per (azienda, carburante, giorno di validità); le
      tre tariffe operative diventano `companySettings`, con `companyId` come chiave primaria. Nella
      riga globale restano `currency`, `theme` e `activeCompanyId`, e il criterio che decide che cosa
      può rientrarci è scritto: **se cambiando azienda la risposta cambia, non appartiene lì**. La
      migrazione copia il valore condiviso su ogni azienda e lo data al giorno in cui gira, così
      nessun consuntivo cambia — verificato nel browser, 60.218 € e 59.259 € identici prima e dopo.
      Il file di backup passa alla **4** con il proprio passo `3→4`, mentre Dexie passa alla **3**:
      i due numeri restano diversi di uno, come [D31](00-decisioni-tecniche.md) pretende

### Test

- [x] Test dei repository su database in memoria. **Chiuso dal blocco 7**: `src/db/repositories.test.ts`,
      su Dexie reale sopra `fake-indexeddb` — non oggetti finti — copre `depotRepo`, `placeRepo` e
      `vehicleRepo` (create/update/archive/unarchive/dependents/remove, più `duplicate` sul mezzo)
- [x] Test del ciclo export → import (i dati devono tornare identici). **Chiuso dal blocco 7**:
      `src/db/backup.test.ts` verifica `exportAll()` → `importAll()` su tutte e tredici le tabelle di
      `BACKUP_TABLES`, confrontando il contenuto e non solo il conteggio, più un caso di sostituzione
      integrale di un archivio già popolato
- [x] Test di migrazione da versione precedente dello schema. Il lato file e il lato Dexie **delle
      funzioni pure** erano già collaudati (venticinque casi in `backupUpgrades.test.ts`, sedici in
      `maintenanceMigration.test.ts`, diciannove in `pricingMigration.test.ts`). **Il pezzo che mancava,
      e che il blocco 7 chiude**: `src/db/dbUpgrade.test.ts` semina un'istanza Dexie reale alla forma
      `version(1)` (classe locale identica allo schema storico, popolata dal campione
      `backup-v1.fixture.json`) e la riapre con la `TruckTrackDb` vera, verificando che `upgradeToV2`/
      `upgradeToV3` **girino** e producano le righe attese — non più solo provato a mano nel browser

## Definizione di completato

I dati dimostrativi si caricano, si leggono da tutte le pagine e sopravvivono al ricaricamento
della pagina. L'export produce un JSON che, reimportato in un database vuoto, ricostruisce
esattamente lo stato precedente.

## Rilievi della verifica del 18 agosto 2026

> **Cinque di questi sei rilievi sono superati dal codice**, e la rilettura del blocco 6 ter e il
> blocco 7 li hanno barrati invece di lasciarli a mentire: un rilievo vecchio che descrive un
> difetto già chiuso è indistinguibile da uno vivo, e chi legge non ha modo di saperlo senza
> rifare la verifica.

- ~~**`MaintenanceRecord` non esiste.**~~ **Esiste dal blocco 4**, in `src/entities/maintenance.ts`,
  con la propria tabella Dexie e il proprio schema Zod.
- ~~**Nemmeno la finestra oraria su `Stop` esiste.**~~ **Esiste dal blocco 3**, `Stop.timeWindow` in
  minuti dalla mezzanotte — [D31](00-decisioni-tecniche.md).
- **L'interfaccia astratta dei repository non c'è.** I repository sono oggetti `const` concreti. È il
  punto dichiarato del layer — senza un tipo che una futura `HttpRepository` possa implementare, la
  promessa di [D04](00-decisioni-tecniche.md) resta verbale.
- ~~**Le migrazioni non esistono.**~~ **Esistono su entrambi i lati.** Dexie è passata alla
  `version(2)` con il blocco 4 e alla `version(3)` con il blocco 5, con due `upgrade()` veri; il
  lato file ha la propria catena, e `SCHEMA_VERSION` si chiama `BACKUP_SCHEMA_VERSION` proprio per
  non farlo confondere con l'altro — [D31](00-decisioni-tecniche.md). La casella qui sopra è stata
  alzata di conseguenza dal blocco 6 ter.
- ~~**`src/app/data.ts` interroga Dexie direttamente**, senza passare dai repository.~~ **Chiuso dal
  blocco 7**: ogni hook passa da `src/db/repositories.ts`, i due metodi `listByCompany` mancanti
  (`stopRepo`, `routeRepo`) sono stati aggiunti, e `DECLARED_EXCEPTIONS` in `scripts/guardrails.mjs`
  è tornato vuoto — vedi [D15](00-decisioni-tecniche.md).
- ~~**I test mancano tutti e tre**, e prima ancora manca l'infrastruttura.~~ **Chiuso dal blocco 7**:
  `fake-indexeddb` e `environment: 'jsdom'` esistono, e i tre test della sezione qui sopra sono
  scritti — compreso l'`upgrade()` di Dexie, prima provato solo a mano nel browser.

## Note

L'export/import non è un extra: IndexedDB vive nel profilo del browser e sparisce se
l'utente svuota i dati del sito. Finché non esiste il server dello Step 12, il backup
manuale è l'unica rete di sicurezza.
