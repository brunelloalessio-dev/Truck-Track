# Riprendi qui

Punto di ripartenza per una nuova sessione. Va aggiornato alla fine di ogni sessione di
lavoro, così la successiva non deve ricostruire il contesto.

**Ultimo aggiornamento:** 18 agosto 2026 · **Blocco 1 chiuso** (pulizia e piano)

---

## Dove siamo

Demo funzionante e verificata nel browser, su `https://github.com/brunelloalessio-dev/Truck-Track`,
ramo `main`. Aziende, flotta, cruscotto del mezzo, pianificazione percorsi su mappa con ricerca
indirizzi, ottimizzazione dell'ordine delle tappe, calcolo costi, report su otto mesi di dati
dimostrativi, backup JSON.

Il piano ora dice la verità. I contatori erano scritti a mano ed erano ottimisti: sono stati
rifatti verificando **ogni singola casella** contro il codice, con una controverifica avversariale
su ogni verdetto che ribaltava un segno — 13 documenti, 29 controverifiche, nessun verdetto
ribaltato. L'avanzamento puntuale è in [README.md](README.md), la sequenza di lavoro pure.

| Comando | Esito, il 18 agosto 2026 |
|---|---|
| `npm run build` | verde |
| `npx vitest run` | 54 test verdi |
| `npm run lint` | esce con 0 — 16 avvisi, zero errori |
| `npm run format:check` | pulito |

## Che cosa ha chiuso il blocco 1

- **H4.** `backup.ts` e `backupSchema.ts` sono passati sotto `src/db/`; `cache.ts` è rimasto in
  `src/services/` e ora usa due repository. Le violazioni erano tre, non due: la terza, mai
  censita da nessun documento, è `src/app/data.ts` — 17 file dipendono da lì e due dei suoi hook
  fanno join a mano che i repository non espongono. **Non è meccanica** ed è assegnata al blocco 6.
- **Elenco tabelle unico.** `backupSchema.ts` ne riscriveva una copia a mano proprio per non
  importare Dexie. Ora è uno solo, e la direzione è quella giusta: lo possiede il modulo che il
  database non lo conosce.
- **`Company.color` rimosso.** Era scritto e mai letto da quando l'interfaccia è monocromatica.
  Verificato nel browser: un backup vecchio che lo contiene si importa ancora, Zod lo scarta.
- **Due difetti dello Step 14** che la verifica ha trovato dove lo si dava per chiuso: la guardia
  sulla data mancava nell'intestazione del pianificatore (`RangeError` a campo svuotato), e due
  ombre passavano dalle utility Tailwind invece che dai token.
- **Linter e formattatore.** Non ESLint: `typescript-eslint` rifiuta TypeScript 7 e la strada
  affiancata non è esprimibile in `package.json`. Il perché completo, provato e non supposto, è in
  [D17](00-decisioni-tecniche.md). Il linter è **oxlint**, che non dipende dal compilatore.

## La prossima cosa da fare

**Blocco 2 — [Step 16A](16-tablet-e-mobile.md): il guscio responsive e le sue convenzioni.**
Il prompt pronto da incollare è in fondo a questo documento.

Non porta funzionalità, e si fa lo stesso adesso per una ragione sola, scritta in
[D14](00-decisioni-tecniche.md): i blocchi 3, 4, 5 e 8 costruiscono quattro schermate nuove, e
oggi non esiste una convenzione di impaginazione da far ereditare a nessuna di esse — 24 utility
responsive su 137 file, 14 griglie a colonne fisse. Ogni schermata costruita prima verrà
costruita due volte.

**Il pianificatore non fa parte del blocco 2.** Lo riscrivono i blocchi 3 e 5; la sua versione per
schermo stretto (16B) viene dopo di loro. È lo stesso argomento al contrario, ed è il motivo per
cui lo Step 16 è stato spezzato invece che semplicemente anticipato.

## Cose da sapere prima di toccare il codice

- **Regole vincolanti:** `CLAUDE.md` alla radice. Un componente per file, massimo 350 righe,
  niente `any`, la UI non importa mai Dexie direttamente, ogni chiamata esterna passa da
  `src/services/cache.ts`. L'hook `.claude/hooks/guardrails.mjs` blocca le violazioni più gravi
  mentre scrivi, e ora `npm run lint` intercetta H1 come errore.
- **Niente memoria dell'agente su questo progetto.** Tutto ciò che deve sopravvivere alla
  sessione va scritto in un file Markdown nel repository.
