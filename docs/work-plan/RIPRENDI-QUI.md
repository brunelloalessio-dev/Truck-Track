# Riprendi qui

Punto di ripartenza per una nuova sessione. Dice **dove siamo, che cosa non rifare e che cosa fare
adesso**, e nient'altro.

**Che cosa non c'è più qui, e dove è andato.** Questo file portava la storia di sette blocchi ed era
arrivato a seicento righe. La storia sta in [storia.md](storia.md); le misure di stato nella tabella
del [README](README.md), che è l'unico posto in cui si aggiornano; i motivi delle scelte in
[00-decisioni-tecniche.md](00-decisioni-tecniche.md). Il perché in
[D36](00-decisioni-tecniche.md).

**Ultimo aggiornamento:** 19 agosto 2026 · **Blocco 6 ter chiuso** (riordino del piano e strumenti di
progetto) · **un ADR nuovo, [D36](00-decisioni-tecniche.md)**

---

## Dove siamo

Demo funzionante e verificata nel browser, su `https://github.com/brunelloalessio-dev/Truck-Track`,
ramo `main`. Aziende, flotta, cruscotto del mezzo, pianificazione percorsi su mappa con ricerca
indirizzi, ripartizione automatica delle tappe fra i mezzi, manutenzioni e scadenze, calcolo costi
con prezzi storicizzati, report su otto mesi di dati dimostrativi, backup JSON. **Si usa su telefono
e su tablet senza eccezioni**, pianificatore compreso.

**Da oggi il piano si conta da solo e le regole hanno un cancello.** `npm run verify` incatena tipi,
test, linter, formattatore e guardrail; `npm run guardrails` misura H1/H3/H4/H5/H6 su tutto `src/`;
`npm run checkboxes` verifica che i contatori del piano tornino con le caselle vere. Due skill —
`measure-screen` e `close-block` — mettono in file ciò che sette blocchi hanno rifatto a mano.

**Lo stato misurato sta nella tabella del [README](README.md)**, e solo lì.

## La prossima cosa da fare

**Blocco 7 — anagrafiche e cruscotti.** Il prompt pronto da incollare è in fondo a questo documento.

È il blocco più grande del piano — 48 caselle su cinque step — e **ha un ordine interno**, perché tre
delle sue caselle sono la premessa delle altre: le **sedi**, l'**aggregazione per mezzo unica**,
l'**ambiente di test**. Poi le schermate. Il dettaglio, con i numeri, è nella sezione «Prossima cosa
da fare» del [README](README.md).

## Cose da sapere prima di toccare il codice

- **Regole vincolanti:** `CLAUDE.md` alla radice. Un componente per file, massimo 350 righe, niente
  `any`, la UI non importa mai Dexie direttamente, ogni chiamata esterna passa da
  `src/services/cache.ts`, due sole soglie responsive (`tablet:`, `desktop:`) più `touch:`.
- **Prima di dichiarare finito qualcosa:** `npm run verify`. **Non piparlo in `tail`, `head` o
  `grep`**: l'esito osservato diventerebbe quello della pipe e un passo fallito passerebbe per verde.
- **Se una schermata cambia forma:** la skill `measure-screen`, che sa già dove il metodo di misura
  ha tre punti ciechi. **Prima di chiudere un blocco:** la skill `close-block`.
- **Niente memoria dell'agente su questo progetto.** Tutto ciò che deve sopravvivere alla sessione va
  scritto in un file Markdown nel repository. E ogni cosa vive **in un posto solo**: la tabella di
  `CLAUDE.md` dice quale — quattro numeri su sei erano già divergenti quando le copie erano tre.

### Le regole nate dai blocchi precedenti, che restano vive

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
- **Se cambiando azienda la risposta cambia, non va in `Settings`.** Lì restano `currency`, `theme` e
  `activeCompanyId`; i costi stanno in `companySettings` e `fuelPrices`.
- **«Ibrido» non è un carburante.** `FuelType` è ciò che si compra e ha un prezzo; come il mezzo si
  muove lo dice `Powertrain`. `fuelLiters` sono **solo litri**, i kWh stanno in `energyKwh`.
- **Un campo numerico facoltativo passa da `blankableNumber`**: `Number(null)` vale zero, e un campo
  mai toccato arriva a `setValueAs` come `null`.
- **Si filtra dove una cosa si sceglie, non dove si conta.** Al valore predefinito, archiviare un
  mezzo toglieva 4.585 € da otto mesi di consuntivo — [D32](00-decisioni-tecniche.md). E **un menu di
  scelta tiene dentro il valore già selezionato anche se archiviato**, o cade sul vuoto e lo scrive
  in archivio al primo salvataggio: la regola è `src/lib/archivable.ts`.
- **Le decisioni di una migrazione stanno in funzioni pure**, condivise fra l'`upgrade()` di Dexie e
  il passo del backup. Due copie divergono al primo campo, e a scoprirlo è chi reimporta un backup.
