# Riprendi qui

Punto di ripartenza per una nuova sessione. Va aggiornato alla fine di ogni sessione di
lavoro, così la successiva non deve ricostruire il contesto.

**Ultimo aggiornamento:** 19 agosto 2026 · **Blocco 2 bis chiuso** (tenuta dei dati) · **due ADR
nuovi, [D28](00-decisioni-tecniche.md) e [D29](00-decisioni-tecniche.md)**

---

## Dove siamo

Demo funzionante e verificata nel browser, su `https://github.com/brunelloalessio-dev/Truck-Track`,
ramo `main`. Aziende, flotta, cruscotto del mezzo, pianificazione percorsi su mappa con ricerca
indirizzi, ottimizzazione dell'ordine delle tappe, calcolo costi, report su otto mesi di dati
dimostrativi, backup JSON. Si usa anche su telefono e su tablet, salvo il pianificatore, che è
deliberatamente rimasto indietro e ha il suo motivo.

**Da oggi l'archivio è degno di fiducia**, e questo era il punto del blocco appena chiuso: una
perdita si **vede** invece di essere coperta dai dati dimostrativi, il backup ha una data che
invecchia sotto gli occhi, e un avvio che va male lo dice invece di lasciare la pagina bianca. I dati
veri si possono inserire — che è la condizione perché i blocchi 3, 4 e 5 non si collaudino per sempre
sul seed.

L'avanzamento puntuale è in [README.md](README.md), la sequenza di lavoro pure.

| Comando                | Esito, il 19 agosto 2026                                                                  |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| `npm run build`        | verde                                                                                     |
| `npx vitest run`       | **74 test verdi su 4 file** — erano 54 su 2                                               |
| `npm run lint`         | esce con 0 — 15 avvisi, tutti preesistenti, errori nessuno                                |
| `npm run format:check` | verde                                                                                     |
| Verifica nel browser   | quattro schermate di avvio, primo avvio, importazione e sfratto simulato: tutte a schermo |

## La prossima cosa da fare

**Blocco 3 — [Step 06](06-pianificazione-percorso.md), il dettaglio della tappa.** Il prompt pronto
da incollare è in fondo a questo documento.

`stopRepo.update` non ha un solo chiamante: **ogni tappa nasce con 0 kg e resta così per sempre**, e
`tripRepo.duplicate` è scritta, collaudata e non raggiungibile perché manca il pulsante. Senza
carichi veri i vincoli del blocco 6 non possono mordere.

La stessa migrazione porta `timeWindow`, `priority` e i **bancali** di
[D24](00-decisioni-tecniche.md), o `Stop` si migra due volte.

## Che cosa ha chiuso il blocco 2 bis

Le sei caselle di [Step 02](02-modello-dati.md) «Tenuta dei dati» e le tre di
[Step 01](01-fondamenta.md) «Accessibilità». Le scelte stanno in [D28](00-decisioni-tecniche.md) e
[D29](00-decisioni-tecniche.md); qui il senso.

- **Il primo avvio è una scelta esplicita.** `ensureSeeded()` non esiste più: chi apre un archivio
  vuoto sceglie fra partire da zero, importare un backup e caricare i dati dimostrativi — e il titolo
  dice il fatto, «l'archivio di questo browser è vuoto», non «benvenuto», perché la stessa schermata
  la vede chi i dati li aveva. **La traccia della scelta vive dentro l'archivio**, non in
  `localStorage`: una sentinella scritta fuori sopravviverebbe allo sfratto e lo nasconderebbe.
- **La conservazione si chiede al browser**, dentro un gesto dell'utente, e l'esito si legge nelle
  impostazioni. **Misurato: Chromium risponde no**, in silenzio, con 341 kB occupati su 4,9 GB
  concessi. `false` è davvero il caso normale da progettare, non l'errore da segnalare.
- **La data dell'ultimo backup si vede**, e oltre i 14 giorni compare una pastiglia nella barra
  superiore che porta alle impostazioni e sparisce da sola appena il backup c'è.
- **La chiave di OpenRouteService è uscita da `Settings`** e quindi dal file di backup. Due
  serrature sulla stessa porta: il campo non è più nel modello, e l'esportazione tiene solo i campi
  che il modello dichiara — così la promessa non dipende dall'ordine di due promesse.
