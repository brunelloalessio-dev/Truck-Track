# Step 14 — Libreria di componenti e identità visiva

> Stato: **[x] Completato — 34/34** · Taglia: **L** · Chiuso il 18 agosto 2026

## Le due decisioni

**Base dei componenti: Radix Primitives dentro i wrapper esistenti.** Non la CLI di shadcn/ui.
Il perché sta in [D11](00-decisioni-tecniche.md), con i sei motivi verificati sul codice. In breve:
l'accessibilità di shadcn _è_ Radix, e `src/components/ui/` è già il confine giusto — sostituire
l'interno di `Dialog`, `Tabs` e `Switch` costa **zero call site** su 233.

**Identità visiva monocromatica.** Bianco e nero ovunque; il colore resta solo per gli stati.
Il perché e le tre eccezioni dichiarate (traccia della mappa, serie dei grafici, codice QR) sono in
[D12](00-decisioni-tecniche.md) e, per il QR, in [D49](00-decisioni-tecniche.md).

Questo documento sostituisce la raccomandazione precedente, che indicava shadcn/ui. Quella
raccomandazione poggiava sulla premessa che i token colore esistenti si sarebbero riusati senza
modifiche: alla verifica la premessa è risultata falsa, perché `--accent` significa l'opposto nei
due sistemi.

## Cosa è emerso dall'analisi

Numeri misurati sul codice, non stime. Servono a spiegare l'ordine dei lotti.

| Rilievo                                                              | Misura                                                                                                                                |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Call site che passano da `src/components/ui/`                        | 233 su 43 file                                                                                                                        |
| Costo di sostituire `Dialog`, `Tabs`, `Switch` con Radix             | **0 call site**                                                                                                                       |
| Chiamate a `.focus()` in tutto `src/`                                | **0** — nessun focus trap, nessuna restituzione del focus                                                                             |
| Occorrenze di `focus-within`                                         | **0** — controlli focalizzabili ma invisibili                                                                                         |
| `window.confirm` su azioni irreversibili                             | 5, nessuna con gestione dell'errore (i punti di conferma sono poi diventati 6: il Lotto 4 ne ha aggiunto uno per l'import dei backup) |
| Import di `zod` in `src/`                                            | **0**, pur essendo in `package.json`                                                                                                  |
| Dimensioni tipografiche arbitrarie contro scala nominata             | 93 contro 8                                                                                                                           |
| Nomi di file in collisione con shadcn su filesystem case-insensitive | 9 su 21                                                                                                                               |

Da tastiera, oggi, **cambiare azienda attiva e aggiungere una tappa a un viaggio sono impossibili**,
non difficili: entrambi i controlli chiudono l'elenco con `onBlur` + `setTimeout` e selezionano con
`onMouseDown`, quindi Invio non fa nulla e la tabulazione smonta l'elenco.

## Lotti

Ogni lotto lascia l'applicazione funzionante e viene rilasciato da solo.

### Lotto 0 — Difetti reali · **[x] fatto**

Correzioni che nessuna libreria risolve, perché non sono problemi di componente.

- [x] `Field` avvolgeva in `<label>` anche i gruppi di bottoni: cliccare l'etichetta "Tipologia"
      cambiava davvero la tipologia del mezzo e riapplicava a cascata i valori tecnici. Stesso
      difetto su "Colore identificativo". Introdotto `FieldGroup` con `role="group"` e
      `aria-labelledby`.
- [x] Il salvataggio del form mezzo restava muto quando l'errore era su una scheda non aperta,
      perché le schede chiuse vengono smontate. `Tabs` ora è pilotabile dall'esterno e il
      salvataggio porta l'utente sulla scheda dell'errore.
- [x] Svuotare la data del viaggio sollevava `RangeError` su una promise senza gestione: il pulsante
      sembrava semplicemente non funzionare. Guardia sulla data, `try/catch` e messaggio con
      `role="alert"`.
- [x] Nelle impostazioni i campi numerici erano legati direttamente al dato salvato, e ogni tasto
      faceva un giro completo su IndexedDB: scrivendo "0,85" il passaggio intermedio tornava indietro
      come `0` e il risultato era `85`. Introdotto `NumberInput`, che tiene il testo digitato
      separato dal valore salvato e accetta la virgola decimale italiana.
