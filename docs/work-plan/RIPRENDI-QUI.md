# Riprendi qui

Punto di ripartenza per una nuova sessione. Dice **dove siamo, che cosa non rifare e che cosa fare
adesso**, e nient'altro.

**Che cosa non c'è più qui, e dove è andato.** Questo file portava la storia di sette blocchi ed era
arrivato a seicento righe. La storia sta in [storia.md](storia.md); le misure di stato nella tabella
del [README](README.md), che è l'unico posto in cui si aggiornano; i motivi delle scelte in
[00-decisioni-tecniche.md](00-decisioni-tecniche.md).

**Ultimo aggiornamento:** 19 agosto 2026 · **Blocco 7 chiuso** (anagrafiche e cruscotti) · **un ADR
nuovo, [D37](00-decisioni-tecniche.md)**

---

## Dove siamo

Demo funzionante e verificata nel browser. Aziende (con logo), flotta con icone per tipologia e
contrassegno di motorizzazione, cruscotto del mezzo completo (KPI, andamento carburante,
ripartizione costi, confronto consumo dichiarato/effettivo, prossimo viaggio), sedi e rubrica luoghi
gestibili in scrittura con selettore di posizione a trascinamento, pianificazione percorsi su mappa
con ricerca indirizzi e riepilogo per tratta, ripartizione automatica delle tappe fra i mezzi,
manutenzioni e scadenze, calcolo costi con prezzi storicizzati, report su otto mesi di dati
dimostrativi, backup JSON. **Si usa su telefono e su tablet senza eccezioni**, pianificatore
compreso.

**Il piano si conta da solo e le regole hanno un cancello.** `npm run verify` incatena tipi, test,
linter, formattatore e guardrail; `npm run guardrails` misura H1/H3/H4/H5/H6 su tutto `src/` — **zero
eccezioni dichiarate**, da oggi, la prima volta dal blocco 1; `npm run checkboxes` verifica che i
contatori del piano tornino con le caselle vere. **L'ambiente di test esiste**: `fake-indexeddb`,
`jsdom`, Testing Library — 320 test su 23 file, repository e migrazioni Dexie compresi.

**Lo stato misurato sta nella tabella del [README](README.md)**, e solo lì.

## La prossima cosa da fare

**Blocco 8 — report.** Il prompt pronto da incollare è in fondo a questo documento.

[Step 09](09-report-grafici.md) — 18 caselle: 7 fatte, 3 a metà, 2 rientrate, 6 aperte — più la
sezione **17B** di [Step 17](17-manutenzioni-scadenze.md), 5 caselle tutte aperte (spesa di
manutenzione per mezzo/tipo/mese, il residuo che non appartiene a nessun mezzo, costo di
manutenzione al km, confronto previsto/speso, prezzi alla data registrata). Vengono dopo il blocco 7
perché poggiano su numeri ormai storicizzati dai blocchi 4 e 5 — l'archiviazione, l'intestatario a
tre specie, il prezzo del carburante alla data del viaggio — e ora anche sull'aggregazione per mezzo
unica appena chiusa (`sumServiceMinutes`, `src/services/vehicleCosts.ts`), che i report **devono**
riusare invece di sommare una terza volta la stessa cosa.

## Cose da sapere prima di toccare il codice

- **Regole vincolanti:** `CLAUDE.md` alla radice. Un componente per file, massimo 350 righe, niente
  `any`, la UI non importa mai Dexie direttamente, ogni chiamata esterna passa da
  `src/services/cache.ts`, due sole soglie responsive (`tablet:`, `desktop:`) più `touch:`.
- **Prima di dichiarare finito qualcosa:** `npm run verify`. **Non piparlo in `tail`, `head` o
  `grep`**: l'esito osservato diventerebbe quello della pipe e un passo fallito passerebbe per verde.
- **Se una schermata cambia forma:** la skill `measure-screen`, che sa già dove il metodo di misura
  ha **sei** punti ciechi (uno nuovo dal blocco 7: il testo SVG dei grafici Recharts non ha uno
  sbordo vero). **Prima di chiudere un blocco:** la skill `close-block`.
