# Riprendi qui

Punto di ripartenza per una nuova sessione. Va aggiornato alla fine di ogni sessione di
lavoro, così la successiva non deve ricostruire il contesto.

**Ultimo aggiornamento:** 18 agosto 2026 · **Step 14 completato**

---

## Dove siamo

Esiste una demo funzionante e verificata nel browser. Il progetto è su
`https://github.com/brunelloalessio-dev/Truck-Track`, ramo `main`.

Funziona: aziende, flotta, cruscotto del mezzo, pianificazione percorsi su mappa con
ricerca indirizzi, ottimizzazione dell'ordine delle tappe, calcolo costi, report su otto
mesi di dati dimostrativi, backup JSON.

L'avanzamento puntuale è in [README.md](README.md), con i contatori accanto a ogni step.

## La prossima cosa da fare, in ordine

Lo **Step 14** è iniziato e ha cambiato forma rispetto a com'era scritto. Le due decisioni sono
registrate in [00-decisioni-tecniche.md](00-decisioni-tecniche.md):

- **D11** — la base dei componenti è **Radix diretto dentro i wrapper esistenti**, non la CLI di
  shadcn/ui. Rivede D06. Sei motivi verificati sul codice, fra cui: l'accessibilità di shadcn *è*
  Radix, sostituire `Dialog`/`Tabs`/`Switch` costa **zero call site** su 233, e su macOS
  `shadcn add button` sovrascriverebbe `Button.tsx` perché il filesystem non distingue le maiuscole.
- **D12** — interfaccia **monocromatica**, colore riservato agli stati. Due eccezioni dichiarate:
  la traccia della mappa (nera con bordo bianco) e le serie dei grafici (rampa di grigi con
  etichetta diretta).

Ordine dei lotti in [14-libreria-componenti.md](14-libreria-componenti.md):

1. **[x] Lotto 0 — difetti reali.** Chiuso. Fra questi, uno che cambiava davvero la tipologia del
   mezzo al solo clic sull'etichetta "Tipologia", e i campi numerici delle impostazioni che
   rendevano impossibile scrivere "0,85".
2. **[x] Lotto 1 — ripittura monocromatica.** Chiuso. Le regole grafiche sono ora in `CLAUDE.md`,
   con i guardrail S4 (colore solo per lo stato), S5 (scala tipografica e spaziature) e S6
   (animazioni). L'accento non esiste più: il token si chiama `--primary` ed è quasi nero sul tema
   chiaro, quasi bianco su quello scuro.
3. **[x] Lotto 2 — Radix sotto i wrapper.** Chiuso, a zero call site modificati su 233. Due
   trappole incontrate e risolte, entrambe annotate nel codice: Radix non ripristina il focus se
   non c'è un `Dialog.Trigger`, e un'animazione con `fill-mode: both` impedisce lo smontaggio dei
   componenti a comparsa. La ricerca indirizzi usa `downshift`, perché Radix non ha una casella
   combinata.
4. **[x] Lotto 3 — conferme e notifiche.** Chiuso. La conferma è imperativa e restituisce una
   promessa, così i cinque punti hanno mantenuto la forma `if (!confermato) return` e nessuna
   condizione è stata riscritta.
5. **[x] Lotto 4 — form e validazione.** Chiuso. Lo schema del form estende quello di dominio
   invece di duplicarlo, quindi le regole vivono in un posto solo. L'import dei backup viene
   validato prima di toccare il database.

Solo dopo si riprendono gli step funzionali: il 07 (ripartizione automatica fra i mezzi) resta
quello con più valore rimasto.

Due step nuovi, richiesti dal committente e non ancora iniziati:

