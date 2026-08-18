# Step 00 — Decisioni tecniche

> Stato: **[x] Completato** — decisioni prese e confermate.

Questo documento è l'ADR (Architecture Decision Record) del progetto: registra _cosa_ è
stato scelto e soprattutto _perché_, così tra sei mesi non si rimette in discussione tutto
da capo. Ogni modifica a queste scelte va annotata in fondo, nel changelog.

---

## D01 — Stack applicativo

**Scelta:** Vite + React 19 + TypeScript in `strict` mode.

**Perché:** è il requisito di partenza (React + TS) e Vite è oggi il build tool di
riferimento per SPA React; ha inoltre il percorso più liscio verso Electron (`electron-vite`
riusa la stessa configurazione praticamente invariata).

**Conseguenza:** il codice resta 100% web standard. Nessuna API browser esotica senza un
wrapper, così il porting a Electron non richiede riscritture.

---

## D02 — Provider mappe, geocoding e routing

**Scelta:** **OpenRouteService** (ORS) per geocoding, calcolo itinerario e matrice
distanze. **MapLibre GL JS** per il rendering della mappa.

**Perché:**

- È tra i pochi servizi gratuiti a esporre il profilo `driving-hgv` (mezzi pesanti), con
  parametri reali di peso, altezza, larghezza, lunghezza, numero assi e merci pericolose.
  Senza questo, un route planner per camion calcola percorsi che un camion non può fare.
- Free tier di ~2.000 richieste/giorno con semplice API key (nessuna carta di credito).
- Espone anche `/v2/matrix` (matrice distanze/tempi) e `/optimization`: entrambi necessari
  per l'ottimizzazione multi-mezzo dello Step 07.
- È interamente self-hostabile (Docker) se un domani i limiti diventassero stretti: nessun
  lock-in commerciale.

**Alternative scartate:** Google Maps (nessun profilo camion, e i suoi Terms vietano di
renderizzare risultati Google su mappe non-Google); Mapbox (nessun profilo camion);
HERE (tecnicamente il migliore per il trasporto merci, ma free tier più ristretto e API
più complessa — resta il candidato naturale per un futuro upgrade a pagamento).

**Conseguenza:** tutte le chiamate esterne passano da un unico modulo `services/routing/`
con interfaccia astratta `RoutingProvider`. Sostituire ORS con HERE domani significa
scrivere una nuova implementazione dell'interfaccia, non toccare la UI.

**Da fare in Step 01:** l'utente inserisce la propria API key ORS nelle impostazioni
dell'app; la chiave viene salvata in locale e **non** finisce mai nel repository.

---

## D03 — Tiles della mappa

**Scelta:** partenza con tiles raster OpenStreetMap standard in sviluppo, con astrazione
per cambiare provider dalle impostazioni.

**Attenzione:** i tile server pubblici di OSM hanno una _tile usage policy_ che vieta
l'uso applicativo pesante. Prima di qualsiasi distribuzione reale va sostituito con
MapTiler, Carto o Protomaps (tutti con free tier adeguato). Registrato come rischio in
[rischi-e-note.md](rischi-e-note.md).

---

## D04 — Persistenza locale

**Scelta:** **IndexedDB tramite Dexie**, dietro un layer **Repository**.

**Perché:**

- Funziona in modo identico nel browser e dentro Electron, senza moduli nativi da
  ricompilare per Mac e Windows separatamente.
- Dexie offre `useLiveQuery`, che rende la UI reattiva ai cambiamenti del database senza
  dover gestire manualmente uno stato globale duplicato.
- Capienza ampia: geometrie di percorso e storico anni di viaggi non sono un problema.

**Il layer Repository è la parte importante.** La UI non conosce Dexie: chiama
`vehicleRepository.list(companyId)`. Quando arriverà il server centralizzato (Step 12), si
scrive `HttpVehicleRepository` con la stessa firma e la UI resta identica. Questa singola
scelta è ciò che rende lo Step 12 fattibile invece che una riscrittura.

**Conseguenza:** serve una strategia di backup, perché IndexedDB vive nel profilo del
browser e si può perdere svuotando i dati del sito. Export/import JSON completo è un task
obbligatorio dello Step 02, non un extra.

---

## D05 — Ottimizzazione multi-mezzo

**Scelta:** euristica implementata internamente, eseguita in un **Web Worker**.

**Algoritmo:** Clarke-Wright savings (costruzione) seguito da miglioramento locale con
2-opt e Or-opt intra-percorso, più relocate e swap tra percorsi diversi.

**Perché non un solver esterno:** l'app deve funzionare offline e senza dipendere da limiti
di richieste altrui. L'euristica scelta dà risultati buoni (tipicamente entro il 5-10%
dall'ottimo) fino a circa 100 tappe, che copre ampiamente lo scenario di una flotta
aziendale. Il Web Worker evita che il calcolo blocchi l'interfaccia.