- [x] I controlli che compaiono al passaggio del mouse restavano nell'ordine di tabulazione mentre
      erano invisibili: aggiunto `group-focus-within`.
- [x] Quattro `aria-label` mancanti sui filtri di flotta e viaggi.

### Lotto 1 — Ripittura monocromatica · **[x] fatto**

- [x] Rinominare tutti e quattro i token dell'accento (`--accent`, `--accent-fg`, `--accent-hover`,
      `--accent-soft`) in `--primary`, più i quattro riferimenti CSS grezzi che sfuggono a una
      ricerca sulle classi: `--ring`, `::selection`, `:focus-visible`
- [x] Palette monocromatica in chiaro e in scuro
- [x] `success`, `warn`, `danger`, `info` restano, ma solo per gli stati
- [x] Logo e marchio in bianco e nero: il segno è ritagliato con una maschera, prende `currentColor` e si inverte da sé fra i due temi
- [x] Traccia della mappa scura con bordo chiaro, e l'opposto nel tema scuro
- [x] Grafici su rampa di grigi, con il campione attaccato al nome della serie
- [x] Tessera dell'azienda in bianco e nero: identifica l'iniziale, non più una tinta. Il selettore
      di colore è stato tolto perché non aveva più alcun effetto
- [x] Favicon rifatta in bianco e nero, con le due varianti per il tema del sistema operativo
- [x] Scala tipografica alzata di 2 px su tutta l'applicazione; le classi nominate `text-sm` e
      `text-xs` sono state eliminate, la scala è una sola ed è documentata in `CLAUDE.md`
- [x] Verificare il contrasto dell'anello di focus, che ora deriva da `--primary`

### Lotto 2 — Radix sotto i wrapper · **[x] fatto**

- [x] Otto pacchetti `@radix-ui/react-*` installati
- [x] `Dialog`, `Tabs`, `Switch`: firma invariata, **zero** call site toccati su 233
- [x] `CompanySwitcher` su `DropdownMenu` — è nella barra superiore, quindi su ogni schermata
- [x] La scelta della tipologia mezzo su `RadioGroup`
- [x] `Field`/`Input`/`Select`/`Textarea`/`NumberInput`: context interno con `useId`, canale `error`
      separato da `hint`, `aria-invalid`, `role="alert"`. L'etichetta non avvolge più il controllo
      ma lo indica con `htmlFor`
- [x] **Non** migrare `Select`: il nativo è superiore da tastiera e su mobile
- [x] `StopSearchBox` su una casella combinata vera, con `downshift`: Radix non ha un combobox

Il ritorno del focus alla chiusura di un dialogo ha richiesto un intervento non ovvio: Radix
impedisce il ripristino automatico e sposta il focus sul proprio `Dialog.Trigger`, che con una API
a prop `open` non esiste. Vedi il commento in `src/components/ui/Dialog.tsx`.

### Lotto 3 — Conferme e notifiche · **[x] fatto**

- [x] `ConfirmDialog` su `AlertDialog` più notifiche `sonner`, al posto dei 5 `window.confirm`.
      I punti di conferma sono oggi **sei**: il Lotto 4 ne ha aggiunto uno per l'import dei backup
- [x] Vincolo d'ordine rispettato: fatto **dopo** il Lotto 2, perché `window.confirm` è nativo e
      corretto e sostituirlo con il vecchio `Dialog` scritto a mano sarebbe stato un peggioramento
- [x] La conferma è **imperativa** e restituisce una promessa: i cinque punti mantengono la stessa
      forma di prima (`if (!confermato) return`), quindi nessuna condizione è stata riscritta. È
      una scelta di sicurezza, non di comodità: sono le cinque azioni più distruttive
      dell'applicazione, e un segno invertito lì significa cancellare senza aver chiesto
- [x] Ognuno dei cinque ha ora un `try/catch`, che prima non aveva nessuno

### Lotto 4 — Form e validazione · **[x] fatto**

- [x] Schemi Zod del dominio in `src/entities/schemas.ts`, con **54 test**: i primi del progetto.
      Sono la somma di due file — 41 in `schemas.test.ts` e 13 in `backupSchema.test.ts`
- [x] `react-hook-form` più `zod` sul **solo** form mezzo: azienda e viaggio non ripagano
- [x] Lo schema del form estende quello di dominio invece di duplicarlo, e ne riscrive solo i
      messaggi: le regole restano in un posto solo e non possono divergere
