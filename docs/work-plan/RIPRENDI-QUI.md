# Riprendi qui

Punto di ripartenza per una nuova sessione. Va aggiornato alla fine di ogni sessione di
lavoro, così la successiva non deve ricostruire il contesto.

**Ultimo aggiornamento:** 18 agosto 2026 · **Blocco 2 chiuso** (guscio responsive)

---

## Dove siamo

Demo funzionante e verificata nel browser, su `https://github.com/brunelloalessio-dev/Truck-Track`,
ramo `main`. Aziende, flotta, cruscotto del mezzo, pianificazione percorsi su mappa con ricerca
indirizzi, ottimizzazione dell'ordine delle tappe, calcolo costi, report su otto mesi di dati
dimostrativi, backup JSON. **Da oggi l'applicazione si usa anche su telefono e su tablet**, salvo
il pianificatore, che è deliberatamente rimasto indietro e ha il suo motivo.

L'avanzamento puntuale è in [README.md](README.md), la sequenza di lavoro pure. La sequenza è
cambiata: c'è un blocco nuovo, il 4 — vedi più sotto.

| Comando                | Esito, il 18 agosto 2026                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------------------------- |
| `npm run build`        | verde                                                                                                   |
| `npx vitest run`       | 108 test verdi su 4 file                                                                                |
| `npm run lint`         | esce con 0 — avvisi sì, errori nessuno                                                                  |
| `npm run format:check` | verde, **dopo** essere stato rimesso in riga: era rosso su 26 file di documentazione e non lo si sapeva |

## Che cosa ha chiuso il blocco 2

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

## La prossima cosa da fare

**Blocco 3 — [Step 06](06-pianificazione-percorso.md): il dettaglio della tappa.**
Il prompt pronto da incollare è in fondo a questo documento.

`stopRepo.update` non ha un solo chiamante in tutto il progetto: **ogni tappa creata
dall'interfaccia nasce a 0 kg, 0 m³ e nessuna tipologia richiesta, e resta così per sempre.** Un
solo dialogo chiude tre caselle dello Step 06 e rende sensato l'intero Step 07.

## La sequenza è cambiata: c'è un blocco 4 nuovo

Su richiesta del committente nasce lo **[Step 17 — Manutenzioni, scadenze e incombenze](17-manutenzioni-scadenze.md)**:
registro degli interventi ordinari e straordinari, scadenze ricorrenti (assicurazione, bollo,
revisione, tagliandi), ricerca e filtri, un riquadro «incombenze» sul cruscotto per ciò che scade
entro trenta giorni, e una sezione dedicata nei report.

Come lo Step 16, **è spezzato in due**: **17A** (registro, scadenze, incombenze) diventa il
**blocco 4**, prima del modello dei costi; **17B** (i report) va con gli altri report, al blocco 8.
I blocchi successivi scalano tutti di uno. Il motivo, con la prova, è in
[D21](00-decisioni-tecniche.md) — in breve: i due campi di scadenza sul mezzo hanno già una ventina
di dipendenti e ne guadagnano ogni settimana, e il modello dei costi si richiuderebbe senza sapere
che esistono spese che non si misurano in chilometri.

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
  d'aria e usa Nominatim per gli indirizzi.
- **Prettier è configurato sui numeri del progetto**, non sui valori predefiniti. La
  riformattazione del codice è stata fatta nel blocco 1, quella della documentazione nel blocco 2:
  entrambe in commit dedicati. Non rifarle e non cambiare le impostazioni senza rileggere
  [D17](00-decisioni-tecniche.md).

## Debiti tecnici aperti, in ordine di urgenza

1. **I campi della tappa non sono modificabili:** `stopRepo.update` non ha un solo chiamante, e
   ogni tappa nasce a 0 kg. **È il blocco 3, cioè la prossima cosa.**
2. **`tripRepo.duplicate` è scritta e collaudata e non è raggiungibile.** Manca il pulsante.
   Blocco 3.
3. **Nessun registro di manutenzione.** Sul mezzo ci sono due sole date, senza storia e senza
   importo, e nessun avviso raggiunge l'utente se non aprendo la scheda giusta. Blocco 4,
   [Step 17](17-manutenzioni-scadenze.md).
4. **Zero test sul calcolo dei costi**, benché sia un modulo puro e benché `CLAUDE.md` imponga il
   `critic` su ogni sua modifica. Un solo file chiude tre caselle dello Step 08. Blocco 5.
