# Riprendi qui

Punto di ripartenza per una nuova sessione. Va aggiornato alla fine di ogni sessione di
lavoro, così la successiva non deve ricostruire il contesto.

**Ultimo aggiornamento:** 19 agosto 2026 · **Blocco 2 chiuso** (guscio responsive) · **quattro ADR
nuovi e un blocco nuovo, il 2 bis**

---

## Dove siamo

Demo funzionante e verificata nel browser, su `https://github.com/brunelloalessio-dev/Truck-Track`,
ramo `main`. Aziende, flotta, cruscotto del mezzo, pianificazione percorsi su mappa con ricerca
indirizzi, ottimizzazione dell'ordine delle tappe, calcolo costi, report su otto mesi di dati
dimostrativi, backup JSON. **Da oggi l'applicazione si usa anche su telefono e su tablet**, salvo
il pianificatore, che è deliberatamente rimasto indietro e ha il suo motivo.

L'avanzamento puntuale è in [README.md](README.md), la sequenza di lavoro pure. **La sequenza è
cambiata due volte**: la sessione del 18 agosto ha inserito il blocco 4 (manutenzioni), quella del 19
ha inserito il **blocco 2 bis** davanti a tutto — vedi più sotto.

| Comando                | Esito, il 18 agosto 2026                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------------------------- |
| `npm run build`        | verde                                                                                                   |
| `npx vitest run`       | **54 test verdi su 2 file** — vedi la nota qui sotto: i «108 su 4» erano gli stessi contati due volte   |
| `npm run lint`         | esce con 0 — avvisi sì, errori nessuno                                                                  |
| `npm run format:check` | verde, **dopo** essere stato rimesso in riga: era rosso su 26 file di documentazione e non lo si sapeva |

> **La misura dei test era gonfiata del doppio, e vale la pena sapere come.** Durante il blocco 2
> esisteva un worktree Git sotto `.claude/worktrees/`, e `vitest` ne raccoglieva anche le copie dei
> file di test: `schemas.test.ts` e `backupSchema.test.ts` venivano eseguiti due volte, una per
> copia, e i «108 su 4» erano i 54 di sempre contati due volte. Lo [Step 01](01-fondamenta.md) dice
> 54 fin dall'inizio ed è sempre stato giusto: è la tabella di stato ad aver preso il numero
> sbagliato. Rimosso il worktree, `npx vitest run` riporta 54 su 2.
>
> La lezione non è il numero, è che **`vitest` non ha un `exclude` che protegga da questo** e il
> difetto si ripresenterà al prossimo worktree. Sta fra le proposte da valutare, insieme allo
> script `verify`.

## La prossima cosa da fare

**Blocco 2 bis — [Step 02](02-modello-dati.md), sezione «Tenuta dei dati». Circa un giorno.**
Il prompt pronto da incollare è in fondo a questo documento.

Non porta funzionalità, e viene prima del dettaglio tappa per un motivo che non è tecnico: **oggi
l'archivio si può perdere senza che l'utente faccia niente, e l'applicazione copre la perdita invece
di segnalarla.** `navigator.storage.persist()` non compare da nessuna parte in `src/`, quindi il
browser può sfrattare i dati per conto suo; e `ensureSeeded()` semina i dati dimostrativi quando il
database è vuoto, il che rende un archivio sfrattato **indistinguibile da un primo avvio**. Chi
riapre dopo due settimane trova due aziende inventate al posto delle proprie.

Il ritorno vero è che **in uno strumento di cui non ci si fida non si mettono dati veri**, e senza
dati veri i blocchi 3, 4 e 5 si collaudano per sempre sul seed — che è esattamente il difetto che il
blocco 3 esiste per correggere sui carichi delle tappe.

## Attenzione: «2 bis» non fa scalare niente

La sessione precedente ha scritto, per il blocco 4, che «i blocchi successivi scalano tutti di uno».
**Questa volta no, ed è deliberato.** Il blocco nuovo si chiama «2 bis» seguendo la convenzione che
il piano già usa con «6 bis»: il 3 resta il 3, il 4 resta il 4, e nessun riferimento «blocco N»
sparso nei diciassette step e nei ventisette ADR va toccato. Il motivo è scritto in
[README.md](README.md) sotto il diagramma della sequenza: rinumerare avrebbe fatto puntare in
silenzio ogni riferimento non aggiornato a un blocco diverso da quello inteso.