- **Niente memoria dell'agente su questo progetto.** Tutto ciò che deve sopravvivere alla sessione va
  scritto in un file Markdown nel repository. E ogni cosa vive **in un posto solo**: la tabella di
  `CLAUDE.md` dice quale.
- **Il fan-out multiagente si divide anche senza aspettare, dove due fasi non condividono un file.**
  Regola nuova in `CLAUDE.md`, dal blocco 7: l'ordine di un blocco vincola solo ciò che dipende
  davvero da un'interfaccia non ancora scritta, non tutto ciò che è elencato vicino nel piano.

### Le regole nate dai blocchi precedenti, che restano vive

- **`new Date().toISOString()` non è «oggi»: usa `todayIso()`.** `toISOString()` converte in UTC e
  sbaglia il giorno nelle ore serali italiane — trovato **due volte nello stesso blocco** (7) dal
  `critic`, in due file diversi che facevano lo stesso confronto. Ogni «oggi»/«questo mese» nel
  codice deve passare dall'helper condiviso, mai da una conversione a mano.
- **Un confronto fra una data e un giorno vuole la stessa forma su entrambi i lati.** `trip.date` è
  un istante ISO completo (`"…T00:00:00.000Z"`), non un giorno (`"2026-08-19"`): confrontarli con
  `===` non collima mai, in silenzio. Normalizza con `isoDay()` prima di confrontare.
- **Un componente disegnato da una libreria che nasce sotto misura si corregge in `src/index.css`
  dentro `@variant touch`, e si verifica a schermo prima di credere che non rompa nulla intorno.**
  È il pattern che ha portato i collegamenti di attribuzione di MapLibre da 12 a 44 px senza
  diventare una nuova eccezione dichiarata — a differenza del segnaposto (D19), qui crescere non
  spingeva contro nulla.
- **Misurare un dialogo aperto vuole lo scoping a `[role="dialog"]`**, non il documento intero: senza,
  i controlli della pagina sotto il backdrop risultano «irraggiungibili» per colpa dell'overlay, non
  per la propria misura — falso positivo, non un difetto.
- **Un `<tspan>`/`<text>` dentro `<svg>` non ha uno sbordo che significhi qualcosa**: l'SVG non
  impagina a blocco. `scripts/measure-screen.js` esclude `instanceof SVGElement` dallo sbordo
  dipinto — se un giorno serve includerlo per un caso reale, va deciso apposta, non per default.
- **Un ripiego con più cause possibili non porta lo stesso rimedio per tutte.** Prima di collegare un
  messaggio d'errore a un'azione («inserisci la chiave», «riprova»), verifica che l'azione risolva
  **quella** causa — non tutte le cause finiscono nello stesso avviso generico.
- **Un controllo con un `min-width` esplicito non si stringe da solo: vuole `shrink-0`.**
  `touch:min-w-11` sostituisce il `min-width: auto`, quindi dentro una riga piena il pulsante si
  schiaccia a 44 px e la sua etichetta viene dipinta sopra i vicini. `Button` porta `shrink-0`; chi
  scrive un controllo che non passa da `Button` ci pensi, e dove il gruppo non ci sta **si va a capo**
  — [D35](00-decisioni-tecniche.md).
- **Un contenitore a cui una libreria aggiunge classi non può ricevere una `className` che varia**:
  React riscrive l'attributo `class` e cancella ciò che la libreria ci aveva messo. È costato il
  canvas della mappa disegnato sopra l'intestazione.
- **Sotto `desktop` il pianificatore mostra un pannello per volta**, e i due pannelli restano
  **montati**: smontare `MapView` distruggerebbe l'istanza di MapLibre a ogni scambio.
- **Chi sceglie fra due mezzi guarda il €/km; chi decide se aprire un giro guarda il costo intero.**
  `costPerKm` lascia fuori costo fisso e autista, che si pagano una volta per mezzo impiegato: la
  ripartizione confronta il costo del giro **con** e **senza** la tappa —
  [D34](00-decisioni-tecniche.md).