- **L'avvio ha sette fasi e un `try/catch`**, gli eventi Dexie `blocked` e `versionchange` compresi.
- **Gli errori arrivano a qualcuno:** `showError` è l'unico punto di uscita, `describeError` è puro e
  collaudato, e c'è un gestore di `unhandledrejection`.
- **Accessibilità:** i token di stato del tema chiaro sono stati abbassati dopo una misura WCAG,
  `prefers-reduced-motion` è rispettato, i grafici non animano più per un secondo e mezzo, e c'è il
  salto al contenuto.

**Quattro difetti trovati solo misurando**, che è il motivo per cui si misura:

1. **`onBlocked` era cablato sulla fase sbagliata**, e la schermata «un'altra scheda tiene aperto
   l'archivio» era codice morto. Non l'ho scritta sbagliata: l'ho **rotta io** con una sostituzione
   di prova che ha colpito tutte le occorrenze invece di una. L'ha trovata il `critic`, ed è il
   motivo per cui quel passaggio non è facoltativo.
2. **Il pulsante «Esporta backup» dipingeva 21 px di testo fuori dal proprio bordo a 375 px**,
   perché stava nell'intestazione della scheda. Un `whitespace-nowrap` che non entra non stringe il
   pulsante.
3. **La barra superiore sbordava di 4 px a 375 px** appena le si aggiungeva la pastiglia del backup:
   il selettore dell'azienda non scendeva sotto la larghezza del nome. Rimediato con `min-w-0`, che
   è la stessa lezione di [D22](00-decisioni-tecniche.md) su un altro elemento.
4. **La misura dello sbordo aveva un terzo punto cieco.** Non il documento, non `main`: un elemento
   con `overflow: visible` più largo del proprio riquadro non fa scorrere niente e dipinge fuori dai
   bordi. Ne restano due preesistenti, censiti nello [Step 16](16-tablet-e-mobile.md).

E **una cosa che sembrava un difetto e non lo era**: `sr-only focus:not-sr-only` sembrava non
funzionare, e la causa era il browser automatico — `document.hasFocus()` è falso, quindi nessun
elemento corrisponde a `:focus`. È la famiglia di trappole di [D13](00-decisioni-tecniche.md), e il
primo posto da guardare quando qualcosa «non funziona» solo lì.

## Cose da sapere prima di toccare il codice

- **Regole vincolanti:** `CLAUDE.md` alla radice. Un componente per file, massimo 350 righe, niente
  `any`, la UI non importa mai Dexie direttamente, ogni chiamata esterna passa da
  `src/services/cache.ts`, due sole soglie responsive (`tablet:`, `desktop:`) più `touch:`.
- **Nuovo da oggi, e sono due regole che si dimenticano facilmente:**
  1. **Ciò che non deve finire nel backup non sta nelle tabelle Dexie**, ma dietro
     `src/lib/localValue.ts`. `exportAll()` esporta le tabelle: un segreto scritto in `Settings`
     finisce nel file che l'utente passa a un collega.
  2. **Un errore che l'utente deve vedere passa da `showError`**, e le scritture che partono senza
     essere attese si chiudono con `.catch(reportFailure('…'))`. Esiste un gestore di
     `unhandledrejection`: una promessa rifiutata e dimenticata diventa una notifica generica in
     faccia all'utente, che è peggio di un messaggio scritto bene. Un silenzio voluto si dichiara,
     come fa `bestEffort` in `src/services/cache.ts`.
- **La chiave OpenRouteService è opzionale** e **non vive più in `Settings`**: si legge con
  `useOrsApiKey()` e si ripulisce con `apiKeyForRequests()`. Senza chiave l'applicazione stima le
  distanze in linea d'aria e usa Nominatim.
- **Si scrive prima il telefono.** La classe senza prefisso è il caso stretto; `tablet:` e
  `desktop:` allargano.
- **Un campo o un pulsante non dichiara la propria altezza:** la prende da `CONTROL_CLASS` o da
  `Button`. Le righe di elenco e di navigazione stanno a `h-9` e non sono controlli — è
  [D30](00-decisioni-tecniche.md), e il `critic` lo segnalerà a chi non lo sa.