5. **Il prezzo carburante non è storicizzato**, e i report rivalorizzano ogni viaggio passato al
   prezzo di oggi. Blocco 5.
6. **`optimizer.ts` ha una seconda formula dei costi** che ignora costo fisso e costo autista.
   Finché restano due, ogni modifica al modello dei costi va applicata due volte. Blocco 5.
7. **`src/app/data.ts` viola H4**, con 17 dipendenti. Non meccanica: due hook fanno join a mano
   fra viaggi, percorsi e tappe che i repository non espongono. Blocco 7, registrata in
   [D15](00-decisioni-tecniche.md) e nello [Step 02](02-modello-dati.md).
8. **Nessun ambiente DOM per i test**, quindi un test di componente è fisicamente impossibile;
   manca anche `fake-indexeddb` per i test dei repository. Blocco 7.
9. **La gestione delle sedi non esiste dall'interfaccia:** `depotRepo` ha zero chiamanti in
   scrittura. È la dipendenza della "sede base" del mezzo. Blocco 7.
10. **Motorizzazioni ibride e plug-in.** Il plug-in ha due fonti di energia e il modello ne assume
    una: aggiungerlo all'elenco senza toccare la struttura produrrebbe costi sbagliati in silenzio.
    Blocco 5.
11. **Manca la schermata per le eccezioni non gestite:** nessun `errorElement`, quindi
    un'eccezione in rendering lascia la pagina bianca. È il rimedio più economico dello Step 01.
12. **Il pianificatore su schermo stretto è ancora rotto**, ed è voluto: a 375 px la mappa è larga
    0 px. È lo [Step 16B](16-tablet-e-mobile.md), blocco 6 bis, e va **dopo** i blocchi 3 e 6 che
    devono riscriverlo.

## Decisioni prese il 18 agosto 2026

Entrambe dal committente, registrate in [D23](00-decisioni-tecniche.md). **Il blocco 4 entra senza
domande aperte sul modello.**

- **I due campi di scadenza spariscono da `Vehicle`**, con migrazione: diventano due
  `MaintenanceSchedule`. Due date sganciate dal registro tornerebbero a divergerne al primo
  intervento. `expiry.ts` non si riscrive, cambia solo da dove le arrivano le date.
- **Il garage personale è un titolare come l'azienda, non un'altra specie di titolare.** Il
  proprietario polimorfo dello Step 15 è **cancellato**: `Company` resta l'unico titolare e prende
  un contrassegno di specie nel blocco 9, dove qualcuno lo legge — non prima, perché un campo
  scritto e mai letto è l'errore che [D16](00-decisioni-tecniche.md) ha appena finito di togliere.
  Resta una conseguenza vera da presidiare: **il garage non entra nelle somme aziendali**, e ora è
  una regola di interfaccia invece che una proprietà del modello.

## Decisioni che aspettano ancora il committente

- **Step 13:** se e quando introdurre account e aziende condivise. La raccomandazione è Supabase.
  Attenzione: il motivo che lo teneva **dopo** lo Step 15 era la doppia migrazione dello stesso
  schema, e con il proprietario polimorfo cancellato quel motivo è caduto. L'ordine resta, il
  vincolo no.
- **Step 15:** restano aperte la seconda e la terza decisione del documento — le voci di costo
  attive su un viaggio personale, e il profilo di percorso per i motocicli.
- **Step 17:** se la manutenzione registrata **sostituisce** `costPerKmExtra` o gli si affianca
  come confronto. Spetta al blocco 5, non al 4.
- **Step 06:** se il riordino delle tappe a trascinamento serva davvero. Le frecce sono già
  accessibili da tastiera e c'è l'ottimizzazione automatica; il trascinamento costa una dipendenza
  e va reso utilizzabile anche al tocco.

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
CLAUDE.md alla radice — guardrail H1-H6 e S1-S6, regole grafiche, e in particolare la sezione
"Soglie e schermi stretti", che è nuova e che questa schermata deve ereditare invece di
reinventare. Poi docs/work-plan/README.md per la sequenza, docs/work-plan/06-pianificazione-percorso.md
che è il documento dello step, e D14 e D21 in docs/work-plan/00-decisioni-tecniche.md per il motivo
per cui questo blocco viene prima dell'ottimizzazione.

Il piano è verificato contro il codice: fidati di quello che c'è scritto, e se trovi una casella
che non regge correggila invece di aggirarla — ne ho trovate due così nella sessione del blocco 2.