## Le nove decisioni del 19 agosto, e i quattro ADR che ne sono nati

Tutte prese dal committente. **Il blocco 4 entra con un modello più largo di com'era il 18 agosto**,
e questa è la cosa da sapere prima di leggere lo Step 17. Le prime sette sono qui sotto; le ultime
due hanno chiuso le sole domande che il piano aveva lasciato aperte e stanno in «Decisioni prese».

**[D24](00-decisioni-tecniche.md) — il carico.**

1. **I bancali si contano**, come terza dimensione di capacità **opzionale**: `Stop.demandPallets` e
   `Vehicle.capacityPallets`, e il vincolo si applica solo quando **entrambi** i lati hanno il dato.
   Entrano nella stessa migrazione di `timeWindow` e `priority`, cioè nel blocco 3.
2. **Il ritiro non si modella.** «Una tappa generalmente non è un ritiro, parte dal punto di ritiro,
   scarica in altri posti, ritorna al punto di partenza.» Ne discende una cosa che vale più della
   decisione: il controllo di capacità come somma cumulativa in `assignStopsToVehicles` **è
   corretto**, e va commentato nel codice perché nessuno lo «aggiusti».
3. **Motrice e rimorchio sono un mezzo solo.** Limite dichiarato: la revisione di un rimorchio vive
   sul mezzo combinato.

**[D25](00-decisioni-tecniche.md) — le scadenze, ed è la decisione che cambia di più.**

4. Il criterio non è un elenco: **entra nel registro ciò che condiziona la possibilità di usare o far
   circolare il mezzo.** Quindi anche **patente, CQC, carta tachigrafica e visita medica di chi
   guida**. Le scadenze prendono un **intestatario di tre specie** — mezzo, persona, azienda.
5. E poiché una patente non si attacca a una stringa, nasce una **rubrica minima degli autisti**:
   `Vehicle.driverName` diventa `driverId`. Nove punti nel codice più una fixture, nessuno con logica
   dentro.

**[D26](00-decisioni-tecniche.md) — l'archiviazione.**

6. Mezzi, sedi e luoghi **non si cancellano più** quando qualcosa li cita: si archiviano, con un
   meccanismo unico, `archivedAt`. Il difetto che chiude è grosso e non era censito: cancellare un
   mezzo **azzera all'indietro** chilometri ed euro dei suoi viaggi, perché `summarizeTrip`
   restituisce `emptyCost()` e da lì vengono anche distanza e durata. Su una sede è peggio: il
   viaggio resta senza punto di partenza.

**[D27](00-decisioni-tecniche.md) — il futuro del database.**

7. Non si sceglie. Il committente ha posto tre vincoli — **il browser conta**, quante persone useranno
   gli stessi dati **non si sa**, i costi ricorrenti **restano a zero** — e la decisione registra che
   cosa si fa intanto perché nessuna strada si chiuda per inerzia. **Electron non si anticipa**, e
   SQLite nativo è fuori portata finché vale il primo vincolo.

## Due cose verificate che conviene sapere prima di toccare il codice

Stanno per esteso in [D27](00-decisioni-tecniche.md), con le fonti.

- **Su iPhone e iPad l'installazione alla schermata Home non è un vezzo: è la condizione per tenere i
  dati.** Safari cancella lo storage script-writable dopo sette giorni d'uso senza interazione con il
  sito, e le applicazioni della schermata Home sono esplicitamente esentate. Ma hanno un **archivio
  separato** da Safari, quindi vanno installate **prima** di inserire dati veri: non se li portano
  dietro.
- **Il backup automatico su cartella dal browser non è realizzabile**, ed era la strada più
  promettente. `showDirectoryPicker()` esiste solo su Chrome ed Edge desktop — non Firefox, non
  Safari, non i telefoni — e anche lì il permesso va richiesto con un gesto dell'utente. Nel caso
  migliore è «un click per sessione su due browser», non un processo che gira da solo.

## Cose da sapere prima di toccare il codice