- **Niente memoria dell'agente su questo progetto.** Tutto ciò che deve sopravvivere alla sessione va
  scritto in un file Markdown nel repository.
- **MapLibre è bloccato alla 5.24**, non aggiornare alla 6: vedi [D10](00-decisioni-tecniche.md).
- **Se qualcosa sembra non muoversi o non reagire nel browser automatico**, leggi
  [D13](00-decisioni-tecniche.md) prima di sospettare il codice. Le conseguenze note sono cinque, e
  la quinta è di oggi: **il documento non ha il focus**, quindi `:focus` non corrisponde a nulla e
  nessuna verifica sul focus è possibile lì.
- **Su iPhone e iPad l'installazione alla schermata Home non è un vezzo: è la condizione per tenere i
  dati.** Safari cancella lo storage script-writable dopo sette giorni d'uso senza interazione con il
  sito, e le applicazioni della Home sono esentate — ma hanno un archivio **separato**, quindi vanno
  installate **prima** di inserire dati veri. È in [D27](00-decisioni-tecniche.md); la casella che la
  renderebbe possibile — manifest e icone — è ancora aperta nello [Step 01](01-fondamenta.md).
- **Prettier è configurato sui numeri del progetto**, non sui valori predefiniti. Non rilanciare la
  riformattazione globale e non cambiare le impostazioni senza rileggere
  [D17](00-decisioni-tecniche.md).

## Debiti tecnici aperti, in ordine di urgenza

I primi tre della lista precedente sono chiusi: l'archivio non si perde più in silenzio, gli errori
di scrittura arrivano a qualcuno, e la chiave del servizio di routing non viaggia più nel backup.

1. **I campi della tappa non sono modificabili:** `stopRepo.update` non ha un solo chiamante, e ogni
   tappa nasce a 0 kg. **È il blocco 3, cioè la prossima cosa**, e la stessa migrazione porta i
   bancali di [D24](00-decisioni-tecniche.md).
2. **`tripRepo.duplicate` è scritta e collaudata e non è raggiungibile.** Manca il pulsante.
   Blocco 3.
3. **Il file di backup di oggi smetterà di aprirsi il giorno del blocco 4.** `backupDataSchema` ha le
   tabelle come chiavi obbligatorie: appena entrano le due della manutenzione, ogni file esportato
   prima fallisce la validazione. Serve una catena di innalzamento `v1→v2` **prima** della
   validazione, e va fatta nel blocco 3 — dopo il blocco 4 esistono già file irrecuperabili. È la
   voce 5 di [proposte-da-valutare.md](proposte-da-valutare.md).
4. **Cancellare un mezzo azzera all'indietro i suoi consuntivi**, e cancellare una sede lascia il
   viaggio senza punto di partenza. Blocco 4, [D26](00-decisioni-tecniche.md).
5. **Nessun registro di manutenzione**, e dal 19 agosto il perimetro comprende le scadenze di chi
   guida, quindi il blocco 4 dipende da una **rubrica autisti**. [Step 17](17-manutenzioni-scadenze.md).
6. **Zero test sul calcolo dei costi**, benché sia un modulo puro e benché `CLAUDE.md` imponga il
   `critic` su ogni sua modifica. Blocco 5.
7. **Il prezzo carburante non è storicizzato**, e i report rivalorizzano ogni viaggio passato al
   prezzo di oggi. Blocco 5.
8. **`optimizer.ts` ha una seconda formula dei costi** che ignora costo fisso e costo autista.
   Blocco 5.
9. **`src/app/data.ts` viola H4**, con 17 dipendenti, e due dei suoi hook leggono tabelle intere di
   tutte le aziende. Blocco 7. I tre hook nuovi del blocco 2 bis non peggiorano la violazione: usano
   `useSyncExternalStore` verso servizi, non Dexie.
10. **Nessun ambiente DOM per i test**, e manca `fake-indexeddb`. Si sente: il blocco 2 bis ha
    collaudato con test puri tutto ciò che poteva — 20 test nuovi — e ha dovuto verificare **a mano
    nel browser** il primo avvio, l'importazione, il travaso della chiave e le schermate di guasto.
    Blocco 7, da valutare se anticiparlo al 3.