## Perché questo blocco viene prima, così non lo rimetti in discussione a metà
`assignStopsToVehicles` è già scritta, con i vincoli di kg, m³ e tipologia implementati, e ha zero
chiamanti. Sembra che manchi solo un pannello: non è così. `stopRepo.update` non ha un solo
chiamante in tutto il progetto, quindi ogni tappa creata dall'interfaccia nasce con demandKg 0,
demandM3 0 e nessuna tipologia richiesta, e resta così per sempre. I dati realistici che si vedono
oggi li produce soltanto il seed. Un pannello di ottimizzazione costruito su questi dati mostrerebbe
vincoli che non possono mai mordere: si vedrebbe funzionare, e andrebbe rifatto il giorno in cui i
carichi diventano veri.

## Che cosa comprende
Le caselle dell'"Editor delle tappe" nello Step 06 che dipendono dal dettaglio, più due debiti che
si chiudono con lo stesso lavoro:

1. **Il dialogo di dettaglio tappa**: carico in kg e m³, tempo di servizio, note, tipologia di
   mezzo richiesta. Il modello `Stop` ha già tutti questi campi e gli schemi Zod li validano: manca
   solo chi li scrive. Il primo chiamante di `stopRepo.update` nasce qui.
2. **`timeWindow` e `priority` non esistono nel modello dati.** Vanno aggiunti adesso, insieme al
   dialogo, con la loro migrazione Dexie e il loro schema Zod: se li scopre lo Step 07 a lavoro
   iniziato, il pannello di ripartizione va riaperto. Valuta se servono davvero entrambi e scrivi
   la scelta come ADR — una finestra oraria è un vincolo che l'ottimizzatore dovrà rispettare, una
   priorità è un peso nella funzione obiettivo, e sono due cose diverse.
3. **Il pulsante che duplica un viaggio.** `tripRepo.duplicate` è scritta e collaudata — copia le
   tappe, azzera assignedVehicleId, forza lo stato a bozza, aggiunge " (copia)" al nome — e non è
   raggiungibile da nessuna parte. Il modello da cui copiare il pulsante è nell'intestazione del
   mezzo.
4. **L'eliminazione della tappa con possibilità di annullare**, che oggi è definitiva.

## Che cosa NON comprende
Il pianificatore responsive è lo Step 16B, blocco 6 bis, e va dopo di te e dopo il blocco 6: non
riprogettare l'impaginazione di TripPlannerPage. Il dialogo però, essendo una schermata nuova, deve
nascere già conforme alle convenzioni di CLAUDE.md — griglia a una colonna sotto la soglia, dialogo
a tutto schermo su telefono, bersagli a 44 px — e questo lo eredita gratis dai componenti di
`src/components/ui`, che sono già a posto.

Non toccare il modello dei costi né l'ottimizzatore: sono i blocchi 5 e 6.

## Disciplina
`supervisor` sul piano prima di scrivere, perché tocchi lo schema Dexie e questo supera da solo le
soglie di CLAUDE.md. `critic` a fine implementazione, e correggi ciò che trova invece di
archiviarlo. Ogni modifica a `src/db/` vuole il `critic` a prescindere dalla dimensione.

I test: il calcolo dei costi ha zero test ed è il blocco 5, ma se aggiungi campi al modello `Stop`
gli schemi Zod vanno coperti come lo sono gli altri — `src/entities/schemas.test.ts` è il modello.

Misura, non dedurre: quando dici che una cosa funziona, dillo dopo averla vista funzionare nel
browser. E ricorda D13, che ora ha quattro conseguenze note.

Committa e pusha ogni blocco compiuto, con messaggi che spieghino il perché e non il cosa. Stagia
percorsi espliciti, mai `git add -A`.

## Cosa NON rifare
Il blocco 1 e il blocco 2 sono chiusi e verificati. Non rilanciare le riformattazioni di Prettier
(codice nel blocco 1, documentazione nel blocco 2, entrambe in commit dedicati) e non cambiarne le
impostazioni senza rileggere D17. Non reintrodurre `sm:`, `md:` o `lg:`: non esistono più nel tema
e l'hook li blocca — le soglie sono `tablet:`, `desktop:` e `touch:`.

## Fine sessione
Aggiorna i contatori dello Step 06 e lo stato globale in README.md, aggiorna RIPRENDI-QUI.md con lo
stato reale, e sostituisci questo prompt con quello del blocco 4 — manutenzioni e scadenze, Step 17A
— senza iniziarlo.
```