- **Un'assegnazione non si invalida, si riverifica.** `checkAssignment` ricalcola i vincoli contro le
  tappe di adesso, e chi aggiunge un vincolo lo aggiunge in `assignmentConstraints.ts`.
- **`Stop.assignedVehicleId` assente vuol dire due cose diverse**, e la regola sta solo in
  `effectiveVehicleId`: con **un** mezzo significa quel mezzo, con **più** mezzi «non assegnata».
- **Il costo di un viaggio si calcola alla data del viaggio.** `computeCost` riceve `date`, e il
  prezzo lo sceglie `priceAt`. Il **ripiego** è la parte che si sbaglia: un viaggio più vecchio di
  tutto lo storico prende il prezzo **più vecchio conosciuto**, non quello di oggi e non zero —
  [D33](00-decisioni-tecniche.md).
- **I tempi di sosta si sommano con `sumServiceMinutes` di `src/services/vehicleCosts.ts`**, non con
  una riduzione scritta a mano: è la funzione unica dopo che il blocco 7 ne ha trovate sei copie più
  un'omissione, con 413 € di divergenza fra due schermate.
- **Se cambiando azienda la risposta cambia, non va in `Settings`.** Lì restano `currency`, `theme` e
  `activeCompanyId`; i costi stanno in `companySettings` e `fuelPrices`.
- **«Ibrido» non è un carburante.** `FuelType` è ciò che si compra e ha un prezzo; come il mezzo si
  muove lo dice `Powertrain`. `fuelLiters` sono **solo litri**, i kWh stanno in `energyKwh`.
- **Un campo numerico facoltativo passa da `blankableNumber`**: `Number(null)` vale zero, e un campo
  mai toccato arriva a `setValueAs` come `null`.
- **Si filtra dove una cosa si sceglie, non dove si conta.** Al valore predefinito, archiviare un
  mezzo toglieva 4.585 € da otto mesi di consuntivo — [D32](00-decisioni-tecniche.md). E **un menu di
  scelta tiene dentro il valore già selezionato anche se archiviato**, o cade sul vuoto e lo scrive
  in archivio al primo salvataggio: la regola è `src/lib/archivable.ts` — `selectableOptions()`.
- **Le decisioni di una migrazione stanno in funzioni pure**, condivise fra l'`upgrade()` di Dexie e
  il passo del backup. Due copie divergono al primo campo, e a scoprirlo è chi reimporta un backup.
- **La versione del file di backup e quella di Dexie sono due numeri diversi**, oggi 4 e 3, e
  **restano così anche dopo il blocco 7**: sei campi nuovi nel modello, tutti opzionali e non
  indicizzati, zero migrazioni — [D31](00-decisioni-tecniche.md).
- **Per cancellare un campo si passa `undefined` esplicito** a `Table.update`, non si omette la
  chiave. In **creazione** invece `undefined` non cancella niente: lascia una chiave ambigua.
- **Ciò che non deve finire nel backup non sta nelle tabelle Dexie**, ma dietro
  `src/lib/localValue.ts` — [D28](00-decisioni-tecniche.md).
- **Un errore che l'utente deve vedere passa da `showError`**, e le scritture che partono senza essere
  attese si chiudono con `.catch(reportFailure('…'))`: esiste un gestore di `unhandledrejection`.
- **Un campo o un pulsante non dichiara la propria altezza:** la prende da `CONTROL_CLASS` o da
  `Button`. Le righe di elenco e di navigazione stanno a `h-9` e non sono controlli —
  [D30](00-decisioni-tecniche.md).
- **Si scrive prima il telefono.** La classe senza prefisso è il caso stretto; `tablet:` e `desktop:`
  allargano.
- **La chiave OpenRouteService è opzionale** e **non vive in `Settings`**: si legge con
  `useOrsApiKey()`. Senza chiave l'applicazione stima le distanze in linea d'aria e usa Nominatim.