11. **La gestione delle sedi non esiste dall'interfaccia:** `depotRepo` ha zero chiamanti in
    scrittura. Quando nascerà, deve nascere **già con l'archiviazione**. Blocco 7.
12. **Motorizzazioni ibride e plug-in.** Blocco 5.
13. **Manca la schermata per le eccezioni di rendering:** nessun `errorElement`, nessun error
    boundary. Il caso peggiore — l'avvio — è coperto dal blocco 2 bis; un'eccezione durante il
    rendering lascia ancora la pagina bianca. Blocco 7.
14. **Il pianificatore su schermo stretto è ancora rotto**, ed è voluto. Step 16B, blocco 6 bis.
15. **Due sbordi orizzontali preesistenti**, misurati il 19 agosto e non chiusi perché il rimedio
    generale tocca `CardHeader`, che è condiviso: [Step 16](16-tablet-e-mobile.md).
16. **Nessuna copia dei dati fuori da questo browser.** Non è un debito di codice: è la domanda di
    [D27](00-decisioni-tecniche.md), e aspetta il committente.

## Decisioni prese

**Il 18 agosto**, in [D23](00-decisioni-tecniche.md): le due scadenze spariscono da `Vehicle` con
migrazione; il garage personale è un titolare come l'azienda, e il proprietario polimorfo dello
Step 15 è cancellato.

**Il 19 agosto, nove decisioni del committente** in [D24](00-decisioni-tecniche.md),
[D25](00-decisioni-tecniche.md), [D26](00-decisioni-tecniche.md) e
[D27](00-decisioni-tecniche.md). In sintesi, e per esteso negli ADR:

- **Il carico** (D24): i bancali si contano come terza dimensione **opzionale**, e il vincolo si
  applica solo quando entrambi i lati hanno il dato; il ritiro non si modella — da cui il controllo
  di capacità cumulativo di `assignStopsToVehicles` **è corretto** e non va «aggiustato»; motrice e
  rimorchio sono un mezzo solo. Una tappa con bancali su un mezzo che non li dichiara **si assegna e
  si segnala**, e `AssignmentResult` prende un terzo canale.
- **Le scadenze** (D25): entra nel registro tutto ciò che condiziona la possibilità di far circolare
  il mezzo, **patente e CQC di chi guida comprese**; le scadenze prendono un intestatario di tre
  specie, e nasce una rubrica minima degli autisti — `Vehicle.driverName` diventa `driverId`.
- **L'archiviazione** (D26): mezzi, sedi e luoghi si archiviano con `archivedAt`, non si cancellano
  quando lo storico li cita.
- **Il futuro del database** (D27): non si sceglie. Tre vincoli — il browser conta, quante persone
  useranno gli stessi dati non si sa, i costi ricorrenti restano a zero. **Electron non si
  anticipa.** I dati personali restano nel backup e l'esportazione lo dichiara.

**Il 19 agosto, a valle del blocco 2 bis**, in [D28](00-decisioni-tecniche.md) e
[D29](00-decisioni-tecniche.md): le scelte di implementazione della tenuta dei dati e
dell'accessibilità, con i limiti dichiarati. Non sono decisioni di prodotto e non hanno richiesto il
committente.

**E una decisa dal committente a fine giornata**, in [D30](00-decisioni-tecniche.md), su una
segnalazione del `critic`: `h-9` e `font-bold` nei file di navigazione erano fuori dalla scala delle
_Regole grafiche_, ed erano un pattern e non una svista. La risposta è in tre parti, perché i casi
erano tre e non uno:

- **una riga non è un controllo**, e sta a `h-9`: una riga si scorre con l'occhio e la sua densità è
  una funzionalità, un controllo si centra col dito e la sua misura minima è un vincolo. Nessun pixel
  è cambiato, la regola è stata scritta in `CLAUDE.md`;
- **i quattro controlli del pianificatore sì**: `Input` e `Select` forzati a 36 px non erano
  difendibili, e la correzione **toglie l'override** invece di riscrivere `h-9.5` — chi ripete un
  valore della scala lo può ripetere sbagliato;
- **l'iniziale dell'azienda resta in grassetto** ed è ora un'eccezione dichiarata: un carattere solo,
  in negativo, dentro un fondo pieno.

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
- **Step 06:** se il riordino delle tappe a trascinamento serva davvero.