- **MapLibre è bloccato alla 5.24**, non aggiornare alla 6: vedi [D10](00-decisioni-tecniche.md).
- **Se qualcosa sembra non muoversi nel browser automatico**, leggi [D13](00-decisioni-tecniche.md)
  prima di sospettare il codice: a scheda considerata nascosta non avanzano fotogrammi, animazioni
  né transizioni, e ha già prodotto tre falsi allarmi. Le misure di *layout* invece sono
  attendibili anche lì.
- **La chiave OpenRouteService è opzionale.** Senza, l'applicazione stima le distanze in linea
  d'aria e usa Nominatim per gli indirizzi.
- **Prettier è configurato sui numeri del progetto**, non sui valori predefiniti, e la
  riformattazione iniziale è già stata fatta in un commit dedicato. Non rifarla.

## Debiti tecnici aperti, in ordine di urgenza

1. **`src/app/data.ts` viola H4**, con 17 dipendenti. Non meccanica: due hook fanno join a mano
   fra viaggi, percorsi e tappe che i repository non espongono. Blocco 6, registrata in
   [D15](00-decisioni-tecniche.md) e nello [Step 02](02-modello-dati.md).
2. **Zero test sul calcolo dei costi**, benché sia un modulo puro e benché `CLAUDE.md` imponga il
   `critic` su ogni sua modifica. Un solo file chiude tre caselle dello Step 08. Blocco 4.
3. **Il prezzo carburante non è storicizzato**, e i report rivalorizzano ogni viaggio passato al
   prezzo di oggi. Blocco 4.
4. **`optimizer.ts` ha una seconda formula dei costi** che ignora costo fisso e costo autista.
   Finché restano due, ogni modifica al modello dei costi va applicata due volte. Blocco 4.
5. **I campi della tappa non sono modificabili:** `stopRepo.update` non ha un solo chiamante, e
   ogni tappa nasce a 0 kg. Blocco 3.
6. **`tripRepo.duplicate` è scritta e collaudata e non è raggiungibile.** Manca il pulsante.
   Blocco 3.
7. **Nessun ambiente DOM per i test**, quindi un test di componente è fisicamente impossibile;
   manca anche `fake-indexeddb` per i test dei repository. Blocco 6.
8. **La gestione delle sedi non esiste dall'interfaccia:** `depotRepo` ha zero chiamanti in
   scrittura. È la dipendenza della "sede base" del mezzo. Blocco 6.
9. **Motorizzazioni ibride e plug-in.** Il plug-in ha due fonti di energia e il modello ne assume
   una: aggiungerlo all'elenco senza toccare la struttura produrrebbe costi sbagliati in silenzio.
   Blocco 4.
10. **Manca la schermata per le eccezioni non gestite:** nessun `errorElement`, quindi
    un'eccezione in rendering lascia la pagina bianca. È il rimedio più economico dello Step 01.

## Decisioni che aspettano il committente

- **Step 13:** se e quando introdurre account e aziende condivise. La raccomandazione è Supabase,
  e va **dopo** il proprietario esplicito dello Step 15, altrimenti si migra due volte lo stesso
  schema.
- **Step 15:** le tre decisioni scritte nel documento sono ancora tutte aperte, e vanno prese
  prima di scrivere codice.
- **Step 06:** se il riordino delle tappe a trascinamento serva davvero. Le frecce sono già
  accessibili da tastiera e c'è l'ottimizzazione automatica; il trascinamento costa una dipendenza
  e va reso utilizzabile anche al tocco.

---

---

## Prompt per la prossima sessione

Da incollare all'inizio di una nuova sessione. Copre **un solo blocco** e si ferma prima del
successivo.