- **Regole vincolanti:** `CLAUDE.md` alla radice. Un componente per file, massimo 350 righe,
  niente `any`, la UI non importa mai Dexie direttamente, ogni chiamata esterna passa da
  `src/services/cache.ts`. **Nuovo da oggi:** la sezione _Soglie e schermi stretti_ nelle Regole
  grafiche, con le due soglie, la variante `touch:`, la convenzione delle griglie e la regola dei
  44 px. Ogni schermata nuova nasce già così, e non ha più bisogno di inventare nulla.
- **Si scrive prima il telefono.** La classe senza prefisso è il caso stretto; `tablet:` e
  `desktop:` allargano.
- **Niente memoria dell'agente su questo progetto.** Tutto ciò che deve sopravvivere alla
  sessione va scritto in un file Markdown nel repository.
- **MapLibre è bloccato alla 5.24**, non aggiornare alla 6: vedi [D10](00-decisioni-tecniche.md).
- **Se qualcosa sembra non muoversi nel browser automatico**, leggi [D13](00-decisioni-tecniche.md)
  prima di sospettare il codice. Ora sono quattro le conseguenze note, e la quarta è nuova: a
  scheda considerata nascosta **non arriva nessuna notifica di ridimensionamento** — né l'evento
  `resize`, né `change` di `matchMedia`, né la callback di un `ResizeObserver`. Il valore di
  `matches` però cambia: il predicato si può misurare, la consegna no.
- **La chiave OpenRouteService è opzionale.** Senza, l'applicazione stima le distanze in linea
  d'aria e usa Nominatim per gli indirizzi. **Dopo il blocco 2 bis non vive più in `Settings` né nel
  file di backup**: sta in un modulo dedicato, fuori dalle tabelle Dexie, così è esclusa
  dall'esportazione per costruzione e non per una lista da ricordare.
- **Prettier è configurato sui numeri del progetto**, non sui valori predefiniti. La
  riformattazione del codice è stata fatta nel blocco 1, quella della documentazione nel blocco 2:
  entrambe in commit dedicati. Non rifarle e non cambiare le impostazioni senza rileggere
  [D17](00-decisioni-tecniche.md).

## Debiti tecnici aperti, in ordine di urgenza

1. **L'archivio si può perdere senza che nessuno faccia niente, e il seed lo maschera.**
   `navigator.storage.persist()` non esiste in `src/`; `ensureSeeded()` rende uno sfratto
   indistinguibile da un primo avvio; il backup è manuale e senza promemoria. **È il blocco 2 bis,
   cioè la prossima cosa.**
2. **Gli errori di scrittura non arrivano a nessuno.** `bootstrap()` non ha `try/catch` e dodici
   chiamate ai repository partono come `void` senza un solo `.catch`; non esiste un gestore di
   `unhandledrejection`. A quota esaurita l'utente digita e non succede niente. Blocco 2 bis.
   `docs/regole-codice.md` lo impone già come regola attiva: è un'inadempienza, non una funzionalità
   mancante.
3. **La chiave del servizio di routing viaggia in chiaro nel file di backup.** `settings` è in
   `BACKUP_TABLES`. Blocco 2 bis.
4. **I campi della tappa non sono modificabili:** `stopRepo.update` non ha un solo chiamante, e ogni
   tappa nasce a 0 kg. Blocco 3, e la stessa migrazione porta i bancali di
   [D24](00-decisioni-tecniche.md).
5. **`tripRepo.duplicate` è scritta e collaudata e non è raggiungibile.** Manca il pulsante.
   Blocco 3.
6. **Cancellare un mezzo azzera all'indietro i suoi consuntivi**, e cancellare una sede lascia il
   viaggio senza punto di partenza. Blocco 4, [D26](00-decisioni-tecniche.md).
7. **Nessun registro di manutenzione**, e dal 19 agosto il perimetro è più largo: entrano le scadenze
   di chi guida, quindi il blocco 4 acquisisce una dipendenza da una **rubrica autisti** che il 18
   agosto non era prevista. Blocco 4, [Step 17](17-manutenzioni-scadenze.md).
8. **Zero test sul calcolo dei costi**, benché sia un modulo puro e benché `CLAUDE.md` imponga il
   `critic` su ogni sua modifica. Blocco 5.
9. **Il prezzo carburante non è storicizzato**, e i report rivalorizzano ogni viaggio passato al
   prezzo di oggi. Blocco 5.
10. **`optimizer.ts` ha una seconda formula dei costi** che ignora costo fisso e costo autista.
    Blocco 5.