## C'è un documento di proposte non ancora valutate

[proposte-da-valutare.md](proposte-da-valutare.md) contiene **cinquanta voci** prodotte da
un'analisi multiagente il 19 agosto, verificate contro il codice, con l'evidenza `file:riga` per
ciascuna. **Non sono piano**: sono materiale da cui il committente sceglie. Il blocco 2 bis ne ha
chiuse sei — 1, 8, 9, 10, 32, 33 — e metà della 31; restano segnate «chiusa» in elenco invece di
sparire, perché il numero è l'identificativo con cui le sezioni si citano a vicenda.

Chi apre una sessione nuova non deve leggerlo tutto: serve quando ci si chiede «questa cosa l'ha già
notata qualcuno?».

---

---

## Prompt per la prossima sessione

Da incollare all'inizio di una nuova sessione. Copre **un solo blocco** e si ferma prima del
successivo.

```
Progetto Truck Track. Oggi si fa il blocco 3 della sequenza, e solo quello: il dettaglio della
tappa, dallo Step 06. Lavora fino in fondo senza chiedermi il permesso a ogni passo: fermati solo
se una decisione cambia davvero il prodotto.

## Leggi prima
CLAUDE.md alla radice (guardrail H1-H6 e S1-S6, regole grafiche, soglie di revisione multiagente),
docs/work-plan/README.md per la sequenza, e nell'ordine:
- docs/work-plan/06-pianificazione-percorso.md, sezione «Editor delle tappe» — sono le caselle
- D24 in docs/work-plan/00-decisioni-tecniche.md — il carico: bancali opzionali, il ritiro che non
  si modella, e perché il controllo di capacità cumulativo È GIÀ CORRETTO e non va «aggiustato»
- docs/work-plan/02-modello-dati.md, sezione «Ciò che deve entrare nella prima version(2)» — la
  prima migrazione è del blocco 4 e ha già il suo elenco: qui NON la si anticipa
- la voce 5 di docs/work-plan/proposte-da-valutare.md — l'innalzamento del file di backup, che è
  l'unica cosa del lotto che diventa più cara ogni giorno
- docs/regole-codice.md, sezione Asincronia — e in particolare la regola 3: il modulo unico degli
  errori adesso ESISTE (src/app/errors.ts, showError e reportFailure), quindi ogni scrittura nuova
  ci passa. Non reinventarlo.

## Perché questo blocco viene ora
stopRepo.update non ha un solo chiamante: ogni tappa nasce con 0 kg e resta così per sempre. Finché
è così, i vincoli del blocco 6 non possono mordere e l'ottimizzatore ripartisce tappe che pesano
zero. Ora che l'archivio è degno di fiducia — blocco 2 bis, D28 — i dati veri si possono inserire,
ed è su dati veri che questo blocco va provato.

## Che cosa comprende
1. Il dialogo di dettaglio della tappa: carico in kg e m³, tempo di servizio, note — e i tre campi
   che nel modello NON esistono ancora: timeWindow, priority e demandPallets.
2. I BANCALI di D24: Stop.demandPallets e Vehicle.capacityPallets, entrambi OPZIONALI. Vanno aperti
   nella STESSA migrazione di timeWindow e priority, o Stop si migra due volte. Il vincolo che li
   confronta è dello Step 07 e si applica solo quando entrambi i lati hanno il dato: qui si aggiunge
   il campo e il modo di inserirlo, non la regola di assegnazione.
3. Il pulsante che rende raggiungibile tripRepo.duplicate, che è scritta e collaudata e non ha un
   chiamante.
4. La catena di innalzamento del FILE di backup, v1→v2, applicata all'oggetto JSON PRIMA della
   validazione Zod, con i valori predefiniti in un modulo unico condiviso con il futuro upgrade() di
   Dexie. Non un motore di migrazione: funzioni pure. Va fatta adesso perché dal blocco 4 in poi
   esistono già file esportati che nessuno saprebbe più leggere.

## Che cosa NON comprende, ed è deliberato
Le due tabelle della manutenzione e la rubrica autisti (blocco 4, Step 17). Il vincolo dei bancali
nell'ottimizzatore (blocco 6). Il modello dei costi e il prezzo storicizzato (blocco 5). Il
pianificatore su schermo stretto (blocco 6 bis): a 375 px la mappa è larga 0 px, è voluto, non
provare a sistemarlo di passaggio.

## Tre cose verificate che ti risparmiano un giro
1. La migrazione di Stop è UNA. timeWindow, priority e demandPallets entrano insieme: sono tre
   campi opzionali, quindi non rompono i backup esistenti — ma se li aggiungi in due momenti diversi
   scrivi due upgrade() invece di uno.
2. Il controllo di capacità cumulativo di assignStopsToVehicles NON è un'approssimazione: è corretto,
   perché una tappa non è un ritiro (D24). Va commentato nel codice perché nessuno lo «aggiusti».
3. Il file di backup si valida con backupFileSchema, che ha le tabelle come chiavi obbligatorie:
   l'innalzamento va applicato PRIMA di safeParse, non dopo, o il file vecchio viene respinto prima
   di poter essere innalzato. Il punto unico dove entra è readValidatedBackup in src/db/backup.ts.

## Disciplina
Il blocco tocca src/db/ e apre la prima migrazione dello schema del progetto, quindi il `critic` è
obbligatorio a prescindere dalla dimensione, e il `supervisor` sul piano PRIMA di scrivere: qui non è
facoltativo come nel blocco 2 bis, perché una migrazione sbagliata non si annulla.
Misura, non dedurre. Nel blocco 2 bis il `critic` ha trovato una regressione che io avevo introdotto
con una sostituzione di prova — una schermata diventata codice morto — e la misura nel browser ha
trovato due sbordi orizzontali che nessuna delle due misure precedenti vedeva.

## Cosa NON rifare
Lo Step 14 è chiuso, 34 caselle su 34. I blocchi 1, 2 e 2 bis pure. Prettier è già passato su codice
e documenti: non rilanciarlo e non cambiare le impostazioni senza rileggere D17. Il modulo degli
errori, la schermata di primo avvio e i moduli fuori da Dexie (src/lib/localValue.ts,
src/services/apiKey.ts, src/services/backupJournal.ts) esistono: si usano, non si riscrivono.

## Fine sessione
Aggiorna i contatori dello Step 06 e dello Step 02 e lo stato globale in README.md, aggiorna
RIPRENDI-QUI.md con lo stato reale, e sostituisci questo prompt con quello del blocco 4 — le
manutenzioni e le scadenze — senza iniziarlo. Ricorda che il prompt del blocco 4 deve dire che il
perimetro è più largo di com'era il 18 agosto: con D25 entrano anche patente, CQC, carta tachigrafica
e visita medica di chi guida, quindi il blocco 4 dipende da una rubrica autisti che prima non era
prevista.
```