```
Progetto Truck Track. Oggi si fa il blocco 2 della sequenza, e solo quello: lo Step 16A, il
guscio responsive e le sue convenzioni. Lavora fino in fondo senza chiedermi il permesso a ogni
passo: fermati solo se una decisione cambia davvero il prodotto.

## Leggi prima
CLAUDE.md alla radice (guardrail H1-H5 e S1-S6, regole grafiche, soglie di revisione
multiagente), docs/work-plan/README.md per la sequenza, D14 in
docs/work-plan/00-decisioni-tecniche.md per il motivo per cui questo blocco viene prima, e
docs/work-plan/16-tablet-e-mobile.md, che è il documento dello step.

Il piano è stato riallineato al codice il 18 agosto 2026 e i contatori sono verificati: fidati di
quello che c'è scritto, e se trovi una casella che non regge correggila invece di aggirarla.

## Perché questo blocco viene prima, così non lo rimetti in discussione a metà
I blocchi 3, 4, 5 e 8 costruiscono quattro schermate nuove — il dialogo di dettaglio tappa, lo
storico dei prezzi carburante, il pannello di ripartizione fra i mezzi, l'area personale. Oggi il
progetto non ha una convenzione di impaginazione da far ereditare a nessuna di esse: 24 utility
responsive su 137 file e 14 griglie a colonne fisse non condizionate. Ogni schermata costruita
prima di queste convenzioni verrà costruita due volte. Questo blocco non porta funzionalità, e il
suo ritorno è il lavoro che non si rifà.

## Che cosa comprende, e che cosa NON comprende
Le nove caselle di 16A nel documento. In sintesi: le soglie scritte in CLAUDE.md, la barra
laterale a pannello su schermo stretto, PageContainer e le griglie di schede, le griglie dei form
a una colonna, le finestre di dialogo a tutto schermo su telefono, la pseudo-tabella dei viaggi
convertita in schede, i bersagli toccabili ad almeno 44 px, e nessuno sbordo orizzontale a 375,
768 e 1024 px.

**Il pianificatore resta fuori, ed è deliberato.** È 16B, e va dopo i blocchi 3 e 5 che devono
riscriverlo: renderlo responsive adesso è lo stesso lavoro doppio che questo blocco serve a
evitare, fatto al contrario. Non toccare TripPlannerPage, TripPlannerHeader, StopList e StopItem
se non per la regola dei 44 px, che vale ovunque.

## Misure di partenza, già prese e verificate nel browser
A 375 px: la pagina sborda di **113 px** (contenuto 488 px in un riquadro da 375), la barra
laterale tiene **228 px fissi**, la colonna delle tappe **380 px**, la mappa del pianificatore ha
**larghezza 0**. A 768 px non c'è sbordo, ma la mappa si riduce a **160 px**. I bersagli più
piccoli sono i pulsanti di riordino tappa, **20 px**.

Rimisurale tu a fine lavoro, non fidarti di queste. E ricorda D13 in 00-decisioni-tecniche.md: a
scheda considerata nascosta non avanzano fotogrammi né transizioni, e ha già prodotto tre falsi
allarmi — le misure di layout però sono attendibili anche lì.

## Due decisioni di prodotto che ti aspettano
Prendile e scrivile in 00-decisioni-tecniche.md come ADR nuovo, con il motivo e non solo la
scelta:
1. **Le soglie.** Oggi valgono i valori predefiniti di Tailwind (sm 640, md 768, lg 1024) e non
   esiste un blocco @theme che li ridefinisca. Decidi quali soglie usa questo progetto e a che
   cosa corrispondono nel suo linguaggio — telefono, tablet, scrivania — e scrivile in CLAUDE.md
   accanto alle altre regole grafiche, perché è quella la sede che le rende ereditabili.
2. **La barra laterale su schermo stretto.** Diventa un pannello che si apre sopra il contenuto.
   Radix è già in casa e il suo Dialog ha focus trap e ritorno del focus, ma leggi prima il
   commento in src/components/ui/Dialog.tsx: il ritorno del focus lì ha richiesto un intervento
   non ovvio, perché Radix non lo ripristina senza un Dialog.Trigger.

## Disciplina
`supervisor` sul piano prima di scrivere, perché questo blocco supera abbondantemente le soglie di
CLAUDE.md — tocca decine di file e cambia il layout applicativo. `critic` a fine implementazione,
e correggi ciò che trova invece di archiviarlo: nella sessione precedente ha trovato tre scelte
implicite che sarebbero state indovinabili solo rileggendo il codice, e una sua premessa sbagliata
si è scoperta solo misurando nel browser. Misura, non dedurre.

Committa e pusha ogni blocco compiuto, con messaggi che spieghino il perché e non il cosa. Stagia
percorsi espliciti, mai `git add -A`.

## Cosa NON rifare
Lo Step 14 è chiuso e verificato, 34 caselle su 34. Il blocco 1 pure: H4 sui due moduli di
backup, campo `Company.color` rimosso, oxlint e Prettier configurati, riformattazione iniziale
già applicata in un commit dedicato — non rilanciarla e non cambiare le impostazioni di Prettier
senza rileggere D17, dove c'è la curva delle larghezze di riga misurata.

## Fine sessione
Aggiorna i contatori dello Step 16 e lo stato globale in README.md, aggiorna RIPRENDI-QUI.md con
lo stato reale, e sostituisci questo prompt con quello del blocco 3 — il dettaglio tappa — senza
iniziarlo.
```