11. **`src/app/data.ts` viola H4**, con 17 dipendenti, e due dei suoi hook leggono **tabelle intere
    di tutte le aziende**. Blocco 7. Una preoccupazione è però caduta: `useLiveQuery` osserva le
    query Dexie eseguite **dentro** un repository, quindi spostarle non rompe la reattività.
12. **Nessun ambiente DOM per i test**, e manca `fake-indexeddb`. È più urgente di quanto dica la
    sua posizione: il blocco 2 bis tocca `bootstrap()`, il seed, il backup e `Settings`, cioè
    esattamente il codice che senza `fake-indexeddb` non si può collaudare. Blocco 7, da valutare se
    anticiparlo.
13. **La gestione delle sedi non esiste dall'interfaccia:** `depotRepo` ha zero chiamanti in
    scrittura. Quando nascerà, deve nascere **già con l'archiviazione** e non con un pulsante
    «elimina», o si riscrive. Blocco 7.
14. **Motorizzazioni ibride e plug-in.** Blocco 5.
15. **Manca la schermata per le eccezioni non gestite:** nessun `errorElement`. Blocco 7 — ma
    **non copre il caso peggiore**, perché `bootstrap()` fallisce prima che il router si monti: quel
    pezzo è il blocco 2 bis.
16. **Il pianificatore su schermo stretto è ancora rotto**, ed è voluto. Step 16B, blocco 6 bis,
    dopo i blocchi 3 e 6.

## Decisioni prese

**Il 18 agosto**, registrate in [D23](00-decisioni-tecniche.md): le due scadenze spariscono da
`Vehicle` con migrazione; il garage personale è un titolare come l'azienda, e il proprietario
polimorfo dello Step 15 è cancellato. Resta da presidiare, come **regola di interfaccia** e non più
di modello, che il garage non entri nelle somme aziendali.

**Il 19 agosto**, nove decisioni in quattro ADR — [D24](00-decisioni-tecniche.md),
[D25](00-decisioni-tecniche.md), [D26](00-decisioni-tecniche.md), [D27](00-decisioni-tecniche.md).
Le prime sette sono riassunte più sopra. Le ultime due sono state prese a valle, rileggendo il piano
appena scritto, e **chiudono le due sole domande che quel piano aveva lasciato aperte**:

8. **I dati personali restano nel backup, e l'esportazione lo dichiara.** Ometterli renderebbe il
   file una copia infedele, e al ripristino le scadenze delle persone sparirebbero in silenzio: una
   perdita silenziosa è peggio del rischio che si voleva evitare. La cifratura con una password
   scelta all'esportazione è stata valutata e scartata, perché aggiunge un modo nuovo di perdere
   tutto a uno strumento che esiste per non perdere niente.
9. **Una tappa che dichiara i bancali, su un mezzo che non li dichiara, si assegna — e si segnala.**
   Rifiutare sarebbe stato coerente con ciò che il codice fa già per la tipologia richiesta, ma in
   una flotta dove nessuno ha ancora compilato quel campo basterebbe una tappa a rendere metà flotta
   inutilizzabile. Assegnare in silenzio farebbe credere avvenuta una verifica che non c'è stata.
   **Conseguenza sul tipo, non sull'interfaccia:** `AssignmentResult` prende un terzo canale, o la
   segnalazione non ha dove passare.

## Decisioni che aspettano ancora il committente

- **Step 13:** se e quando introdurre account e aziende condivise. La raccomandazione era Supabase, e
  va **riletta contro i vincoli di [D27](00-decisioni-tecniche.md)** — costi ricorrenti a zero e
  apertura da URL — invece che presa com'è.
- **Step 15:** restano aperte la seconda e la terza decisione del documento — le voci di costo attive
  su un viaggio personale, e il profilo di percorso per i motocicli.
- **Step 17:** se la manutenzione registrata **sostituisce** `costPerKmExtra` o gli si affianca come
  confronto. Spetta al blocco 5. La domanda è cambiata di forma con [D25](00-decisioni-tecniche.md):
  nel registro finiranno anche spese che al chilometro non stanno in nessun modo.
- **Step 06:** se il riordino delle tappe a trascinamento serva davvero.

## C'è un documento di proposte non ancora valutate