---

## Storia: che cosa ha chiuso il blocco 2

Tutte e otto le caselle di 16A. Le misure sono nello [Step 16](16-tablet-e-mobile.md).

- **Due soglie sole**, `tablet` 768 e `desktop` 1024, e i nomi predefiniti di Tailwind rimossi dal
  tema ([D18](00-decisioni-tecniche.md)). Ha un prezzo: una `md:` rimasta in giro **non genera nulla
  in silenzio**, e per questo è nato il guardrail **H6**, bloccante, che l'hook intercetta.
- **La barra laterale su telefono è un pannello**, con trappola del focus e ritorno del focus.
- **I bersagli toccabili arrivano a 44 px** con la variante `touch:`, che si decide dal puntatore
  **oppure** dalla larghezza ([D19](00-decisioni-tecniche.md)).
- **L'elenco viaggi è una struttura sola che va a capo**, e le larghezze di colonna vivono in un
  posto solo ([D20](00-decisioni-tecniche.md)).
- **Sbordo orizzontale a 375, 768 e 1024 px: zero**, era 113 px. Misurato su `main` e non sul
  documento — la lezione sta in [D22](00-decisioni-tecniche.md), e il blocco 2 bis le ha aggiunto un
  terzo punto cieco.

Due difetti trovati solo misurando: la forma abbreviata di `@custom-variant` **interseca** le
condizioni invece di unirle ([D19](00-decisioni-tecniche.md)), e `npm run format:check` era rosso su
26 file di documentazione da prima di quella sessione, senza che nessuno lo sapesse.