- **[Step 15 — Area personale e comparatore](15-area-personale.md).** Auto e moto proprie, e dato
  un itinerario dire quale conviene e di quanto. Ha tre decisioni da prendere prima di scrivere
  codice, tutte scritte nel documento: dove vivono i mezzi personali (oggi ogni mezzo appartiene a
  un'azienda), che i costi personali non includono autista e costo fisso, e che per i motocicli non
  esiste un profilo di percorso dedicato.
- **[Step 16 — Tablet e schermi piccoli](16-tablet-e-mobile.md).** Misurato a 375 px: la pagina
  sborda di 113 px, alla barra laterale restano 228 px fissi e al contenuto 147, e nel pianificatore
  la mappa ha larghezza 0. Non è rifinitura, è rotto.

## Cose da sapere prima di toccare il codice

- **Regole vincolanti:** `CLAUDE.md` alla radice. Un componente per file, massimo 350
  righe, niente `any`, la UI non importa mai Dexie direttamente, ogni chiamata esterna
  passa da `src/services/cache.ts`. L'hook `.claude/hooks/guardrails.mjs` blocca le
  violazioni più gravi mentre scrivi.
- **Niente memoria dell'agente su questo progetto.** Tutto ciò che deve sopravvivere alla
  sessione va scritto in un file Markdown nel repository.
- **MapLibre è bloccato alla 5.24**, non aggiornare alla 6: vedi D10 in
  [00-decisioni-tecniche.md](00-decisioni-tecniche.md).
- **Se la mappa appare nera**, prima di sospettare il codice verifica che
  `requestAnimationFrame` stia girando: MapLibre disegna solo dentro quel ciclo, e in un
  browser automatico con la scheda considerata nascosta non parte mai.
- **La chiave OpenRouteService è opzionale.** Senza, l'applicazione stima le distanze in
  linea d'aria e usa Nominatim per gli indirizzi. Con la chiave si ottengono percorsi reali
  con i vincoli del mezzo.

## Debiti tecnici aperti, in ordine di urgenza

1. ESLint e Prettier non sono configurati. Vitest sì: 54 test sugli schemi di dominio, nessuno
   sulla UI e nessuno sul calcolo costi, che invece ne meriterebbe.
2. Solo il form del mezzo usa react-hook-form e Zod. Quelli di azienda e viaggio validano ancora
   a mano — è stata una scelta, hanno 6 e 5 campi.
3. **`src/services/backup.ts` e `src/services/cache.ts` violano H4**: importano `@/db/db`
   direttamente, fuori da `src/db/**`. È codice preesistente, non introdotto dallo Step 14, ma
   H4 è una regola dichiarata non discrezionale. La decisione D09 colloca già "backup" dentro
   `db/`: il rimedio è spostare `backup.ts` e `backupSchema.ts` sotto `src/db/`, ed è meccanico.
4. I campi della tappa (carico, tempo di sosta, finestra oraria, tipologia di mezzo
   richiesta) esistono nel modello dati ma non sono modificabili dall'interfaccia.
5. Il riordino delle tappe usa le frecce invece del trascinamento.
6. Le funzioni di ripartizione tra mezzi in `src/services/optimizer.ts` non hanno ancora
   interfaccia.
7. La gestione delle sedi esiste solo nei dati dimostrativi.
8. Il campo `color` di `Company` è rimasto nel modello dati ma non ha più né interfaccia né
   effetto: la tessera dell'azienda è monocromatica. Va rimosso dal tipo, dal seed e dai backup,
   oppure riusato per qualcos'altro.
9. Mancano le motorizzazioni ibrida e ibrida plug-in, e manca un contrassegno che faccia
   riconoscere la motorizzazione a colpo d'occhio. Il plug-in **non** è un valore in più
   nell'elenco: ha due fonti di energia, e il modello dati oggi ne assume una sola. Il dettaglio
   è in [08-costi-carburante.md](08-costi-carburante.md), il contrassegno in
   [03-company-flotta.md](03-company-flotta.md).

## Decisioni che aspettano il committente

- **Step 13:** se e quando introdurre account e aziende condivise. La valutazione è già
  scritta: non è realizzabile restando in locale, e la strada consigliata è Supabase, ma
  solo dopo aver chiuso gli step 3-8.

---

## Prompt per la prossima sessione

Da incollare all'inizio di una nuova sessione. Serve a ripartire senza ricostruire il contesto e
soprattutto **senza fidarsi di questo documento**: i contatori invecchiano più in fretta del codice.

```
Progetto Truck Track. Prima di propormi qualsiasi cosa, verifica in che stato è davvero.

## 1. Leggi

CLAUDE.md alla radice (regole vincolanti, guardrail H1-H5 e S1-S6, soglie di revisione),
docs/regole-codice.md, e tutto docs/work-plan/ — README.md, RIPRENDI-QUI.md,
00-decisioni-tecniche.md e i file dei singoli step.

## 2. Verifica, non fidarti

I contatori accanto agli step nel README ("16/21", "9/15"...) sono stati scritti a mano e
possono essere vecchi. Controlla ogni step contro il codice reale e dimmi dove il piano
racconta una cosa e il codice ne racconta un'altra. Voglio sapere quali caselle sono spuntate
senza esserlo davvero e quali sono fatte ma non spuntate.

Esegui davvero, non dedurre: `npm run build`, `npx vitest run`, e conta i file e le righe che
citi. Se misuri qualcosa nel browser, tieni presente D13 in 00-decisioni-tecniche.md — a scheda
nascosta non avanzano fotogrammi, animazioni né transizioni, e questo ha già prodotto tre falsi
allarmi in passato.

## 3. Riordina

Poi propommi un ordine di lavoro nuovo, spostando gli step nel tempo dove conviene, con il
motivo di ogni spostamento. Non voglio l'elenco riordinato per estetica: voglio sapere dove
l'ordine attuale fa fare lavoro due volte.

Ipotesi mie, da confermare o smontare con le prove:

- Lo **Step 16** (tablet e schermi piccoli) costa oggi molto meno di ieri, perché la base dei
  componenti è chiusa. Farlo PRIMA di costruire schermate nuove eviterebbe di costruirle due
  volte. Contro: non porta funzionalità nuove.
- Lo **Step 15** (area personale) richiede di introdurre un proprietario esplicito nel modello
  dati, e quella stessa modifica è ciò che serve allo **Step 13** (account e condivisione).
  Farla una volta sola per due step potrebbe valere più che tenerli separati.
- **ESLint e Prettier** non sono configurati. Ora che esistono dei test, aggiungerli costa poco
  e vale come rete: valuta se metterli prima del resto o se sono cerimonia.
- La violazione **H4** in `src/services/backup.ts` e `cache.ts` è meccanica da chiudere e tocca
  il modello dati: conviene farla prima che lo Step 15 ci metta le mani sopra.
- Lo **Step 07** (ripartizione automatica fra i mezzi) resta quello con più valore funzionale
  rimasto, e le funzioni esistono già in `src/services/optimizer.ts` senza interfaccia.

## 4. Come lavorare

Rispetta le soglie di revisione multiagente scritte in CLAUDE.md: `supervisor` sul piano prima
di implementare quando supera le tre soglie, `critic` a fine implementazione. In questa sessione
il `critic` ha trovato difetti veri che erano passati inosservati, incluso un "Annulla" che non
scartava le modifiche: non saltarlo.

Se il lavoro lo richiede puoi usare un workflow con più agenti in parallelo. Una cosa imparata
a mie spese: **non usare `git add -A` mentre un agente sta scrivendo file**, perché finiscono
in un commit che non li riguarda. Stagia percorsi espliciti.

## 5. Cosa NON serve rifare

Lo Step 14 è chiuso e verificato. Non ripartire da lì se non trovi prove che qualcosa sia rotto.

Alla fine dimmi da cosa parti e perché, e aspetta il mio via prima di scrivere codice.
```