- **MapLibre è bloccato alla 5.24**, non aggiornare alla 6 — [D10](00-decisioni-tecniche.md).
- **Se qualcosa sembra non muoversi o non reagire nel browser automatico**, leggi
  [D13](00-decisioni-tecniche.md) prima di sospettare il codice: a scheda considerata nascosta non
  avanzano fotogrammi né transizioni, non arriva nessuna notifica di ridimensionamento, `:focus` non
  corrisponde a nulla, e **il menu di un `<select>` nativo non si apre**.
- **La porta del server di sviluppo si può imporre con `PORT`**, e `.claude/launch.json` ha
  `autoPort`. Serve quando due sessioni girano insieme sulla stessa cartella.
- **Prettier è configurato sui numeri del progetto**, non sui valori predefiniti. Non rilanciare la
  riformattazione globale e non cambiare le impostazioni senza rileggere
  [D17](00-decisioni-tecniche.md).

## Debiti tecnici aperti, in ordine di urgenza

1. **Chi inserisce la chiave di OpenRouteService non riottiene i percorsi già stimati**, quindi lo
   storico resta in linea d'aria e con lui ogni costo che ci poggia sopra. Step 06, **fuori
   sequenza**: costa quota, e la condizione che lo apre è scritta nel [README](README.md).
2. **La ripartizione non conosce finestre orarie né durata del turno**, e la schermata lo dichiara. È
   il motivo per cui una ripartizione può concentrare tutto su un mezzo solo. Step 07, **fuori
   sequenza**, insieme ai propri parametri dello Step 08.
3. **Il pannello della ripartizione non dichiara l'obiettivo che sta minimizzando.** Trovato dalla
   rilettura del blocco 6 ter: dice quali vincoli applica e quali no, ma non che il numero da
   minimizzare è il costo in euro — cioè proprio il numero che l'utente sta accettando. Step 07.
4. **Il `set-state-in-effect` dei dialoghi**: componenti che riempiono lo stato del form dentro un
   effetto all'apertura, e il linter lo segnala su tutti (17 avvisi oggi, contando anche i tre
   dialoghi nuovi del blocco 7 con lo stesso schema). Non è otto difetti diversi, è uno schema solo e
   coerente; se un giorno si cambia, si cambia in blocco — la strada è rimontare il dialogo con `key`
   invece di riempirlo.
5. **La mappa nasce dentro un `display: none`** da quando il pianificatore alterna i pannelli. In
   Chromium è misurato che funziona; **su WebKit non è verificato**, e va provato su un iPhone vero —
   [D35](00-decisioni-tecniche.md).
6. **Il contrassegno di motorizzazione non compare nel pianificatore né nei report.** Chiuso su
   griglia flotta e scheda del mezzo dal blocco 7; le altre due schermate restano senza — un confine
   di perimetro dichiarato, non una svista, ma resta da fare quando quelle schermate si riaprono.

_I debiti «`src/app/data.ts` interroga Dexie direttamente» e «un errore che non passa da `showError`
in `CompanyCard.tsx`» sono chiusi e non compaiono più: il primo era l'ultima eccezione H4, il
`critic` del blocco 7 ha corretto il secondo mentre era già dentro quel file per il logo._

## Decisioni che aspettano ancora il committente

- **La domanda di [D27](00-decisioni-tecniche.md), che è la più importante di tutte:** _chi installa
  il programma e chi lo apre da un link devono vedere gli stessi dati?_ Da lì dipendono Electron,
  SQLite, la copia remota e lo Step 12. Due caselle dello Step 11 sono marcate come scommesse su
  quella risposta.
- **Step 08:** se le voci di costo si possano **sovrascrivere a consuntivo** con il valore reale, e
  con esse il confronto preventivo/consuntivo. Sono la stessa cosa vista da due lati, richiedono un
  modello del consuntivo e valgono da sole quanto un blocco.
- **Step 15:** le voci di costo attive su un viaggio personale, e il profilo di percorso per i
  motocicli.