- **La versione del file di backup e quella di Dexie sono due numeri diversi**, oggi 4 e 3. Chi
  aggiunge una tabella al backup aggiunge un passo in `src/db/backupUpgrades.ts`, e un test diventa
  rosso se se ne dimentica — [D31](00-decisioni-tecniche.md).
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
4. **`src/app/data.ts` interroga Dexie direttamente** in tredici punti: è la violazione H4 censita da
   [D15](00-decisioni-tecniche.md), ed è l'unica eccezione dichiarata di `npm run guardrails`. Blocco 7. Il giorno in cui si chiude, la voce sparisce dall'elenco delle eccezioni e lo script torna a
   sorvegliare anche lì.
5. **Il `set-state-in-effect` dei dialoghi**: **otto** componenti riempiono lo stato del form dentro
   un effetto all'apertura, e il linter lo segnala su tutti. È uno schema solo e coerente, non otto
   difetti diversi; se un giorno si cambia, si cambia in blocco — la strada è rimontare il dialogo
   con `key` invece di riempirlo.
6. **La mappa nasce dentro un `display: none`** da quando il pianificatore alterna i pannelli. In
   Chromium è misurato che funziona; **su WebKit non è verificato**, e va provato su un iPhone vero —
   [D35](00-decisioni-tecniche.md).
7. **Un errore che non passa da `showError`.** `src/features/companies/CompanyCard.tsx` chiama
   `toast.error` direttamente nel `catch` dell'eliminazione, mentre `src/app/errors.ts` si dichiara
   «l'unico posto da cui un errore raggiunge l'utente» ([D28](00-decisioni-tecniche.md)).
   Preesistente, trovato dal `critic` nel blocco 6 ter e **non corretto lì** perché fuori perimetro:
   quel blocco toccava `src/` solo per ciò che il riordino dimostrava sbagliato. È una riga.

_Il debito «un errore di lint in `src/services/assignment.ts`» è chiuso e non compare più: era già
stato corretto e continuava a essere elencato. È uno dei quattro numeri divergenti che hanno prodotto
[D36](00-decisioni-tecniche.md)._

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
4 e la 5; il **blocco 4** le voci **6 e 7**; e il **blocco 6 ter** ha chiuso quasi per intero la
**2**, che era il cancello unico, il perimetro dei test e i guardrail misurati sul repository — di
lei restano fuori solo `engines`/`.nvmrc` e il flusso di integrazione continua, scartati con il
numero in [D36](00-decisioni-tecniche.md). Restano segnate «chiusa» in elenco invece di sparire,
perché il numero è l'identificativo con cui le sezioni si citano a vicenda.

Chi apre una sessione nuova non deve leggerlo tutto: serve quando ci si chiede «questa cosa l'ha già
notata qualcuno?».

---

---

## Prompt per la prossima sessione

Da incollare così com'è in una sessione nuova.

---

Progetto Truck Track. Oggi si fa il **blocco 7 — anagrafiche e cruscotti**, e solo quello.

## Leggi prima

`CLAUDE.md` alla radice e `docs/work-plan/README.md`, che è lo stato globale. Poi i cinque file di
step del blocco: [01](01-fondamenta.md) e [02](02-modello-dati.md) per il residuo del layer dati e
dei test, [03](03-company-flotta.md), [04](04-cruscotto-mezzo.md) e [05](05-mappa-geocoding.md) per
anagrafiche e cruscotti. Le due caselle dell'itinerario reale sono nello
[Step 06](06-pianificazione-percorso.md), sezione «Il percorso deve seguire le strade».

Di `00-decisioni-tecniche.md` servono **D15** (perché `data.ts` è come è), **D26** e **D32**
(archiviazione e filtri), **D33** (il costo alla data del viaggio) e **D36** (come il piano si conta,
e perché questo blocco ha un ordine interno). La storia dei blocchi chiusi è in `storia.md` e **non
serve leggerla** per lavorare.

## Perché questo blocco viene adesso, e perché in quest'ordine

È il blocco più grande del piano — **48 caselle su cinque step** — ed è stato valutato se spezzarlo:
la risposta è no, e il motivo sta in D36. Ma **ha un ordine interno, e non è un suggerimento**: tre
delle sue caselle sono la premessa delle altre, e farle dopo significa rifare quello che ci si
appoggia sopra.

**1. Le sedi** — [Step 05](05-mappa-geocoding.md), sezione «Sedi e magazzini». `depotRepo` esiste
completo, con `dependents` già pronto per il gesto archivia-o-cancella di D26, e ha **zero chiamanti
in scrittura**: le sedi nascono solo dal seme. Senza, la «sede base» del mezzo dello Step 03 non ha
su cosa poggiare. La scelta del punto sulla mappa è lo stesso selettore della casella «Correzione
manuale della posizione trascinando il marcatore»: si scrive una volta e lo usano entrambe.