- [x] Lo stesso schema valida l'import dei backup **prima** di aprire la transazione, e ora
      l'importazione chiede conferma dicendo data e numero di elementi
- [x] La riapplicazione a cascata dei valori predefiniti per tipologia regge in entrambe le
      direzioni, verificato: cambiando tipologia i predefiniti si riapplicano, ma un valore
      corretto a mano non viene più sovrascritto
- [x] Un campo numerico svuotato non diventa più zero in silenzio: produce un messaggio
- [x] Il campo `notes` del mezzo, che esisteva nel modello dati senza interfaccia, ora ce l'ha

**Cambio di comportamento da conoscere:** la targa è ora obbligatoria, perché lo è nello schema di
dominio. Prima si poteva salvare un mezzo senza targa.

## Rilievi della verifica del 18 agosto 2026

Lo step è confermato chiuso: **34 caselle su 34**, e i cinque lotti sono davvero cinque — non ne è
rimasto nessuno aperto. La verifica ha però trovato due cose vere dove lo si dava per finito, ed
entrambe sono state corrette il 18 agosto 2026 nel blocco 1.

**Un difetto del Lotto 0 sopravvive in un secondo punto.** La guardia sulla data del viaggio è stata
messa in `TripFormDialog` ma non in `TripPlannerHeader`, che fa la stessa
`new Date(valore).toISOString()` senza protezione su un campo etichettato "Data del viaggio":
svuotandolo si solleva un `RangeError` non intercettato e il campo sembra semplicemente non
funzionare. **Corretto**, con la stessa guardia già usata nel form, e verificato nel browser:
svuotando il campo non parte più alcuna eccezione e il valore torna alla data salvata, perché un
viaggio deve avere una data.

**Due violazioni S5 sulle ombre**, in file di libreria e quindi diffuse ovunque: `Button.tsx` usa
l'utility Tailwind `shadow-sm` e `Switch.tsx` usa `shadow` nudo. `CLAUDE.md` le vieta perché si
compilano a valori fissi che nel tema scuro non si scuriscono. Gli altri otto punti passano
correttamente dai token. **Corrette il 18 agosto 2026.**

**Il resto dei guardrail grafici è pulito**, verificato: zero `text-sm`/`text-xs`, e dei 62
esadecimali nel progetto tutti sono legittimi — le definizioni dei token, l'eccezione dichiarata
della tavolozza di mappa, i dati di seed, e i `#fff`/`#000` di `LogoMark`, che non sono colori ma i
valori-stencil di una maschera SVG.

## Da non fare

Valutate e scartate, con il motivo:

| Proposta                      | Perché no                                                                                                         |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| CLI di shadcn/ui              | [D11](00-decisioni-tecniche.md): sei motivi, il più concreto è che su macOS sovrascriverebbe `Button.tsx`         |
| TanStack Table                | Due sole tabelle vere, di poche decine di righe. Ordinamento e filtro si scrivono in poche righe senza dipendenze |
| Aceternity UI                 | Materiale da sito vetrina: in un gestionale usato otto ore al giorno l'animazione è un costo                      |
| Contatore animato di Magic UI | Porta con sé `motion`, che tira dentro `framer-motion`: 45 kB compressi per un solo contatore                     |
| Palette comandi               | Ha senso con decine di comandi. Qui le sezioni sono una manciata                                                  |
| Migrare `Select` a Radix      | 9 call site riscritti e 5 valori sentinella, per perdere il selettore nativo                                      |

## Criterio di completamento

- La navigazione da tastiera funziona su tutti i flussi principali: creare un mezzo, creare un
  viaggio, aggiungere una tappa, cambiare azienda
- Nessun `window.confirm` residuo
- L'interfaccia è monocromatica e il colore compare solo dove indica uno stato
- Il peso del bundle resta sotto controllo. Misura di partenza: CSS 17,16 kB compressi, chunk
  principale 210,70 kB, componenti condivisi 48,94 kB. Dopo Radix e downshift: 17,49 / 226,28 /
  67,73 kB, cioè circa **+34 kB compressi**. È il prezzo del focus trap, dei ruoli ARIA e della
  navigazione da tastiera; si recupera caricando il dialogo in modo differito, se servirà