[proposte-da-valutare.md](proposte-da-valutare.md) contiene **cinquanta voci** prodotte da
un'analisi multiagente il 19 agosto, verificate contro il codice e contro questo piano, con
l'evidenza `file:riga` per ciascuna. **Non sono piano**: sono materiale da cui il committente
sceglie. Le voci accolte finora hanno già generato D24-D27 e il blocco 2 bis; quando una viene
accolta si sposta nello step che le compete e sparisce da lì.

Chi apre una sessione nuova non deve leggerlo tutto: serve quando ci si chiede «questa cosa l'ha già
notata qualcuno?».

---

---

## Prompt per la prossima sessione

Da incollare all'inizio di una nuova sessione. Copre **un solo blocco** e si ferma prima del
successivo.

```
Progetto Truck Track. Oggi si fa il blocco 2 bis della sequenza, e solo quello: la sezione «Tenuta
dei dati» dello Step 02. È circa un giorno di lavoro. Lavora fino in fondo senza chiedermi il
permesso a ogni passo: fermati solo se una decisione cambia davvero il prodotto.

## Leggi prima
CLAUDE.md alla radice (guardrail H1-H6 e S1-S6, regole grafiche, soglie di revisione multiagente),
docs/work-plan/README.md per la sequenza, e nell'ordine:
- docs/work-plan/02-modello-dati.md, sezione «Tenuta dei dati · blocco 2 bis» — sono le sei caselle
- D27 in docs/work-plan/00-decisioni-tecniche.md — che cosa il browser garantisce davvero, con le
  fonti verificate, e perché Electron non si anticipa
- R03 in docs/work-plan/rischi-e-note.md — il rischio, riscritto il 19 agosto
- docs/regole-codice.md, sezione Asincronia — la regola sul modulo unico degli errori esiste già ed
  è disattesa: non è una funzionalità da inventare, è un obbligo da applicare

## Perché questo blocco viene prima, così non lo rimetti in discussione a metà
Oggi l'archivio si può perdere senza che l'utente faccia niente — il browser lo sfratta — e
l'applicazione **copre la perdita**: ensureSeeded() semina i dati dimostrativi quando il database è
vuoto, quindi uno sfratto è indistinguibile da un primo avvio. Il ritorno non è tecnico: in uno
strumento di cui non ci si fida non si mettono dati veri, e senza dati veri i blocchi 3, 4 e 5 si
collaudano per sempre sul seed.

## Che cosa comprende
Le sei caselle della sezione. In sintesi: navigator.storage.persist() con l'esito mostrato; il primo
avvio come scelta esplicita invece del seed automatico; data dell'ultimo backup con avviso quando
invecchia; spazio occupato e stimato nelle impostazioni; un gate su bootstrap() che non lasci la
pagina bianca, con gli eventi Dexie blocked e versionchange; e orsApiKey fuori da Settings e quindi
fuori dal backup, con l'avviso in esportazione e importazione.

## Che cosa NON comprende, ed è deliberato
Electron, SQLite, PWA, service worker e qualunque scelta sul futuro del database: D27 le sospende
tutte, e la domanda che le scioglierà è una sola — «chi installa il programma e chi lo apre da un
link devono vedere gli stessi dati?». Non toccare lo schema Dexie: la prima version(2) è del blocco
4 e ha già il suo elenco, scritto nello Step 02 sotto «Ciò che deve entrare nella prima version(2)».

## Tre cose verificate che ti risparmiano un giro
1. persist() è una RICHIESTA, non una garanzia: false è il caso normale da progettare, non un
   errore. Chrome ed Edge decidono in silenzio, Firefox apre un pannello — quindi la chiamata va
   fatta dentro un gesto dell'utente — Safari decide in silenzio.
2. Lo sfratto prende l'origine intera: IndexedDB e localStorage insieme. Per questo una sentinella
   scritta in localStorage NON serve a rilevare la perdita, e la scelta esplicita al primo avvio è
   l'unica forma a prova di sfratto.
3. storage.estimate() è deliberatamente impreciso: si mostra come ordine di grandezza, non ci si
   costruiscono sopra soglie di comportamento. La difesa vera è intercettare QuotaExceededError.

## Disciplina
Il blocco tocca src/db/, quindi il `critic` è obbligatorio a prescindere dalla dimensione, come
impone CLAUDE.md. Il `supervisor` sul piano prima di scrivere se decidi di allargare il perimetro.
Misura, non dedurre: la sessione del blocco 2 ha scoperto due difetti solo misurando, e uno di
questi — lo sbordo misurato sul documento invece che su `main`, D22 — era stato creduto per un
blocco intero.

## Cosa NON rifare
Lo Step 14 è chiuso, 34 caselle su 34. Il blocco 1 e il blocco 2 pure. Prettier è già passato sul
codice e sui documenti, in due commit dedicati: non rilanciarlo e non cambiare le impostazioni
senza rileggere D17.

## Fine sessione
Aggiorna i contatori dello Step 02 e dello Step 01 e lo stato globale in README.md, aggiorna
RIPRENDI-QUI.md con lo stato reale, e sostituisci questo prompt con quello del blocco 3 — il
dettaglio tappa — senza iniziarlo. Ricorda che il prompt del blocco 3 deve includere i bancali di
D24: sono una terza dimensione opzionale su Stop e su Vehicle, e vanno aperti nella stessa
migrazione di timeWindow e priority, o Stop si migra due volte.
```