**2. Un'aggregazione per mezzo sola** — [Step 04](04-cruscotto-mezzo.md), in testa alla sezione
Costi. Oggi `useVehicleStats` e `vehicleUsage` sommano la stessa cosa con due formule e danno
**15.618 € contro 16.031 €** per lo stesso mezzo. **La causa è una sola ed è già trovata:**
`useVehicleStats` non passa `serviceMinutes` a `computeCost`, `analytics.ts` sì. Ma non correggerla e
basta: la riduzione dei tempi di sosta è scritta in **tre copie** — `analytics.ts` due volte e
`useTripPlanner.ts` una — più quell'omissione. Va in `src/services/` come funzione pura, perché è
esattamente la ragione per cui oggi ne esistono due.

**3. L'ambiente di test** — `fake-indexeddb` e Testing Library, Step 01 e Step 02. Sblocca i test dei
repository, il ciclo export → import e il test dell'`upgrade()` di Dexie. Ogni test scritto prima di
lui si riscrive dopo. **È una dipendenza nuova: chiedi conferma prima di installarla**, come impone
`docs/regole-codice.md`.

Poi le schermate: scheda del mezzo, anagrafica azienda, rubrica dei luoghi, filtri, contrassegno di
motorizzazione.

E quattro caselle che arrivano da altri step. Le due dell'itinerario dello Step 06 vanno **in
quest'ordine**: prima «il ripiego distingue le proprie cause», che produce il motivo, poi «dal
pianificatore si arriva alla chiave», che lo mostra. Poi il **riepilogo per tratta**, sempre dello
Step 06: `VehicleRoute.legs` è **l'unico campo del modello scritto prima di essere letto**, e D32 ha
accettato quel debito facendo il nome del suo consumatore — è questa casella, e il dato c'è già dal
blocco 4. Infine la **verifica vera della chiave API** dello Step 08: oggi si controlla solo che la
stringa non sia vuota.

## Che cosa NON comprende, ed è deliberato

Il **ricalcolo di massa** dei percorsi già stimati non è di questo blocco: costa quota, ed è fuori
sequenza con la condizione scritta nel README. I **report** sono il blocco 8, l'**area personale** il 9. La **matrice distanze**, il **Web Worker** e i **vincoli morbidi** restano fuori, ciascuno con il
numero che lo giustifica in D34.

E non si tocca ciò che è chiuso: gli Step 14 e 16 per intero, il modulo degli errori, la schermata di
primo avvio, le tre catene di migrazione, il calcolo dei costi, la ripartizione fra i mezzi.

## Le cose già verificate che ti risparmiano un giro

1. **`npm run verify` esce verde**, e incatena tipi, test, linter, formattatore e guardrail. Se
   diventa rosso, l'hai rotto tu. Non piparlo in `tail`, `head` o `grep`.
2. **`npm run checkboxes` esce verde**: i contatori del piano tornano con le caselle vere. Rilancialo
   dopo aver spuntato qualcosa, prima di scrivere i numeri nel README.
3. **`npm run guardrails` conosce una sola eccezione**, `src/app/data.ts` per H4 — che è lavoro di
   questo blocco. Quando la chiudi, togli la riga da `DECLARED_EXCEPTIONS` in
   `scripts/guardrails.mjs`: da lì in poi lo script sorveglia anche quel file.
4. **Se tocchi una schermata, misurala con la skill `measure-screen`** invece di riscrivere il
   frammento: sa già che `elementFromPoint` restituisce `null` fuori schermo, che gli angoli di un
   controllo arrotondato non si sondano, e che un `truncate` non è un difetto.
5. **Il costo reale al chilometro ricavato dal registro esiste già** da D33, e va **affiancato** a
   `costPerKmExtra`, non sostituito: un mezzo con le spese registrate a metà risulterebbe più
   economico di uno per cui nessuno ha registrato niente.

## Disciplina

Il `supervisor` sul piano prima di scrivere: questo blocco tocca molto più di 3 file, cambia lo
schema Dexie (la «sede base» del mezzo è un campo nuovo) e introduce un ambiente di test. Il `critic`
a fine lavoro — ed è **obbligatorio**, perché il blocco tocca `src/db/` e una funzione di
aggregazione dei costi.

**Misura, non dedurre.** «Questa casella è chiusa» si verifica contro il codice.

## Fine sessione

Invoca la skill `close-block`: contiene la sequenza completa — verifica meccanica, caselle,
contatori, stato globale, ADR, `storia.md`, `RIPRENDI-QUI.md` e il prompt del blocco successivo. È la
stessa sequenza che otto blocchi hanno ricostruito a memoria, con tre contatori corretti e quattro
numeri divergenti come risultato.