**Vincoli che l'implementazione deve rispettare:** capacità in kg e m³, tipo di mezzo
richiesto per singola tappa (la richiesta esplicita "mezzo pesante per carico pesante al
posto di un furgone"), durata massima del turno, e — punto chiave — la funzione obiettivo
minimizza il **costo in euro**, non i chilometri. Due mezzi con consumi diversi rendono la
soluzione a chilometri minimi diversa da quella a costo minimo.

**Estendibilità:** l'ottimizzatore espone un'interfaccia `Optimizer`, così affiancare
VROOM o un solver commerciale in futuro è un plugin, non un rifacimento.

---

## D06 — Interfaccia utente

**Scelta:** Tailwind CSS + shadcn/ui. Lingua italiana, con i18next già configurato.

**Perché shadcn/ui:** i componenti vengono copiati dentro il progetto invece di essere
importati da una dipendenza. Per un gestionale con tabelle dense, form complessi e una
mappa a tutto schermo, poter modificare il componente riga per riga vale più della comodità
di una libreria chiusa. Bundle finale più leggero, nessun tema da combattere.

**Sull'internazionalizzazione — decisione rivista in fase di realizzazione.** L'intenzione
iniziale era configurare i18next fin da subito. Alla prova dei fatti, l'indirizzamento di
ogni singola stringa attraverso una libreria di traduzione, con una sola lingua attiva,
aggiungeva cerimonia senza dare nulla in cambio. La scelta effettiva è: vocabolario di
dominio centralizzato (etichette delle tipologie di mezzo, degli stati, dei carburanti,
formattazioni) in moduli condivisi, e testi di pagina scritti direttamente nei componenti.
Il passaggio a i18next resta meccanico perché la parte ricorrente è già centralizzata.
La dipendenza da i18next è stata rimossa: si reintroduce quando servirà una seconda lingua.

---

## D07 — Stato applicativo

**Scelta:** Dexie `useLiveQuery` per i dati persistiti, **Zustand** per lo stato di
interfaccia (company attiva, selezione sulla mappa, pannelli aperti, preferenze di vista).

**Perché:** non serve un client HTTP cache come TanStack Query finché i dati sono locali;
il database _è_ la fonte di verità e Dexie la espone già in modo reattivo. Zustand copre il
resto con pochissimo boilerplate.

---

## D08 — Qualità e test

**Scelta:** ESLint + Prettier, Vitest + Testing Library per i test unitari, Playwright
rimandato alla fine dello Step 06.

**Priorità di test:** la logica di dominio va coperta bene (calcolo costi, algoritmi di
ottimizzazione, conversioni geografiche, validazione). Sono funzioni pure, facili da
testare e costose da sbagliare in silenzio. I componenti di UI si testano solo dove
contengono logica non banale.

---

## D09 — Struttura delle cartelle

**Scelta:** organizzazione **per feature**, non per tipo di file.

```
src/
  app/          # bootstrap, router, provider globali, layout
  entities/     # tipi TypeScript + schemi Zod del dominio
  db/           # Dexie, repository, migrazioni, seed, backup
  features/     # una cartella per dominio funzionale
    companies/  vehicles/  places/  trips/  optimization/  costs/  reports/  settings/
  services/     # client esterni: routing, geocoding, export
  workers/      # Web Worker (ottimizzatore)
  components/   # componenti condivisi + ui/ (shadcn)
  lib/          # utility pure: formattazione, geo, date, id
  i18n/         # traduzioni
```

**Perché:** in un gestionale si lavora quasi sempre su un dominio alla volta ("sistemo i
mezzi", "sistemo i report"). Tenere tipo, form, lista e logica di un dominio nella stessa
cartella riduce drasticamente il salto tra file.

---

---

## D10 — Versione di MapLibre

**Scelta:** `maplibre-gl` bloccato alla **5.24**, non alla 6.

**Perché:** la 6 è un major appena uscito che ha rifatto la gestione interna delle sorgenti.
In fase di realizzazione produceva l'errore interno _"There is no tile manager with ID..."_
anche su uno stile raster minimo creato fuori dall'applicazione. La 5.24 è la linea stabile
con anni di utilizzo sul campo. Si valuterà il passaggio alla 6 quando sarà assestata; le
API che usiamo sono le stesse.

**Nota di metodo, utile in futuro:** durante la diagnosi il browser di anteprima automatico
riportava `document.hidden = true` e non eseguiva alcun frame di `requestAnimationFrame`.
MapLibre disegna e richiede le tile solo dentro quel ciclo, quindi il canvas restava nero
per un motivo che non c'entrava nulla con il codice. Quando la mappa sembra non funzionare,
il primo controllo è che il ciclo di animazione stia effettivamente girando.

---

---

## D11 — Libreria di componenti: Radix Primitives, non la CLI di shadcn

**Scelta:** i primitivi **Radix UI** installati come normali dipendenze npm e usati _dentro_ i
wrapper già esistenti in `src/components/ui/`. Il codice di shadcn/ui resta un riferimento da
leggere, mai da incollare.

**Questa decisione rivede D06 e riscrive lo Step 14**, che raccomandavano shadcn/ui. La
raccomandazione originale poggiava sulla premessa che «i token colore già definiti si riusano senza
modifiche»: alla verifica quella premessa è risultata falsa. Le ragioni, tutte misurate sul codice:

1. **L'accessibilità di shadcn _è_ Radix.** Lo strato di stili non aggiunge nulla su quel fronte, e
   gli stili vengono comunque riscritti dalla ripittura monocromatica (D12).
2. **`src/components/ui/` è già il confine giusto.** Sostituire l'interno di `Dialog`, `Tabs` e
   `Switch` con Radix costa **zero call site modificati** su 233 distribuiti in 43 file. È lo stesso
   schema già scelto in D02 (`RoutingProvider`) e D04 (layer Repository).
3. **Collisione di nomi su macOS.** Il filesystem è case-insensitive: `ls src/components/ui/button.tsx`
   risolve su `Button.tsx`. `shadcn add button` sovrascriverebbe in silenzio il componente esistente.
   Sono 9 le collisioni su 21 nomi.
4. **Conflitto frontale con H2 e H3.** Il formato nativo di shadcn dichiara più componenti per file:
   `dialog.tsx` 10, `select.tsx` 10, `dropdown-menu.tsx` 15, `sidebar.tsx` 23 componenti e ~650
   righe. O si esenta una cartella da regole dichiarate «non discrezionali», o si spezzano a mano i
   file — perdendo l'unico percorso di aggiornamento che shadcn possiede (`add` di nuovo, più diff
   manuale).
5. **Asimmetria di manutenzione.** Da dipendenza a codice copiato si torna sempre: si vendorizza il
   singolo primitivo il giorno in cui serve davvero. Dal codice copiato e poi ritoccato per farlo
   stare nelle regole del progetto non si torna più: è un fork da mantenere a mano per sempre.
6. **La base di shadcn è cambiata.** Da luglio 2026 il default è **Base UI** (di MUI), non più Radix.
   Radix non è deprecato e continua a ricevere ogni aggiornamento, ma `npx shadcn init` alla cieca
   porterebbe oggi su una libreria stabile da otto mesi invece che su una con anni di uso sul campo.

**Cosa NON si migra:** il `<select>` nativo. Da tastiera è superiore a qualunque reimplementazione
— ricerca digitando le prime lettere, Alt+Freccia, Home/End, e su mobile il selettore di sistema.
Radix Select costerebbe 9 call site riscritti e 5 valori sentinella, perché vieta `<option value="">`.

**Conseguenza:** i wrapper in `src/components/ui/` restano l'unico punto in cui la UI conosce la
libreria sottostante. Cambiare Radix con altro domani significa riscrivere quei file, non le pagine.

---

## D12 — Identità visiva monocromatica

**Scelta:** interfaccia in **bianco e nero**. Logo, pulsanti, chiamate all'azione, KPI, tabelle e
grafici non usano colore. Il colore sopravvive **esclusivamente per comunicare uno stato**:
scadenza superata, mezzo fermo, costo in aumento.

**Perché:** in uno strumento usato molte ore al giorno il colore decorativo è rumore che compete con
il colore informativo. Riservandolo agli stati, quando qualcosa diventa rosso lo si vede davvero.

**Due eccezioni dichiarate, entrambe di leggibilità e non di gusto:**

- **La traccia sulla mappa** è nera con bordo bianco. Le tile OSM sono beige, grigie e verdi: una
  linea puramente nera o puramente bianca vi sparisce dentro. Il doppio tratto è la soluzione
  cartografica classica e resta monocromatica.
- **Le serie dei grafici** usano una rampa di grigi fino a quattro serie, con il **campione di
  grigio attaccato al proprio nome**. Oltre le quattro i grigi non si distinguono più; e una legenda
  staccata dal grafico costringerebbe l'occhio a trasportare una tonalità da una parte all'altra
  della schermata, che è esattamente ciò che in monocromatico non funziona.

**Conseguenza:** il token `--accent` del progetto (l'arancione d'azione) diventa `--primary`, insieme
a `--accent-fg`, `--accent-hover` e `--accent-soft`. Vanno aggiornati anche quattro riferimenti CSS
grezzi che non sono classi Tailwind e quindi sfuggono a una ricerca sulle classi: `--ring`,
`::selection` e `:focus-visible` in `src/index.css`.

---

## D13 — Niente si muove quando la scheda è considerata nascosta

**Osservazione di metodo**, estensione della nota già scritta in D10 per MapLibre. Vale ogni volta
che si verifica l'applicazione in un browser automatico, dove `document.hidden` è `true`.

In quella condizione **il browser non esegue `requestAnimationFrame`, non fa avanzare le animazioni
CSS e non fa avanzare le transizioni CSS.** Tre conseguenze osservate sul campo, tutte scambiate
inizialmente per difetti del codice:

1. **I grafici Recharts appaiono vuoti.** Assi ed etichette ci sono, barre e linee no: gli elementi
   esistono nel DOM ma con altezza nulla, perché l'animazione d'ingresso non parte.
2. **Le transizioni restano ferme al valore di partenza.** Un campo marcato come non valido continua
   a mostrare il bordo grigio, perché `transition-colors` è in sospeso e non arriva mai a
   destinazione. Il valore giusto si legge solo azzerando la transizione.
3. **Gli elementi a comparsa possono non smontarsi.** Radix attende `animationend` prima di
   rimuovere un contenuto: se l'animazione non avanza, l'evento non arriva. Questo però è anche un
   difetto reale quando l'animazione ha `fill-mode: both` e resta applicata da chiusa — vedi la
   regola in CLAUDE.md.
4. **Nessuna notifica di ridimensionamento viene mai consegnata**, aggiunta il 18 agosto 2026
   lavorando allo Step 16A. Cambiando la larghezza della finestra non arrivano né l'evento
   `resize`, né l'evento `change` di una `matchMedia`, né la callback di un `ResizeObserver` —
   nemmeno quella iniziale. Non è un difetto a sé: tutte e tre vengono consegnate durante il passo
   di aggiornamento del rendering, che è precisamente ciò che non gira. Il valore di
   `matchMedia(...).matches` invece **cambia**, quindi la condizione si può verificare anche lì:
   si può misurare il predicato, non la consegna della notifica.

**Come distinguere un difetto vero da un artefatto:** duplicare l'elemento con `cloneNode` e
misurare il duplicato. Il clone nasce già al valore finale, senza transizioni in sospeso: se il
clone è corretto e l'originale no, non c'è nulla da correggere nel codice.

---

## D14 — Il piano si ordina per lavoro, non per numero

**Scelta:** gli step restano numerati come sono — sono unità di _argomento_ e i numeri sono
citati ovunque — ma il lavoro si esegue in **blocchi**, che li attraversano. La sequenza sta
in [README.md](README.md); qui c'è il motivo di ogni spostamento.

**Il criterio è uno solo: togliere lavoro doppio.** Non "raggruppare per affinità", non
"prima le cose facili". Ogni riga qui sotto risponde alla domanda _che cosa verrebbe fatto
due volte se lasciassimo l'ordine di prima?_

### Gli spostamenti, con la prova

**16A prima di tutto il resto (era ultimo).** Il progetto ha **24 utility responsive su 137
file** e **14 griglie a colonne fisse non condizionate**: non esiste una convenzione di
impaginazione da far ereditare a una schermata nuova. I blocchi 3, 5, 6 e 9 costruiscono
quattro schermate nuove — dialogo di dettaglio tappa, storico dei prezzi, pannello di
ripartizione, area personale. Costruirle prima delle convenzioni significa costruirle due
volte. Lo Step 16 non porta funzionalità e si fa lo stesso adesso: **il suo ritorno non è
una funzione, è il lavoro che non si rifà.**

**16B resta dov'era, cioè in fondo (e viene separato da 16A).** È il rovescio esatto dello
stesso argomento, ed è la ragione per cui lo Step 16 va spezzato invece che semplicemente
anticipato. Il pianificatore è la schermata che XX(ripartizione fra i mezzi) devono riscrivere. Renderlo responsive prima di loro è
esattamente il lavoro doppio che 16A serve a evitare, fatto al contrario. Il documento dello
Step 16 lo diceva già nel suo ordine interno — «il pianificatore è il caso difficile e va
deciso prima di essere scritto» — ma lo diceva solo di sé stesso: messo accanto al resto del
piano quel "per ultimo" diventa un vincolo verso gli altri blocchi, non una preferenza.

**06 (dettaglio tappa) prima di 07 (ripartizione).** È lo spostamento che vale di più.
`assignStopsToVehicles` è già scritta, con i vincoli di kg, m³ e tipologia implementati e le
motivazioni delle tappe non assegnabili già formulate — e ha **zero chiamanti**. Sembra che
manchi solo un pannello. Non è così: `stopRepo.update` non ha un solo chiamante in tutto il
progetto, quindi **ogni tappa creata dall'interfaccia nasce con `demandKg` 0, `demandM3` 0 e
nessuna tipologia richiesta, e resta così per sempre.** Un pannello di ottimizzazione
costruito su questi dati mostrerebbe vincoli che non possono mai mordere: si vedrebbe
funzionare, e andrebbe rifatto il giorno in cui i carichi diventano veri. Un solo dialogo di
dettaglio tappa sblocca tre caselle dello Step 06 e rende sensato l'intero Step 07.

**08 (costi) prima di 07 (ripartizione).** Due motivi indipendenti, entrambi misurati.
Il primo: la funzione obiettivo dell'ottimizzatore **minimizza metri, non euro** — è il
tratto che le note dello Step 07 indicano come distintivo del modulo, e non è realizzato.
Il secondo, più insidioso: `optimizer.ts` non importa `costs.ts`, ha una propria `costPerKm`
che duplica la logica carburante + pedaggi e **ignora il costo fisso e il costo autista**.
Finché restano due formule, ogni modifica al modello dei costi — il prezzo storicizzato, il
plug-in — va applicata due volte, e se se ne dimentica una l'ottimizzatore assegna le tappe
a costi diversi da quelli che poi rendiconta. La correzione giusta non è allinearle: è farne
sparire una.

**08 (costi) prima di 09 (report).** Il prezzo carburante non è storicizzato, benché la
casella fosse spuntata: `CostInput` non riceve nemmeno una data. La conseguenza esce dallo
Step 08 — `analytics.ts` costruisce le serie mensili **rivalorizzando ogni viaggio passato
al prezzo di oggi**. Continuare a costruire report sopra questi numeri significa rifarli
quando i numeri diventano giusti.

**La motorizzazione ibrida e plug-in passa da 03 a 08.** Erano nove caselle in due
documenti per lo stesso lavoro: quattro nello Step 03, cinque nello Step 08 con il modello a
due fonti di energia. Lo stesso lavoro contato due volte. Vive nello Step 08, dove sta il
modello dei costi che ne è la sostanza. Nello Step 03 resta il **contrassegno visivo**, che
non dipende dal modello e si può fare già oggi sui cinque valori esistenti.

**L'esportazione CSV e PDF passa da 09 a 10.** Stesso schema: due caselle nello Step 09,
sei nello Step 10, per lo stesso generatore. Non essendo di nessuno dei due, non è stata
fatta da nessuno dei due. Tappe, rendiconto costi e serie dei grafici sono tre chiamanti
di un modulo solo.

**15 (proprietario esplicito) prima di 13 (account e condivisione), ma non fusi.**
L'ipotesi che fossero la stessa modifica **non regge alla verifica, e va corretta**: lo
Step 15 cambia lo schema Dexie locale — `Vehicle.companyId` obbligatorio diventa un
proprietario polimorfo, con `version(2)` e `upgrade`, e con esso vanno rivisti gli schemi
Zod, il backup, tutti i repository e i tredici accessi diretti degli hook di lettura. Lo
Step 13 introduce un archivio **remoto** con tabelle `profiles` e `memberships`. Sono due
modifiche diverse. Quello che condividono è il concetto di _titolare di un dato_, ed è
sufficiente a fissarne l'ordine: **prima il proprietario esplicito in locale, poi la
membership remota che vi si appoggia.** L'ordine inverso migra due volte lo stesso schema.

> **Superato da [D23](00-decisioni-tecniche.md), il 18 agosto 2026.** Il committente ha cancellato
> il proprietario polimorfo: `Company` resta l'unico titolare. Senza quella migrazione, il motivo
> scritto qui sopra — «l'ordine inverso migra due volte lo stesso schema» — non esiste più. I due
> step restano in quest'ordine perché non c'è ragione di cambiarlo, ma non sono più legati.

**03, 04 e 05 residui scendono al blocco 7.** Non è una retrocessione: sono il lavoro più
ampio rimasto e non bloccano nessuno. Con una sola eccezione da tenere d'occhio — la
**gestione delle sedi**, che è la dipendenza della "sede base" del mezzo ed è il punto di
partenza di ogni viaggio. `Depot`, `depotSchema` e `depotRepo` esistono completi e non li
chiama nessuno in scrittura: è lavoro di sola interfaccia.

**Conseguenza:** ogni file di step porta in testa la propria posizione nella sequenza. Se un
blocco si sposta ancora, si aggiornano la tabella del README e quelle intestazioni, e il
motivo si scrive qui.

---

## D15 — Il backup vive dentro `src/db/`, e H4 aveva una terza violazione non censita

**Scelta:** `backup.ts` e `backupSchema.ts` (con i test) si spostano da `src/services/` a
`src/db/`. `src/services/cache.ts` **resta dov'è** e riceve il suo accesso al database da
un repository, non dall'istanza Dexie.

**Perché lo spostamento e non un repository anche per il backup:** [D09](#d09--struttura-delle-cartelle)
colloca già "backup" dentro `db/`. Il backup non è un servizio esterno: è un'operazione
sull'intero database, che ha bisogno di `db.transaction` su otto tabelle insieme. Passarla
dai repository significherebbe inventare un repository che espone la transazione — cioè
riesportare Dexie con un altro nome. Spostare il file mette il codice dalla parte del
confine in cui già opera.

**Effetto collaterale che ripaga da solo:** `backupSchema.ts` duplicava a mano l'elenco delle
tabelle di `backup.ts` _proprio per non violare H4_, con un commento che avvertiva di
tenerli allineati. Con entrambi i file dentro `src/db/` la duplicazione non serve più:
l'elenco torna a essere uno solo.

**Per `cache.ts` la scelta è diversa perché il problema è diverso.** `apiCache` e `apiUsage`
non sono tabelle di dominio: sono infrastruttura di quota. Spostare `cache.ts` dentro
`src/db/` contraddirebbe H5, che ne fa il punto obbligato di ogni chiamata esterna, e ne
farebbe un modulo di database che sa di HTTP. Meglio il contrario: il repository sta in
`src/db/repositories.ts` accanto agli altri, e `cache.ts` lo usa.

**La terza violazione, che nessun documento aveva censito:** `src/app/data.ts` importa
`@/db/db` e interroga Dexie direttamente in tredici punti, ed è importato da **17 file**. È
una violazione H4 più grande delle due dichiarate messe insieme, e nasce da una tensione
dentro `CLAUDE.md`, che da un lato colloca gli hook di lettura in `data.ts` e dall'altro
vieta l'import. La tensione si scioglie distinguendo: `dexie-react-hooks` è la libreria di
reattività di React e resta lecita in `data.ts`; l'istanza `db` no. **Non è lavoro
meccanico** — due hook fanno join a mano fra viaggi, percorsi e tappe che i repository non
espongono — quindi non entra nel blocco 1 con gli altri: è registrato nello Step 02 e va
fatto nel blocco 7, insieme al resto del lavoro sul layer dati. L'hook dei guardrail lo
segnalerà a ogni modifica del file, ed è corretto che lo faccia.

---

## D16 — `Company.color` si rimuove

**Scelta:** il campo `color` sparisce da `Company`, dallo schema Zod, dalle fixture, dal
seed e dal form. Non viene riusato per altro.

**Perché non tenerlo:** era la tinta identificativa dell'azienda, e [D12](#d12--identità-visiva-monocromatica)
l'ha resa priva di effetto — la tessera dell'azienda identifica l'iniziale, non un colore.
Il campo è rimasto **scritto e mai letto**: il form continuava a salvare un valore
predefinito che nessun componente rende. Un campo che si scrive e non si legge è peggio di
un campo assente, perché il prossimo lettore del modello presume che serva a qualcosa.

**Perché non riusarlo:** riusare un campo cambiandogli il significato lascia il nome
sbagliato addosso al dato per sempre. Se domani servirà un contrassegno per azienda, avrà un
nome che dice cosa è.

**Costo verificato prima di procedere:** otto punti, nessuna migrazione Dexie. Gli indici
dichiarati (`companies: 'id, name'`) non citano `color`, e IndexedDB salva l'oggetto intero:
togliere una proprietà non indicizzata non cambia lo schema del database. `SCHEMA_VERSION`
non si tocca — è la versione del _file di backup_, e i backup vecchi che contengono `color`
continuano a validare, perché Zod scarta di default le chiavi ignote. Le righe già in
IndexedDB conserveranno un `color` orfano finché non vengono riscritte: innocuo, perché
nessuno lo legge.

---

## D17 — Un linter che non dipende dal compilatore, e Prettier misurato sul codice

**Scelta:** **oxlint** come linter, **Prettier** come formattatore, configurato sui numeri del
codice esistente e non sui valori predefiniti.

**Perché adesso:** `package.json` dichiarava `"lint": "eslint ."` da sempre, ma ESLint non era
installato: lo script falliva, e la Definizione di completato dello Step 01 — «`npm run lint`
passa pulito» — non era verificabile. Uno script che non si può eseguire è peggio di uno script
assente, perché sembra una garanzia.

### Perché non ESLint, che era la scelta di D08

Non è una preferenza: è un blocco a monte, verificato e non supposto.

`typescript-eslint` **rifiuta esplicitamente TypeScript 7**, e il progetto è su 7.0.2. Il
controllo è nel suo stesso codice e solleva un errore prima ancora di leggere la configurazione;
il supporto per TypeScript ≥ 7.1 è tracciato in
[typescript-eslint#10940](https://github.com/typescript-eslint/typescript-eslint/issues/10940).
Nessuna release lo supporta, nemmeno le prerelease: l'ultima stabile e l'ultima alpha dichiarano
entrambe `typescript: >=4.8.4 <6.1.0`.

La strada affiancata suggerita da Microsoft — tenere l'API di TypeScript 6 accanto alla 7 — **non
è esprimibile in `package.json`**. È stata provata: npm non annida un pacchetto che esiste già in
radice quando è dichiarato come _peer_, quindi le `overrides` lasciano l'albero a 7.0.2 e si
limitano a marcarlo `invalid`. Restava installare a mano un secondo compilatore dentro
`node_modules`, che non sopravvive a `npm ci`.

E anche se avesse funzionato, sarebbe stato peggio del problema: **un linter che analizza con un
compilatore mentre `tsc -b` ne usa un altro può dissentire dalla build**, e in un progetto dove H1
è sorvegliato dai tipi un dissenso silenzioso fra i due è più dannoso dell'assenza del linter.

**oxlint non dipende dal compilatore TypeScript**: ha il proprio parser, quindi la questione non
si pone. Copre ciò che serviva: `no-explicit-any` e `ban-ts-comment` diventano **errori** — H1
smette di essere una convenzione — e le regole degli hook di React sono sorvegliate.

**Le regole euristiche restano avvisi, non vengono spente.** `react/refs` segnala il riferimento
scritto durante il render dentro `Dialog.tsx`, che è la soluzione documentata al ritorno del focus
e ha già scritto accanto a sé i propri limiti; `react/set-state-in-effect` segnala i form che si
azzerano all'apertura. Sono sette e cinque casi di uno stesso schema deliberato: spegnere la regola
li renderebbe invisibili anche quando smetteranno di essere deliberati. Stato attuale: **16 avvisi,
zero errori**, `npm run lint` esce con 0.

**Il giorno in cui typescript-eslint supporterà TypeScript 7** la scelta si può rivedere. Non è
urgente: le regole che qui servono sono coperte.

### Prettier: la configurazione è stata misurata, non scelta

Un formattatore introdotto con i valori predefiniti riformatta l'intero progetto al primo
salvataggio e seppellisce ogni diff futuro sotto il rumore. I numeri, presi su tutto `src/`:

| Impostazione    | Misura sul codice                                                                  | Valore                  |
| --------------- | ---------------------------------------------------------------------------------- | ----------------------- |
| Virgolette      | 463 import con `'`, **0** con `"`                                                  | `singleQuote: true`     |
| Virgolette JSX  | 766 attributi con `"`, **0** con `'`                                               | `jsxSingleQuote: false` |
| Punto e virgola | **0** statement terminati con `;` (le 8 righe trovate sono dentro un template CSS) | `semi: false`           |
| Indentazione    | 2 spazi, zero tab in tutto il progetto                                             | `tabWidth: 2`           |
| Virgola finale  | 195 chiusure multilinea precedute da virgola                                       | `trailingComma: 'all'`  |
| Parentesi arrow | 160 con parentesi, 0 senza                                                         | `arrowParens: 'always'` |

**Sulla larghezza la misura ha smentito la scelta ovvia**, ed è il motivo per cui vale la pena
scriverla. Contando le righe _oltre_ una soglia si sarebbe concluso che 100 è il valore naturale:
843 righe superano gli 80 caratteri, solo 162 superano i 100. Ma la domanda giusta non è quante
righe sono lunghe: è **quante righe Prettier riscriverebbe**, che include anche quelle che unisce
perché ci stanno. Misurate davvero, riformattando quattro copie del progetto:

| `printWidth` | Righe riscritte | File toccati |
| ------------ | --------------- | ------------ |
| 90           | 1832            | 81           |
| **100**      | **1042**        | **65**       |
| 110          | 859             | 59           |
| 120          | 1025            | 67           |

Il minimo è a 110, non a 100. **Resta 100 lo stesso**, e la ragione è che i 183 righe di
differenza si pagano una volta sola, in un commit meccanico, mentre la larghezza resta addosso al
progetto per sempre: 100 è dove si ferma da sola la scrittura esistente ed è un valore che nessuno
deve andare a cercare per capire da dove viene. La curva è qui perché la scelta si possa rivedere
sui numeri invece che a memoria.

**La riformattazione è stata applicata in un commit dedicato**, separato da qualunque modifica di
logica: è l'unico modo perché resti leggibile il giorno in cui qualcuno cerca chi ha cambiato cosa.

**Una conseguenza da ricordare, scoperta applicandola:** un formattatore può violare H3 da solo.
`src/db/seed.ts` era il file più lungo del progetto, a 321 righe, e Prettier l'ha portato a 429.
È stato diviso — il catalogo dei dati dimostrativi da una parte, la procedura che lo usa
dall'altra — ma il punto vale in generale: quando un file si avvicina alle 350 righe, il margine
va contato al netto di ciò che il formattatore potrebbe aggiungere.

## D18 — Due soglie sole, e i nomi di Tailwind si rimuovono

**Scelta:** le soglie di impaginazione sono **due**, `tablet` a 768 px e `desktop` a 1024 px,
dichiarate in `@theme` dentro `src/index.css`. I nomi predefiniti di Tailwind — `sm`, `md`, `lg`,
`xl`, `2xl` — vengono **cancellati** dal tema con `--breakpoint-*: initial`.

**Perché due e non cinque.** Il progetto ne usava tre in croce su 137 file, senza che nessuno
avesse mai deciso che cosa significassero. Due soglie descrivono i tre casi che esistono davvero —
telefono, tablet, scrivania — e coincidono con le misure su cui lo Step 16 chiede di verificare:
375, 768, 1024.

**Perché cancellare gli altri nomi invece di lasciarli.** È la stessa regola già scritta per la
tipografia: _la scala è una sola._ Con `sm:` ancora valido accanto a `tablet:`, la stessa soglia si
scriverebbe in due modi e nessuno saprebbe quale sia quella giusta.

**Il prezzo, che va conosciuto.** Una `md:` rimasta in giro non è un errore di compilazione: è una
classe che **non viene generata affatto**, quindi l'elemento resta com'è e non se ne accorge
nessuno. È un fallimento silenzioso, e per questo è stato aggiunto il guardrail **H6**, bloccante,
che l'hook intercetta sul testo appena scritto. L'espressione regolare esclude sia le sottostringhe
(`--shadow-sm:`, `icon-sm`) sia le chiavi di oggetto, che Prettier scrive sempre con uno spazio
dopo i due punti — `sm: 'h-8 px-2.5'` non deve far scattare nulla.

**Verificato, non supposto:** a 375 px la barra laterale passa a `display: none` e lo sbordo
orizzontale della pagina scende da 112 px a 0.

---

## D19 — Il bersaglio toccabile si decide dal puntatore, non solo dalla larghezza

**Scelta:** una variante `touch:` che vale quando **il puntatore è grosso oppure la larghezza è
sotto `desktop`**. Sotto quella variante ogni controllo cliccabile arriva ad almeno 44 px per lato.

**Perché due condizioni.** Nessuna delle due basta da sola. La sola larghezza sbaglia sul tablet in
orizzontale, che sta oltre i 1024 px ed è comunque un dito. Il solo puntatore non copre la
verifica, che si fa restringendo la finestra su una scrivania: una regola che non si può misurare a
375 px non si può nemmeno dire che valga.

**Perché i controlli crescono davvero invece di allargare l'area con uno pseudo-elemento.** La
scorciatoia esiste, ed è già in casa sull'interruttore. Ma applicata ovunque non regge: **due aree
allargate adiacenti si sovrappongono**, e nella sovrapposizione vince l'ultima disegnata — il
bersaglio accanto torna sotto misura senza che nulla lo segnali. Dove il controllo può crescere,
cresce.

**L'unica eccezione, e il motivo per cui è registrata qui invece che nascosta in un commento.**
L'interruttore di `Switch` è un controllo il cui disegno _è_ il suo significato: ingrandirlo non lo
rende più grande, lo rende un altro interruttore. Lì l'area resta allargata con lo pseudo-elemento,
e la riga che lo contiene cresce a 44 px in modo che l'etichetta sia alta quanto la riga — con un
dito è quello il bersaglio che si centra senza guardare. Il `critic` ha giustamente rilevato che il
codice contraddiceva la lettera della regola: la regola era scritta come un divieto assoluto quando
il divieto assoluto non era ciò che si voleva dire. Corretta la regola, non il codice.

**Un difetto trovato solo misurando, che vale la pena ricordare.** La forma abbreviata della
variante —
`@custom-variant touch (@media (pointer: coarse), (max-width: 1023.98px))` —
**interseca** le due condizioni invece di unirle. Il difetto è invisibile dove si guarda per primo:
a 375 px in emulazione mobile le condizioni sono vere entrambe e i bersagli risultano a 44 px
regolari. A 768 px con il mouse restavano a 36. Serve la forma estesa, con un `@media` per
condizione e un `@slot` ciascuno.

---

## D20 — L'elenco dei viaggi ha una struttura sola, non due impaginazioni alternate

**Scelta:** sotto la soglia `tablet` la riga dell'elenco viaggi diventa una scheda **andando a
capo**, non sostituendo sé stessa con un secondo albero di elementi mostrato al posto del primo.
Le larghezze delle colonne, che erano scritte due volte — nell'intestazione e nella riga — vivono
in `src/features/trips/tripColumns.ts` e le usano entrambe.

**Perché non due layout.** La strada ovvia è scrivere una tabella con `hidden tablet:block` e una
scheda con `tablet:hidden`. Costa il doppio del contenuto nel documento, e soprattutto **crea due
posti dove aggiornare la stessa informazione**: esattamente il difetto che questo step doveva
togliere, reintrodotto in forma nuova. Con `flex-wrap` più `order` il contenuto resta uno e cambia
solo come si dispone.

**Perché una costante e non due stringhe uguali.** Non c'era nulla che tenesse allineate
l'intestazione e la riga: cambiarne una e dimenticare l'altra disallineava l'elenco in silenzio.
Ora sono la stessa stringa, quindi disallinearle per distrazione non è più possibile.

---

## D21 — La manutenzione entra prima del modello dei costi

**Scelta:** lo [Step 17](17-manutenzioni-scadenze.md) nasce dalla richiesta del committente e si
spezza come lo Step 16. **17A** — registro, scadenze e incombenze — diventa il **blocco 4**, subito
dopo il dettaglio tappa e **prima** del modello dei costi. **17B** — i report della manutenzione —
va con gli altri report. Tutti i blocchi successivi scalano di uno.

**Il criterio è quello di [D14](00-decisioni-tecniche.md), invariato: togliere lavoro doppio.**
Tre motivi, in ordine di forza:

1. **I due campi di scadenza sul mezzo guadagnano dipendenti ogni settimana.** `revisionDue` e
   `insuranceDue` sono già in una ventina di punti fra tipi, schemi Zod, fixture, seed, form del
   mezzo e scheda. Il registro li assorbe e li fa sparire: farlo adesso costa una migrazione, farlo
   dopo il cruscotto del mezzo e i report costa quella migrazione più i loro chiamanti.
2. **Il modello dei costi si richiuderebbe senza sapere che esistono spese non chilometriche.** Il
   blocco successivo storicizza il prezzo del carburante e fonde le due formule di costo: è il
   momento in cui `costs.ts` decide che forma ha una spesa datata. Se le manutenzioni arrivano
   dopo, quella forma va riaperta — e `costPerKmExtra`, che oggi è un numero scritto a mano per
   dire «gomme, usura, manutenzione», resterebbe scollegato dalle spese vere.
3. **È la parte che il committente vede per prima.** Le incombenze sul cruscotto rispondono a «che
   cosa devo fare adesso», che è una domanda che si pone tutti i giorni. La ripartizione fra i
   mezzi, per quanto sia il pezzo tecnicamente più ambizioso, si pone quando si pianifica.

**Perché 17B non viene con 17A.** Stesso argomento del pianificatore in [D14](00-decisioni-tecniche.md),
al contrario: i report della manutenzione sono serie mensili, e le serie mensili le costruisce il
blocco dei report su numeri ormai storicizzati. Farli prima significa farli due volte.

---

## D22 — Lo sbordo orizzontale non si misura sul documento

**Osservazione di metodo, costata un difetto vero.** Per tutto il blocco 2 lo sbordo è stato
misurato come `documentElement.scrollWidth - clientWidth`, e dava **zero su tutte le pagine**. Era
vero e non voleva dire nulla: in questa applicazione la pagina non scorre nel documento, scorre
dentro `<main>`, che ha `overflow-y: auto`. Un elemento `overflow-y: auto` non è `visible`
sull'altro asse, quindi **assorbe lo sbordo orizzontale e lo tiene per sé**: il documento resta
pulito mentre il contenuto esce di misura.

Misurando `main` invece del documento, il cruscotto a 375 px sbordava di **71 px**. La causa era
una scheda larga 420 px dentro una colonna da 333: dentro c'era un grafico Recharts, che non sa
stringersi, e un elemento di griglia non scende sotto la larghezza minima del proprio contenuto
finché non gli si dice `min-w-0`. Ora `Card` lo porta di suo.

**La regola di misura, da qui in avanti:** si guardano tutti i contenitori che scorrono, non il
documento. E si distingue lo sbordo _voluto_ — un `truncate` che taglia, una tabella dentro il suo
`overflow-x-auto` — da quello che nessuno ha chiesto.

**Come è venuto fuori.** Il `critic` aveva segnalato che una riga cliccabile del cruscotto sembrava
alta meno di 44 px leggendo il markup, pur avendo io misurato il contrario. Aveva torto sulla riga
— misura 55 px — e andando a verificarlo è saltato fuori questo, che è molto peggio. Vale la pena
ricordarlo: la segnalazione sbagliata di un revisore può portare dritta al difetto giusto, se
invece di archiviarla si va a guardare.

---

## D23 — Un titolare solo, e le scadenze del mezzo diventano scadenze vere

Due decisioni prese dal committente il 18 agosto 2026, a valle dello [Step 17](17-manutenzioni-scadenze.md).
Vanno insieme perché sono la stessa domanda vista da due lati: **dove vive un dato che riguarda un
mezzo, e di chi è quel mezzo.**

### `revisionDue` e `insuranceDue` spariscono da `Vehicle`

**Scelta:** i due campi diventano due righe di `MaintenanceSchedule` e vengono rimossi dal mezzo,
con migrazione.

**Perché:** due date sganciate dal registro tornerebbero a divergere dal registro al primo
intervento — si fa la revisione, si scrive il movimento, e il campo sul mezzo resta indietro a
mentire. Un dato che esiste in due posti è un dato che prima o poi ne ha due valori. Il costo è una
`version(2)` e una ventina di punti fra tipi, schemi Zod, fixture, seed, form del mezzo e scheda: è
anche il motivo per cui il blocco arriva presto invece che tardi, perché quei punti aumentano.

**Conseguenza da non perdere di vista:** `worstExpiry` e i suoi livelli in
`src/features/vehicles/expiry.ts` restano e non si riscrivono. La logica di stato è giusta, cambia
soltanto da dove le arrivano le date.

### Il garage personale è un titolare come l'azienda, non un'altra specie di titolare

**Scelta:** **non** si introduce il proprietario polimorfo. `Company` resta l'unico titolare di
mezzi, e prende un contrassegno che dice se è un'azienda o un garage personale. La terza strada
della prima decisione dello [Step 15](15-area-personale.md) è **cancellata**.

**Perché:** le parole del committente sono state «una cosa unica, alla fine hanno la stessa logica»,
e la seconda metà spiega la prima. Un proprietario polimorfo è per costruzione di **due specie** —
un'azienda oppure una persona — quindi «una cosa sola» lo esclude, non lo sceglie. E la premessa è
verificabile: un garage possiede mezzi, manutenzioni, scadenze, viaggi e costi con esattamente la
stessa struttura di un'azienda. Una struttura sola che descrive due casi non è una semplificazione
di comodo: è l'osservazione che i due casi erano uno.

**Che cosa cambia rispetto a quanto era scritto.** Lo Step 15 attribuiva alla strada dell'azienda
speciale un prezzo nascosto: comparirebbe nel selettore, nei report e nei backup «come se fosse un
cliente». Riletta alla luce della scelta, quella frase descrive il modello e non un difetto — che
il garage stia nel selettore accanto alle aziende è il punto in cui si passa dal lavoro al proprio.
**Una cosa però resta vera e va trattata:** il garage non deve entrare nelle somme aziendali. Non è
più un problema di modello, è una regola di interfaccia, e come tutte le regole di interfaccia va
verificata una schermata alla volta invece che data per garantita.

**Il contrassegno non si aggiunge adesso.** Nasce nel blocco 9, dove qualcuno lo legge. Un campo
scritto e mai letto è precisamente l'errore che [D16](00-decisioni-tecniche.md) ha appena finito di
rimuovere con `Company.color`, e non vale la pena rifarlo mentre l'inchiostro è ancora fresco.

**Un effetto sulla sequenza, che va detto invece che scoperto dopo.** [D14](00-decisioni-tecniche.md)
ordinava lo Step 15 prima dello Step 13 con questo motivo: «l'ordine inverso migra due volte lo
stesso schema». Senza il proprietario polimorfo quella migrazione non esiste più, e il motivo cade.
I due step restano nell'ordine attuale perché non c'è ragione di cambiarlo — lo Step 13 è comunque
l'ultimo blocco e dipende da decisioni non ancora prese — ma **non è più un vincolo**, ed è
un'informazione che serve a chi un domani volesse spostarli.

| Data       | Decisione    | Modifica                                                                                                                                                                   |
| ---------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-08-18 | D01-D09      | Versione iniziale, confermata con il committente                                                                                                                           |
| 2026-08-18 | D06          | i18next sostituito da vocabolario centralizzato, dipendenza rimossa                                                                                                        |
| 2026-08-18 | D10          | MapLibre bloccato alla 5.24 dopo problemi con la 6                                                                                                                         |
| 2026-08-18 | D06, Step 14 | **Rivisti da D11**: la libreria di componenti è Radix diretto, non shadcn/ui                                                                                               |
| 2026-08-18 | D11          | Radix Primitives dentro i wrapper esistenti, con i sei motivi verificati                                                                                                   |
| 2026-08-18 | D12          | Identità visiva monocromatica, colore riservato allo stato                                                                                                                 |
| 2026-08-18 | D13          | A scheda nascosta non avanzano fotogrammi, animazioni né transizioni                                                                                                       |
| 2026-08-18 | D14          | Il piano si ordina per blocchi di lavoro; ogni spostamento ha il suo motivo                                                                                                |
| 2026-08-18 | D14          | **Rivista un'ipotesi**: 15 e 13 non sono la stessa modifica al modello dati, ma 15 precede 13                                                                              |
| 2026-08-18 | D15          | Backup dentro `src/db/`; censita la terza violazione H4 in `src/app/data.ts`                                                                                               |
| 2026-08-18 | D16          | `Company.color` rimosso: scritto e mai letto da quando l'interfaccia è monocromatica                                                                                       |
| 2026-08-18 | D17          | Prettier misurato sullo stile esistente; larghezza 100 con la curva a supporto                                                                                             |
| 2026-08-18 | D08, D17     | **Rivisto**: il linter è oxlint, non ESLint — typescript-eslint rifiuta TypeScript 7                                                                                       |
| 2026-08-18 | D13          | **Aggiunta una quarta conseguenza**: a scheda nascosta non arriva nessuna notifica di ridimensionamento, `ResizeObserver` compreso                                         |
| 2026-08-18 | D18          | Due soglie, `tablet` e `desktop`; i nomi predefiniti di Tailwind rimossi dal tema, con il guardrail H6 a difenderli                                                        |
| 2026-08-18 | D19          | `touch:` si decide dal puntatore oppure dalla larghezza; i bersagli crescono a 44 px invece di allargare l'area                                                            |
| 2026-08-18 | D20          | L'elenco viaggi ha una struttura sola che va a capo, e le larghezze di colonna vivono in un posto solo                                                                     |
| 2026-08-18 | D21          | **Nuovo Step 17** su richiesta del committente: 17A diventa il blocco 4, prima del modello dei costi; i blocchi successivi scalano di uno                                  |
| 2026-08-18 | D22          | Lo sbordo orizzontale si misura sui contenitori che scorrono, non sul documento: `main` ne nascondeva 71 px                                                                |
| 2026-08-18 | D23          | Decise dal committente: le due scadenze spariscono da `Vehicle` con migrazione; il garage personale è un titolare come l'azienda, e il proprietario polimorfo è cancellato |
| 2026-08-18 | D14, Step 15 | **Rivisto**: senza il proprietario polimorfo cade il motivo che ordinava 15 prima di 13. L'ordine resta, il vincolo no                                                     |