---

## Storia: che cosa ha chiuso il blocco 2

Tutte e otto le caselle di 16A, misurate e non dedotte. Le misure sono nello
[Step 16](16-tablet-e-mobile.md); qui il senso.

- **Due soglie sole, `tablet` 768 e `desktop` 1024**, e i nomi predefiniti di Tailwind — `sm:`,
  `md:`, `lg:`, `xl:`, `2xl:` — **rimossi dal tema**. Il perché è in [D18](00-decisioni-tecniche.md).
  Ha un prezzo che va conosciuto: una `md:` rimasta in giro non dà errore, **non genera nulla in
  silenzio**. Per questo è nato il guardrail **H6**, bloccante, che l'hook intercetta.
- **La barra laterale su telefono è un pannello** (`SidebarPanel.tsx`), con trappola del focus,
  chiusura con Escape e ritorno del focus nativo — lì un `Dialog.Trigger` vero esiste, al contrario
  di `ui/Dialog.tsx`.
- **I bersagli toccabili arrivano a 44 px** con la variante `touch:`, che si decide dal puntatore
  **oppure** dalla larghezza ([D19](00-decisioni-tecniche.md)). I controlli che comparivano al solo
  passaggio del mouse — riordino e cancellazione della tappa, cancellazione di un luogo — al tocco
  sono sempre visibili.
- **L'elenco viaggi è una struttura sola che va a capo**, non due impaginazioni alternate, e le
  larghezze di colonna che erano scritte due volte ora vivono in `tripColumns.ts`
  ([D20](00-decisioni-tecniche.md)).
- **Sbordo orizzontale a 375, 768 e 1024 px: zero**, su tutte le pagine tranne il pianificatore.
  Era 113 px. **Misurato su `main`, non sul documento** — e non è una precisazione da poco: vedi
  sotto.

**Due difetti trovati solo misurando**, che è il motivo per cui si misura:

1. La forma abbreviata di `@custom-variant` **interseca** le condizioni invece di unirle. A 375 px
   in emulazione mobile sembrava funzionare — erano vere entrambe — e a 768 px con il mouse i
   bersagli restavano a 36 px. Serve la forma estesa. È scritto in [D19](00-decisioni-tecniche.md).
2. `npm run format:check` **era rosso da prima di questa sessione**, su 26 file di documentazione, e
   la tabella di stato lo dava per pulito. La riformattazione iniziale di D17 aveva coperto `src/` e
   non i documenti. Rimesso in riga in un commit dedicato.
3. **Lo sbordo orizzontale si misurava nel posto sbagliato.** `documentElement.scrollWidth` dava
   zero su tutte le pagine, e la pagina sbordava lo stesso: qui scorre `main`, che ha
   `overflow-y: auto` e quindi **si tiene per sé** anche lo sbordo orizzontale. Sul cruscotto a 375
   px erano 71 px, per una scheda che non sapeva stringersi attorno a un grafico. Rimediato con
   `min-w-0` su `Card`; il metodo giusto e la storia stanno in [D22](00-decisioni-tecniche.md).
   **Da qui in poi si misurano i contenitori che scorrono, non il documento.**