- **Step 13:** se e quando introdurre account e aziende condivise. La raccomandazione era Supabase, e
  va **riletta contro i vincoli di D27** invece che presa com'è.
- **Step 06:** se il riordino delle tappe a trascinamento serva davvero. La domanda è tiepida: il
  riordino a frecce funziona ed è accessibile da tastiera.

## C'è un documento di proposte non ancora valutate

[proposte-da-valutare.md](proposte-da-valutare.md) contiene **cinquanta voci** prodotte da
un'analisi multiagente il 19 agosto, verificate contro il codice, con l'evidenza `file:riga` per
ciascuna. **Non sono piano**: sono materiale da cui il committente sceglie. Il blocco 2 bis ne ha
chiuse sei — 1, 8, 9, 10, 32, 33 — e metà della 31; il **blocco 3** ne ha chiuse altre tre — la 3, la
4 e la 5; il **blocco 4** le voci **6 e 7**; il **blocco 6 ter** ha chiuso quasi per intero la
**2** — di lei restano fuori solo `engines`/`.nvmrc` e il flusso di integrazione continua, scartati
con il numero in [D36](00-decisioni-tecniche.md); il **blocco 7** ha chiuso **in parte la 14** — la
distinzione delle cause del ripiego e l'avviso nel pianificatore sono fatti, ma «la provenienza
altrove» (elenco viaggi, utilizzo mezzi, report) resta scoperta, quindi la voce **non** è segnata
chiusa. Restano segnate «chiusa» in elenco invece di sparire, perché il numero è l'identificativo con
cui le sezioni si citano a vicenda.

Chi apre una sessione nuova non deve leggerlo tutto: serve quando ci si chiede «questa cosa l'ha già
notata qualcuno?».

---

---

## Prompt per la prossima sessione

Da incollare così com'è in una sessione nuova.

---

Progetto Truck Track. Oggi si fa il **blocco 8 — report**, e solo quello.

## Leggi prima

`CLAUDE.md` alla radice e `docs/work-plan/README.md`, che è lo stato globale. Poi
[09-report-grafici.md](09-report-grafici.md) per intero, e la sezione **17B** di
[17-manutenzioni-scadenze.md](17-manutenzioni-scadenze.md) (righe attorno alla 206 — «I report della
manutenzione»).

Di `00-decisioni-tecniche.md` servono **D33** (il prezzo alla data del viaggio, che le serie mensili
devono rispettare), **D26/D32** (archiviazione e il criterio «si filtra dove si sceglie, non dove si
conta» — i report **non** filtrano gli archiviati, di proposito, il contrario delle liste di scelta),
e **D37** (`sumServiceMinutes`, l'aggregazione per mezzo unica che questo blocco deve riusare, non
riscrivere una terza volta).

## Perché questo blocco viene adesso

I report vivono su numeri che devono restare fermi nel tempo: il prezzo del carburante alla data del
viaggio (blocco 5), l'archiviazione che non deve far sparire consuntivi passati (blocco 4),
l'intestatario a tre specie della manutenzione (blocco 4). Aprire i report prima avrebbe significato
costruire i filtri e i grafici su un calcolo che sarebbe cambiato sotto di loro. **Verifica prima di
scrivere codice, non assumere**: leggi `src/features/reports/analytics.ts` e
`src/features/vehicles/useVehicleStats.ts` così come sono oggi — il blocco 7 li ha appena toccati per
unificare `sumServiceMinutes`, e la mappa esatta delle funzioni potrebbe non coincidere più con
quello che questo prompt presume.

## Che cosa comprende

**Infrastruttura (Step 09):** filtri globali del cruscotto (intervallo di date, company, mezzi
selezionati — **attenzione alla company**: è l'unico punto del progetto dove un filtro multi-titolare
rischierebbe di far entrare il garage personale dello Step 15 in una somma aziendale, D23 dice che
non deve succedere); cache dei risultati aggregati, invalidata quando cambiano i viaggi.

**Cruscotto analitico:** andamento mensile dei chilometri per mezzo; confronto fra mezzi (costo al
km, consumo reale, utilizzo) — verifica se `useVehicleStats`/`VehicleConsumptionComparison` del
blocco 7 offrono già la funzione di consumo reale da riusare invece di ricalcolarla; mappa di calore
geografica delle consegne.

**Suggerimenti di ottimizzazione:** individuazione di tappe visitate più volte nella stessa settimana
in viaggi diversi; segnalazione di mezzi con basso fattore di riempimento; segnalazione di percorsi
ripetuti; confronto fra consumo dichiarato ed effettivo per individuare anomalie — quest'ultimo ha
già una funzione pura pronta, `src/services/consumptionAnomaly.ts`, scritta dal blocco 7 per la
scheda del mezzo: verifica se si generalizza invece di scriverne una seconda.

**17B — i report della manutenzione:** sezione dedicata nei report (spesa per mezzo/tipo/mese);
**una decisione da scrivere prima di codificare**, non durante — che fine fa la spesa che non
appartiene a nessun mezzo, se si ripartisce o resta separata, perché cambia i totali; costo di
manutenzione al km per mezzo; confronto fra previsto delle scadenze e speso davvero; le serie usano
prezzi e date **registrate**, non quelle di oggi — stesso principio di D33, da rispettare alla
nascita.

## Che cosa NON comprende, ed è deliberato

L'**esportazione** dei grafici in CSV e la stampa in PDF sono dello [Step 10](10-export.md), non di
qui — erano lo stesso lavoro contato in due piani, e per questo non veniva fatto in nessuno dei due
(D14). L'**area personale** è il blocco 9, dopo. Il **consuntivo manuale** e il confronto
preventivo/consuntivo restano fuori sequenza, in attesa di una decisione del committente.

Il contrassegno di motorizzazione **non** arriva ai report in questo blocco per definizione — è un
debito del blocco 7 (n. 6 in questo file) — a meno che il pannello dei report non ne abbia comunque
bisogno per un confronto fra mezzi: verificalo leggendo la casella prima di escluderlo.

## Le cose già verificate che ti risparmiano un giro

1. **`npm run verify` esce verde**, 320 test su 23 file. Se diventa rosso, l'hai rotto tu. Non
   piparlo in `tail`, `head` o `grep`.
2. **`npm run checkboxes` esce verde**: i contatori del piano tornano con le caselle vere. Rilancialo
   dopo aver spuntato qualcosa, prima di scrivere i numeri nel README.
3. **`npm run guardrails` ha zero eccezioni dichiarate**, per la prima volta dal blocco 1. Se il tuo
   lavoro ne introduce una, dichiarala nello script con l'ADR che la motiva — non lasciarla implicita.
4. **`sumServiceMinutes` esiste** in `src/services/vehicleCosts.ts`: ogni aggregazione di costo per
   mezzo o per viaggio la deve chiamare, non riscrivere la riduzione dei tempi di sosta una settima
   volta.
5. **`consumptionAnomaly.ts` esiste** in `src/services/`: soglia del 15% già dichiarata come
   costante nominata, prima di scriverne una seconda per i report verifica se si generalizza.
6. **Se tocchi una schermata, misurala con la skill `measure-screen`**: sa già di sei trappole, l'ultima
   sui grafici Recharts — non conta come sbordo il testo SVG.

## Disciplina

Il `supervisor` sul piano prima di scrivere se il blocco tocca più di 3 file o introduce un nuovo
layer (una cache dei risultati aggregati potrebbe qualificarsi). Il `critic` a fine lavoro — ed è
**obbligatorio** se tocchi il calcolo dei costi o `src/services/cache.ts` per la cache dei risultati.

**Misura, non dedurre.** «Questa casella è chiusa» si verifica contro il codice.

## Fine sessione

Invoca la skill `close-block`: contiene la sequenza completa — verifica meccanica, caselle,
contatori, stato globale, ADR, `storia.md`, `RIPRENDI-QUI.md` e il prompt del blocco successivo.
