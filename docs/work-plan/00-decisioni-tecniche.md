# Step 00 — Decisioni tecniche

> Stato: **[x] Completato** — decisioni prese e confermate.

Questo documento è l'ADR (Architecture Decision Record) del progetto: registra _cosa_ è
stato scelto e soprattutto _perché_, così tra sei mesi non si rimette in discussione tutto
da capo. Ogni modifica a queste scelte va annotata in fondo, nel changelog.

---

## Indice

Quarantuno decisioni in un file solo: **questa tabella esiste per non farlo leggere tutto.** Cerca la
riga, salta al punto. La colonna «Blocco» dice in quale blocco di lavoro la decisione è stata presa,
e `—` significa che è anteriore ai blocchi o che è una domanda del committente.

| ADR                                                                                                                 | Che cosa decide                                                                                           | Blocco |
| ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------ |
| [D01](#d01--stack-applicativo)                                                                                      | Stack applicativo                                                                                         | —      |
| [D02](#d02--provider-mappe-geocoding-e-routing)                                                                     | Provider mappe, geocoding e routing                                                                       | —      |
| [D03](#d03--tiles-della-mappa)                                                                                      | Tiles della mappa                                                                                         | —      |
| [D04](#d04--persistenza-locale)                                                                                     | Persistenza locale                                                                                        | —      |
| [D05](#d05--ottimizzazione-multi-mezzo)                                                                             | Ottimizzazione multi-mezzo                                                                                | —      |
| [D06](#d06--interfaccia-utente)                                                                                     | Interfaccia utente                                                                                        | —      |
| [D07](#d07--stato-applicativo)                                                                                      | Stato applicativo                                                                                         | —      |
| [D08](#d08--qualità-e-test)                                                                                         | Qualità e test                                                                                            | —      |
| [D09](#d09--struttura-delle-cartelle)                                                                               | Struttura delle cartelle                                                                                  | —      |
| [D10](#d10--versione-di-maplibre)                                                                                   | Versione di MapLibre                                                                                      | —      |
| [D11](#d11--libreria-di-componenti-radix-primitives-non-la-cli-di-shadcn)                                           | Libreria di componenti: Radix Primitives, non la CLI di shadcn                                            | 1      |
| [D12](#d12--identità-visiva-monocromatica)                                                                          | Identità visiva monocromatica                                                                             | 1      |
| [D13](#d13--niente-si-muove-quando-la-scheda-è-considerata-nascosta)                                                | Niente si muove quando la scheda è considerata nascosta                                                   | —      |
| [D14](#d14--il-piano-si-ordina-per-lavoro-non-per-numero)                                                           | Il piano si ordina per lavoro, non per numero                                                             | 1      |
| [D15](#d15--il-backup-vive-dentro-srcdb-e-h4-aveva-una-terza-violazione-non-censita)                                | Il backup vive dentro `src/db/`, e H4 aveva una terza violazione non censita                              | 1      |
| [D16](#d16--companycolor-si-rimuove)                                                                                | `Company.color` si rimuove                                                                                | 1      |
| [D17](#d17--un-linter-che-non-dipende-dal-compilatore-e-prettier-misurato-sul-codice)                               | Un linter che non dipende dal compilatore, e Prettier misurato sul codice                                 | 1      |
| [D18](#d18--due-soglie-sole-e-i-nomi-di-tailwind-si-rimuovono)                                                      | Due soglie sole, e i nomi di Tailwind si rimuovono                                                        | 2      |
| [D19](#d19--il-bersaglio-toccabile-si-decide-dal-puntatore-non-solo-dalla-larghezza)                                | Il bersaglio toccabile si decide dal puntatore, non solo dalla larghezza                                  | 2      |
| [D20](#d20--lelenco-dei-viaggi-ha-una-struttura-sola-non-due-impaginazioni-alternate)                               | L'elenco dei viaggi ha una struttura sola, non due impaginazioni alternate                                | 2      |
| [D21](#d21--la-manutenzione-entra-prima-del-modello-dei-costi)                                                      | La manutenzione entra prima del modello dei costi                                                         | —      |
| [D22](#d22--lo-sbordo-orizzontale-non-si-misura-sul-documento)                                                      | Lo sbordo orizzontale non si misura sul documento                                                         | 2      |
| [D23](#d23--un-titolare-solo-e-le-scadenze-del-mezzo-diventano-scadenze-vere)                                       | Un titolare solo, e le scadenze del mezzo diventano scadenze vere                                         | —      |
| [D24](#d24--il-carico-i-bancali-si-contano-il-ritiro-no)                                                            | Il carico: i bancali si contano, il ritiro no                                                             | —      |
| [D25](#d25--una-scadenza-non-è-sempre-del-mezzo-e-il-criterio-che-decide-quali-entrano)                             | Una scadenza non è sempre del mezzo, e il criterio che decide quali entrano                               | —      |
| [D26](#d26--non-si-cancella-ciò-che-lo-storico-cita-si-archivia)                                                    | Non si cancella ciò che lo storico cita: si archivia                                                      | —      |
| [D27](#d27--il-futuro-del-database-resta-aperto-e-questo-è-ciò-che-si-fa-intanto)                                   | Il futuro del database resta aperto, e questo è ciò che si fa intanto                                     | —      |
| [D28](#d28--la-tenuta-dei-dati-primo-avvio-esplicito-e-ciò-che-non-entra-nel-backup-esce-da-dexie)                  | La tenuta dei dati: primo avvio esplicito, e ciò che non entra nel backup esce da Dexie                   | 2 bis  |
| [D29](#d29--accessibilità-il-contrasto-si-misura-nel-contesto-il-movimento-si-può-rifiutare)                        | Accessibilità: il contrasto si misura nel contesto, il movimento si può rifiutare                         | 2 bis  |
| [D30](#d30--una-riga-non-è-un-controllo-e-liniziale-in-grassetto-è-uneccezione-dichiarata)                          | Una riga non è un controllo, e l'iniziale in grassetto è un'eccezione dichiarata                          | —      |
| [D31](#d31--la-versione-del-file-di-backup-non-è-la-versione-di-dexie-e-la-catena-nasce-prima-di-servire)           | La versione del file di backup non è la versione di Dexie, e la catena nasce prima di servire             | 3      |
| [D32](#d32--il-blocco-4-le-decisioni-che-si-prendono-scrivendo-il-codice-e-non-prima)                               | Il blocco 4: le decisioni che si prendono scrivendo il codice, e non prima                                | 4      |
| [D33](#d33--il-blocco-5-un-prezzo-ha-una-data-unazienda-ha-i-suoi-costi-e-ibrido-non-è-un-carburante)               | Il blocco 5: un prezzo ha una data, un'azienda ha i suoi costi, e «ibrido» non è un carburante            | 5      |
| [D34](#d34--il-blocco-6-assegnare-costa-quanto-costa-davvero-e-una-ripartizione-non-scade-si-riverifica)            | Il blocco 6: assegnare costa quanto costa davvero, e una ripartizione non scade, si riverifica            | 6      |
| [D35](#d35--il-blocco-6-bis-due-pannelli-non-ci-stanno-insieme-e-un-bersaglio-toccabile-può-nascondere-un-difetto)  | Il blocco 6 bis: due pannelli non ci stanno insieme, e un bersaglio toccabile può nascondere un difetto   | 6 bis  |
| [D36](#d36--il-blocco-6-ter-un-piano-che-si-conta-da-solo-e-le-regole-con-una-implementazione-sola)                 | Il blocco 6 ter: un piano che si conta da solo, e le regole con una implementazione sola                  | 6 ter  |
| [D37](#d37--il-blocco-7-un-selettore-di-posizione-solo-un-logo-che-non-gonfia-il-backup-e-un-ripiego-che-sa-perché) | Il blocco 7: un selettore di posizione solo, un logo che non gonfia il backup, e un ripiego che sa perché | 7      |
| [D38](#d38--il-blocco-8-la-spesa-senza-mezzo-resta-separata-e-una-cache-per-identità-non-per-contenuto)             | Il blocco 8: la spesa senza mezzo resta separata, e una cache per identità non per contenuto              | 8      |
| [D39](#d39--il-blocco-9-un-contrassegno-che-vale-su-ogni-riga-e-un-consumo-che-si-misura)                           | Il blocco 9: un contrassegno che vale su ogni riga, e un consumo che si misura                            | 9      |
| [D40](#d40--il-blocco-9-bis-un-percorso-che-non-tiene-niente-in-ostaggio-e-un-avanzamento-che-non-si-scrive)        | Il blocco 9 bis: un percorso che non tiene niente in ostaggio, e un avanzamento che non si scrive         | 9 bis  |
| [D41](#d41--il-blocco-11-aperto-in-anticipo-un-programma-che-tiene-i-dati-e-i-nomi-che-non-si-cambiano)             | Il blocco 11, aperto in anticipo: un programma che tiene i dati, e i nomi che non si cambiano             | 11     |
| [D42](#d42--lexport-puro-formati-scritti-una-volta-e-un-file-che-esce-da-un-collegamento)                           | L'export puro: formati scritti una volta, e un file che esce da un collegamento                           | 10     |
| [D43](#d43--il-modello-del-vettore-righe-che-si-aggiungono-zone-dentro-il-listino)                                  | Il modello del vettore: righe che si aggiungono, zone dentro il listino                                   | 10 bis |
| [D44](#d44--il-desktop-indurito-ma-non-ancora-provato-e-i-guardrail-su-windows)                                     | Il desktop: indurito, ma non ancora provato; e i guardrail su Windows                                     | 11     |
| [D45](#d45--i-testi-del-desktop-e-i-pulsanti-spenti-il-luogo-si-riconosce-non-si-dichiara)                          | I testi del desktop e i pulsanti spenti: il luogo si riconosce, non si dichiara                           | 10     |
| [D46](#d46--cloud-in-sospeso-i-dati-restano-locali-e-prima-della-100-si-chiude-tutto-il-resto)                      | Cloud in sospeso: i dati restano locali, e prima della 1.0.0 si chiude tutto il resto                     | —      |
| [D47](#d47--la-stampa-e-il-menu-esporta-il-pdf-è-una-stampa-e-le-voci-si-spengono-con-il-motivo)                    | La stampa e il menu Esporta: il PDF è una stampa, e le voci si spengono con il motivo                     | 10     |
| [D48](#d48--step-19-la-schermata-un-dialogo-e-non-una-pagina-e-un-confronto-sullimponibile)                         | Step 19, la schermata: un dialogo e non una pagina, e un confronto sull'imponibile                        | 10 bis |
| [D49](#d49--privacy-dei-file-esportati-e-codice-qr-ciò-che-esce-dal-programma-non-porta-note-né-autista)            | Privacy dei file esportati e codice QR: ciò che esce dal programma non porta note né autista              | 10     |
| [D50](#d50--la-ricerca-di-un-indirizzo-preferisce-la-zona-della-sede-e-non-esclude-niente)                          | La ricerca di un indirizzo preferisce la zona della sede, e non esclude niente                            | —      |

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
CSS e non fa avanzare le transizioni CSS**, e in più **non tiene il focus del documento**. Sei
conseguenze osservate sul campo, tutte scambiate inizialmente per difetti del codice:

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

5. **Il documento non ha il focus, quindi `:focus` non corrisponde a niente**, aggiunta il 19 agosto
   2026 lavorando al blocco 2 bis. `document.hasFocus()` restituisce `false`, ed `elemento.focus()`
   sposta `document.activeElement` — quindi la chiamata _sembra_ riuscita — ma la pseudo-classe
   `:focus` non si applica, perché per specifica corrisponde solo dentro un documento che ha il
   focus. Ne discende che **nessuna regola CSS agganciata al focus è verificabile lì**: né un
   contorno, né un `focus:` di Tailwind, né un collegamento «salta al contenuto». Il difetto che si
   crede di vedere non c'è, e correggerlo peggiora il codice — è successo, ed è costato due tentativi
   prima di misurare `hasFocus()`. Si può verificare che l'elemento **riceva** il focus
   (`document.activeElement`), non che il browser lo **dipinga**.

6. **Il menu a tendina di un `<select>` nativo non si apre**, aggiunta il 19 agosto 2026 lavorando
   al blocco 3. Il selettore è disegnato dal browser fuori dal documento, non dalla pagina: un clic
   sul controllo non produce nessuna tendina osservabile, e una freccia premuta su un `<select>` a
   fuoco non cambia la selezione come farebbe davanti a una persona. **La scelta si verifica
   impostando il valore e lasciando partire l'evento `change`**, che è il percorso reale per cui
   passa React, e non simulando l'apertura. Attenzione al confine: così si verifica che il valore
   arrivi dove deve — al form, al repository, all'archivio — **non** che il controllo si comporti
   bene sotto le dita, che lì non è osservabile.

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

### Gli spostamenti del blocco 6 ter, con la prova

Il 19 agosto 2026 il piano è stato riletto per intero. **Otto spostamenti sono stati proposti e due
soli reggono al criterio**: sono quelli che cambiano davvero il blocco che esegue. Gli altri sei
erano de-duplicazioni di documento o riordini senza prova, e stanno in
[D36](#d36--il-blocco-6-ter-un-piano-che-si-conta-da-solo-e-le-regole-con-una-implementazione-sola)
con il motivo per cui sono caduti.

**Il cancello `npm run verify`, e con lui il perimetro dei test, passa dal blocco 7 al blocco 6 ter.**
Non perché sia uno strumento e il 6 ter sia il blocco degli strumenti — quello è
raggruppare per affinità, che questo documento vieta con queste parole esatte. Il motivo è che
**`verify` ha guadagnato tre dipendenti nella stessa seduta**: la skill che chiude un blocco lo mette
come primo passo, e il comando di revisione lo dichiara fra gli strumenti permessi e lo esegue.
Nessuno dei quattro script esisteva prima di oggi. Lasciarlo al blocco 7 lascia due sole strade —
enumerare a mano i quattro comandi in due file e riscriverli dopo, oppure citare uno script che non
esiste, che è **il difetto stesso che la casella denuncia**, propagato da un documento a tre. È la
forma di [D21](#d21--la-manutenzione-entra-prima-del-modello-dei-costi) §1: la cosa guadagna
dipendenti, e farla dopo costa la cosa più i suoi chiamanti.

**Le due caselle dell'itinerario reale dello [Step 06](06-pianificazione-percorso.md) vanno al blocco
7**, e non le si sposta: non avevano un blocco. Il blocco 7 apre la scheda Costi del mezzo e i suoi
KPI, cioè schermate nuove che mostrano chilometri e €/km poggiati sul ripiego in linea d'aria per
1,32. Oggi la qualificazione di quel numero — la pastiglia «Stima» — arriva **solo** al
pianificatore: se non è dello stesso blocco, quelle schermate nascono senza, e gliela si rimette
addosso una per una. **Fra le due l'ordine è interno**: il motivo del ripiego lo produce la seconda,
la prima lo mostra.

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

---

## D24 — Il carico: i bancali si contano, il ritiro no

Due decisioni del committente del 19 agosto 2026, prese insieme perché rispondono alla stessa
domanda da due lati: **che cosa descrive il carico di una tappa, e come si verifica che ci stia.**

### Una tappa è una consegna, non un ritiro

**Scelta:** il modello resta a sole consegne. Non si aggiunge una natura alla tappa.

**Perché:** le parole del committente sono «una tappa generalmente non è un ritiro, parte dal punto
di ritiro, scarica in altri posti, ritorna al punto di partenza». È il giro classico: si carica
tutto alla sede, si scarica lungo la strada, si rientra.

**La conseguenza vale più della decisione, e va scritta dove serve.** Se il carico non fa che
diminuire, il picco è alla partenza ed è **la somma delle consegne** — cioè esattamente ciò che
`assignStopsToVehicles` verifica oggi come somma cumulativa. Quel controllo **non è
un'approssimazione in attesa di essere corretta: è corretto**, e va commentato nel codice, perché
è precisamente il genere di riga che un lettore futuro «aggiusta» credendo di aver trovato un
difetto. Il blocco 6 eredita una cosa in meno, non una in più.

La domanda corrispondente in [rischi-e-note.md](rischi-e-note.md) si chiude con questa risposta
invece di restare aperta per sempre.

**Il limite dichiarato:** «generalmente» non è «mai». Se un giorno comparisse un ritiro, il vincolo
di capacità cambierebbe natura — non più la somma finale ma il massimo lungo la sequenza — e
sarebbe un cambiamento **dichiarato**, non una svista. È una posizione migliore di quella di ieri,
dove il modello assumeva la stessa cosa senza che nessuno l'avesse decisa.

### I bancali sono una terza dimensione, e sono opzionali

**Scelta:** `Stop` prende `demandPallets` e `Vehicle` prende `capacityPallets`, **entrambi
opzionali**. Il vincolo di fattibilità si applica **solo quando entrambi i lati hanno il dato**.

**Perché una dimensione e non una conversione:** un bancale occupa un posto a pavimento qualunque
cosa pesi. È per questo che un semirimorchio si conta prima in posti e poi in chilogrammi, e un
mezzo può saturare i bancali con metà del peso disponibile. Ricavarli dal volume darebbe un numero
plausibile e sbagliato.

**Perché opzionali, ed è la parte che detta la forma:** le parole sono «si potrebbe essere a
bancali, come anche no, vanno gestiti». Non tutte le tappe si contano così. Un vincolo che
scattasse su un valore predefinito a zero renderebbe infattibile ogni tappa; uno che assumesse
capacità infinita quando il dato manca non direbbe niente a nessuno. Da qui la regola dei due lati.

**Il caso di una tappa che dichiara i bancali e di un mezzo che non li dichiara** — deciso dal
committente il 19 agosto 2026: **si assegna, e si segnala il dato mancante.**

Non è nessuna delle due strade che sembravano le sole. Rifiutare l'assegnazione sarebbe stato
coerente con ciò che `assignStopsToVehicles` fa già per la tipologia richiesta, ma avrebbe un effetto
sproporzionato: in una flotta dove nessuno ha ancora compilato la capacità in bancali, basterebbe una
tappa che li dichiara per rendere **metà flotta inutilizzabile di colpo**, e per una ragione che
all'utente non somiglia a un vincolo di carico. Assegnare in silenzio è peggio ancora: lascerebbe
credere che una verifica sia avvenuta quando non è avvenuta, che è il modo in cui questa applicazione
non deve sbagliare.

**La conseguenza sul modello del risultato, da tenere presente quando si scrive il blocco 6:**
`AssignmentResult` oggi ha due canali, le assegnazioni e le tappe non assegnabili con la loro
motivazione. Ne serve **un terzo** — le assegnazioni fatte con una verifica che non si è potuta
eseguire. Non è un dettaglio di interfaccia: se il terzo canale non esiste nel tipo, la segnalazione
non ha dove passare e finirà per non essere mostrata.

**Un conteggio di pezzi non viola S1:** la regola delle unità di base riguarda le grandezze
fisiche, e un bancale è un'unità di conteggio, non una misura convertibile.

### Un rimorchio non è un mezzo a sé

**Scelta:** motrice e rimorchio restano **un veicolo solo** nel modello.

**Perché:** i rimorchi nella flotta esistono, ma il committente li considera un mezzo unico. Non si
staccano per essere agganciati altrove nella pratica corrente, e trattarli come unità separate
significherebbe una tabella, una relazione di aggancio con validità nel tempo, e un registro di
manutenzione doppio — per descrivere una cosa che chi lavora considera una.

**Il limite dichiarato:** se un rimorchio ha una revisione propria, quella scadenza vive sul mezzo
combinato. Va scritto, perché è l'unico punto in cui la semplificazione si vede.

---

## D25 — Una scadenza non è sempre del mezzo, e il criterio che decide quali entrano

**Scelta:** `MaintenanceSchedule` e `MaintenanceRecord` non sono legate al solo mezzo. Prendono un
**intestatario** di tre specie — mezzo, persona, azienda — e nasce una **rubrica minima degli
autisti**. Decisione del committente, 19 agosto 2026.

### Il criterio, che vale più dell'elenco

Il committente non ha dato una lista di scadenze: ha dato la regola che le seleziona.

> **Entra nel registro ciò che condiziona la possibilità di usare o far circolare il mezzo.**

Le sue parole: «rimaniamo a quelle legate ai mezzi da trasporto e alla loro possibilità di
utilizzo, non a cose esterne; va benissimo delle persone, ma dell'azienda niente, salvo
documentazioni sempre legate alla circolazione».

Il criterio decide da solo i casi futuri, ed è per questo che si scrive al posto dell'elenco. La
revisione del camion entra perché senza di essa il mezzo non circola. La patente e la CQC
dell'autista entrano per la stessa ragione, applicata alla persona. Un contratto di fornitura non
entra. Un corso di formazione non entra, a meno che sia quello che tiene viva la CQC.

**È anche la risposta alla nota finale dello [Step 17](17-manutenzioni-scadenze.md)**, che
temeva che lo step diventasse un gestionale di contabilità. Il criterio è il confine: non «tutte le
spese e tutte le date», ma «ciò senza cui il mezzo si ferma».

### Perché l'intestatario polimorfo qui è corretto, mentre in D23 era sbagliato

La domanda è legittima e va chiusa subito, o fra sei mesi sembrerà un'incoerenza.
[D23](00-decisioni-tecniche.md) ha **cancellato** il proprietario polimorfo dei mezzi. Qui se ne
introduce uno sulle scadenze. Non è la stessa cosa, e il motivo non è di comodo.

D23 rifiuta il polimorfismo perché azienda e garage personale hanno **esattamente la stessa
struttura**: possiedono mezzi, manutenzioni, scadenze e costi allo stesso modo. Dove una struttura
sola descrive entrambi i casi, due specie sono una complicazione che non descrive niente — «una
cosa unica, alla fine hanno la stessa logica».

Mezzo, persona e azienda **non** hanno la stessa struttura. Un mezzo ha una targa, un odometro e
una tipologia; una persona ha una patente e una CQC; l'azienda non ha né l'uno né l'altro. Non
esiste «una cosa unica» che le descriva senza inventare campi vuoti su due terzi delle righe. Qui
il polimorfismo non è una ricaduta: è lo strumento che il dominio richiede.

**La regola generale che se ne ricava**, e che vale per le prossime volte: si unifica quando le
specie hanno la stessa forma, si distingue quando non ce l'hanno. La domanda da porsi non è «sono
concettualmente simili», è «i loro campi sono gli stessi».

### La rubrica degli autisti

Oggi l'autista è `Vehicle.driverName`, una stringa libera. Con le scadenze delle persone quella
stringa non regge: se la stessa persona guida tre mezzi, la sua patente comparirebbe tre volte con
tre date da tenere allineate a mano — che è il difetto che [D23](00-decisioni-tecniche.md) ha
appena finito di togliere sui due campi di scadenza del mezzo, nella sua forma peggiore.

Nasce quindi `Driver`, **minimo**: appartiene a una `Company` come tutto il resto, e porta nome,
contatti e nient'altro che non serva. `Vehicle.driverName` diventa un riferimento. La conversione
va scritta nella migrazione e non lasciata indovinare: **i nomi uguali diventano la stessa persona,
i nomi vuoti non generano nulla.**

**Non diventa una gestione del personale.** Turni, ore, buste paga e assenze stanno fuori, per lo
stesso criterio della sezione precedente: non condizionano la circolazione del mezzo.

### I dati personali restano nel backup, e il backup lo dice

Patente, CQC, carta tachigrafica e visita medica sono dati personali, e `backupDataSchema` esporta
ogni tabella **in chiaro** in un file che l'utente scarica e si scambia. La domanda nasce insieme a
questa decisione, e il committente l'ha chiusa il 19 agosto 2026: **ci vanno, con un avviso chiaro.**

**Perché dentro.** Un backup che omette una tabella smette di essere una copia fedele: al ripristino
le scadenze delle persone sparirebbero **in silenzio**, e una perdita silenziosa è peggio del rischio
che si voleva evitare. Il backup è l'unica rete di sicurezza dichiarata contro
[R03](rischi-e-note.md): bucarla per prudenza è un pessimo scambio.

**Perché con un avviso, e non senza.** La cifratura con una password scelta all'esportazione è stata
valutata e scartata: proteggerebbe davvero, ma introduce un modo nuovo di perdere tutto — password
dimenticata, backup inutilizzabile — su uno strumento che esiste per non perdere i dati. L'avviso
costa una riga e non aggiunge modi di fallire.

**Che cosa significa in concreto:** la schermata di esportazione dice che il file contiene dati
personali degli autisti e va trattato come un documento riservato. Non un testo generico da leggere
una volta e dimenticare: sta accanto al pulsante, dove la decisione si prende.

**Il limite dichiarato**, perché fra un anno non sembri una svista: questa scelta vale finché
l'archivio è locale e il file lo maneggia chi possiede i dati. Il giorno in cui i dati vanno su un
server condiviso fra persone diverse — [Step 12](12-cloud-login.md) e
[Step 13](13-account-e-condivisione.md) — la domanda si riapre, e si riapre con obblighi che oggi non
ci sono.

---

## D26 — Non si cancella ciò che lo storico cita: si archivia

**Scelta:** mezzi, sedi e luoghi non si cancellano più quando qualcosa li cita. Si **archiviano**,
con un meccanismo unico: **`archivedAt: IsoDate | null`** su `Vehicle`, `Depot` e `Place`.
Decisione del committente, 19 agosto 2026.

**Il difetto che chiude, e che era peggio di come sembrava.** `vehicleRepo.remove` è una `delete`
secca. In `summarizeTrip`, il ramo `if (!vehicle) return emptyCost()` non azzera soltanto gli euro:
distanza e durata del riepilogo vengono lette dal costo, e `emptyCost()` è zero su ogni campo.
Vendere un camion — un'operazione ordinaria — **riscrive mesi di consuntivo all'indietro**, e la
conferma dichiara il contrario di quello che accade. È il modo peggiore di sbagliare per
un'applicazione il cui scopo è dire quanto è costato: i numeri cambiano da soli, nessuno lo
segnala, e chi se ne accorge settimane dopo smette di fidarsi anche di quelli giusti.

**Sulle sedi è ancora peggio**, e nessun documento se n'era accorto: un `Depot` cancellato lascia
il viaggio con un `depotId` che non esiste, quindi **senza punto di partenza e non più
pianificabile**. Il mezzo almeno si riassegna.

**Perché un campo nuovo e non `VehicleStatus`.** `Vehicle.status` ha già `inactive`, ma vuol dire
«fermo» — un mezzo che tornerà. Archiviato vuol dire «non fa più parte della flotta». Sono due
stati diversi e servono entrambi: un mezzo fermo per manutenzione non deve sparire dalla flotta, e
uno venduto non deve comparire fra quelli che si possono assegnare. Riusare `inactive` per
entrambi li renderebbe indistinguibili proprio dove la distinzione serve.

**Perché lo stesso meccanismo su tutte e tre**, invece del campo di stato dove c'è e qualcos'altro
dove manca: `Depot` e `Place` non hanno alcuno stato, e inventarne uno diverso per ciascuno
significherebbe tre regole da ricordare in ogni query. Una data nullable dice due cose in un campo
solo — se è archiviato e da quando — e si legge allo stesso modo ovunque.

**La cancellazione fisica resta**, ma solo dove non rompe niente: a zero dipendenti. Il conteggio
costa poco, perché gli indici per farlo esistono già.

**Che cosa non è.** Non è una lapide per la sincronizzazione, e non va scambiata per tale: quelle
servono da una seconda copia dei dati in poi, hanno un costo permanente e la loro forma giusta è
un'altra — una sola tabella delle cancellazioni, non un campo su ogni entità. Qui l'archiviazione
si fa per un motivo di dominio, che vale identico anche se il progetto resta locale per sempre: la
storia dei costi ha bisogno che un mezzo venduto resti citabile.

---

## D27 — Il futuro del database resta aperto, e questo è ciò che si fa intanto

Il committente ha posto la domanda così: «non ho ancora considerato come gestire la cosa database;
per ora è partita come una cosa che tengo in locale, ma in futuro potrebbe essere sia un db locale
che su cloud; non so come andrà a finire questo progetto». E ha aggiunto una proposta: «forse
passare da subito ad Electron potrebbe aiutare, creando un db dentro ad Electron, e poi in caso
passando a connetterlo in modo remoto».

**Questa decisione non sceglie la destinazione.** Sceglie che cosa si fa oggi perché nessuna
destinazione venga chiusa per inerzia, e dichiara che cosa invece si rimanda.

### I tre vincoli che il committente ha posto, e che comandano tutto il resto

1. **Il browser conta.** Aprire da un URL senza installare nulla è un valore da conservare.
2. **Quante persone useranno gli stessi dati non si sa ancora.** Restano aperte tutte le
   destinazioni: un dispositivo solo; più dispositivi di una persona; un servizio condiviso fra
   persone; local-first con una copia sul server.
3. **I costi ricorrenti restano a zero.** Oggi il progetto non ne ha, ed è una proprietà che vale.

### La proposta Electron contiene tre decisioni, e conviene separarle

Sono indipendenti, e legarle significa deciderne tre quando se ne voleva decidere una: **dove gira
il programma**, **che cosa conserva i dati**, **se esiste una copia remota**. Due verifiche
sciolgono il nodo:

- **Electron incorpora Chromium, quindi IndexedDB e Dexie ci girano identici.** Un guscio desktop
  non obbliga a cambiare lo strato dati: si otterrebbero file system, backup su cartella e notifiche
  di sistema senza toccare una riga di `src/db/`.
- **Una copia remota non ha alcuna dipendenza dal guscio.** È un endpoint e un registro di modifiche.

L'unica vera saldatura è **SQLite nativo nel processo principale**, che richiede Node e quindi il
desktop. È esattamente il ramo che il primo vincolo ha già escluso: renderebbe l'applicazione
eseguibile solo da installata, o costringerebbe a mantenere due motori di persistenza con una
persona sola.

**Scelta: non si anticipa Electron, e SQLite nativo è fuori portata finché vale il primo vincolo.**
Lo [Step 11](11-electron.md) resta dov'è. La forma ridotta — guscio Electron con IndexedDB invariato
— è innocua ma compra poco: le sue tre funzioni utili sono già caselle dello Step 11, e soprattutto
**non chiude [R03](rischi-e-note.md) per chi apre dal browser**, cioè per la platea che il primo
vincolo esiste per proteggere.

**La domanda secca che scioglierà la sospensione, quando il committente vorrà rispondere:**
_chi installa il programma e chi lo apre da un link devono vedere gli stessi dati?_ Se sì, serve una
copia remota, il locale diventa una cache, e SQLite locale perde quasi tutto il suo argomento. Se
no, sono due prodotti con due archivi che non si parlano. Finché la risposta è «non lo so», si fa il
blocco 2 bis e nient'altro.

**L'unica porta verso SQL vero che non chiude il browser** è SQLite compilato in WebAssembly su
OPFS, dentro un worker: lo stesso codice girerebbe nel browser e dentro Electron. Non è fatto, non è
valutato sul serio, e porta con sé almeno tre riserve — OPFS accessibile in scrittura sincrona solo
da worker, la reattività da ricostruire perché `useLiveQuery` è di Dexie, e un guadagno riportato
attorno al doppio e non di un ordine di grandezza. Si cita perché è la direzione da guardare, non
perché sia una raccomandazione.

### Che cosa il browser garantisce davvero

Verificato il 19 agosto 2026 sulle fonti primarie. **Nessuna di queste è una garanzia contrattuale,
e le politiche cambiano: questa sezione va riletta prima di ogni distribuzione.**

- **`navigator.storage.persist()` è una richiesta, non una garanzia.** Se concessa, il browser
  smette di considerare l'origine sfrattabile sotto pressione di spazio. La concessione non dipende
  da noi: Chrome ed Edge decidono in silenzio con euristiche non documentate come contratto e più
  strette di quanto la divulgazione lasci credere; Firefox apre un pannello, quindi la chiamata va
  fatta dentro un gesto dell'utente; Safari decide in silenzio. **`false` è il caso normale da
  progettare**, non l'errore da segnalare — e l'esito va comunque mostrato.
- **Lo sfratto prende tutto.** La politica è least-recently-used e la granularità è l'origine
  intera: non si perde una tabella, si perde il database, insieme a `localStorage` e a tutto il
  resto. È il motivo per cui una sentinella scritta accanto ai dati non serve a rilevare la perdita.
- **Su Safari il rischio ha una scadenza di sette giorni.** WebKit cancella lo storage
  script-writable dopo sette giorni **d'uso di Safari** senza interazione con il sito, dove
  interazione è un click, un tap o una digitazione — lo scroll non conta. Ne discendono due
  conseguenze operative: **su iPhone e iPad l'installazione alla schermata Home non è un vezzo, è la
  condizione per tenere i dati**, perché le applicazioni della Home sono esplicitamente esentate; e
  poiché la Home app ha un **archivio separato** da Safari, va installata **prima** di inserire dati
  veri, perché non se li porta dietro.
- **OPFS non compra durabilità.** Stessa quota, stesse regole di sfratto, stesso perimetro dei sette
  giorni. Cambia il modo di accedere ai dati, non la loro tenuta.
- **`storage.estimate()` si legge come un ordine di grandezza, non come una misura.** I valori sono
  deliberatamente imprecisi — padding sulle risposte opache, compressione, record tombstone — e la
  quota è calcolata sulla dimensione del disco, non sullo spazio libero. Serve a mostrare quanto si
  occupa e ad accorgersi di essere vicini al limite; la difesa vera contro il riempimento è
  intercettare `QuotaExceededError` dove si scrive.

### Il backup automatico su cartella non si mette a piano, ed è una rinuncia motivata

Era la risposta più promettente alla domanda «come tengo i dati al sicuro senza Electron», e **non
regge alla verifica**. La File System Access API — `showDirectoryPicker()` e sorelle — esiste **solo
su Chrome ed Edge desktop**: non su Firefox, che l'ha classificata come dannosa e non intende
implementarla; non su Safari, su nessuna piattaforma; non su Chrome per Android né su Safari iOS.
Copre circa un utente su quattro.

E anche dove c'è, la promessa va ridimensionata: l'handle della cartella si conserva davvero in
IndexedDB e si rilegge in una sessione successiva, ma **il permesso è un'altra cosa**. Va richiesto
con `requestPermission()`, che pretende un'attivazione da parte dell'utente. Nel caso migliore il
backup su cartella è **a un click per sessione, su due browser desktop** — non un processo che gira
da solo, e non una base su cui poggiare i dati di un'azienda.

**Quello che si fa invece** è il [blocco 2 bis](02-modello-dati.md): il backup resta
un'esportazione esplicita, disponibile ovunque, di cui si registra la data e si mostra
l'invecchiamento. È l'unica difesa che funziona su tutte le piattaforme e l'unica che non dipende da
un permesso che il browser può negare o revocare.

---

## D28 — La tenuta dei dati: primo avvio esplicito, e ciò che non entra nel backup esce da Dexie

Il blocco 2 bis non aggiunge funzionalità: rende l'archivio degno di fiducia. Le scelte qui sotto
sono state prese insieme, e insieme si spiegano — separate sembrerebbero tutte facoltative.

### Il primo avvio è una scelta, e «vuoto» si misura **dentro** l'archivio

`ensureSeeded()` seminava i dati dimostrativi quando `companies.count()` valeva zero. La
conseguenza non era il seed: era che **uno sfratto del browser e un primo avvio diventavano
indistinguibili**. Chi riapriva dopo due settimane trovava due aziende inventate al posto delle
proprie, e nessun avviso. Toglieva l'allarme senza togliere il danno, che è il modo peggiore di
sbagliare.

**Scelta:** il primo avvio è una schermata con tre strade — parti da zero, importa un backup,
carica i dati dimostrativi — e il titolo dice il fatto («l'archivio di questo browser è vuoto»),
non «benvenuto», perché la stessa schermata la vede chi i dati li aveva.

**Dove sta la traccia della scelta, e perché lì.** «Archivio vuoto» vuol dire **nessuna azienda e
nessuna riga `settings`**: chi sceglie di partire da zero scrive quella riga, e da lì in poi
l'applicazione non ripropone la domanda. La traccia sta dentro l'archivio apposta. Una sentinella
in `localStorage` sarebbe stata più comoda e **sbagliata**: lo sfratto prende l'origine intera
([D27](00-decisioni-tecniche.md)), quindi una sentinella sopravvissuta al di fuori nasconderebbe
proprio la perdita che si vuole rendere visibile. Dentro, invece, sparisce insieme ai dati — ed è
quello che fa comparire la schermata.

### Ciò che non deve entrare nel file di backup non vive nelle tabelle Dexie

`exportAll()` esporta le tabelle, `settings` compresa: finché `orsApiKey` stava lì, il file che
l'utente scarica e passa a un collega la conteneva in chiaro. La chiave e la data dell'ultimo
backup vivono ora in `localStorage`, dietro il modulo tipizzato `src/lib/localValue.ts`.

**Il guadagno è l'esclusione per costruzione**, non una lista di campi da ricordare di saltare
quando si scrive un'esportazione. **Il guadagno che non c'è, e va detto:** non è più segreta di
prima — uno script della stessa origine legge `localStorage` come leggeva IndexedDB. Cambia dove
finisce quando l'archivio viene copiato, non chi la può leggere mentre l'applicazione gira.

Uno sfratto se la porta via insieme all'archivio, ed è coerente: senza archivio non c'è niente da
calcolare. L'esportazione e l'importazione lo dicono entrambe, invece di lasciarlo scoprire.

**La data dell'ultimo backup ha un motivo in più per stare fuori:** dentro l'archivio, ogni file
esportato conterrebbe la data del backup _precedente_, e ripristinandolo si tornerebbe indietro
anche su quella. È un fatto di questo browser, non della flotta. All'importazione si registra
invece la data scritta **dentro il file**, non «adesso»: dopo un ripristino l'ultimo backup è
quello che si è appena riletto.

### Nessuna `version(2)`, ma la riga già scritta va ripulita

Togliere `orsApiKey` dal tipo `Settings` non è una migrazione: quel campo non è indicizzato, e
Dexie conserva l'oggetto così com'è. La prima `version(2)` resta del blocco 4, con il suo elenco.

Ma per chi la chiave l'aveva già inserita, il campo sarebbe rimasto **scritto nella riga**, e
`exportAll()` avrebbe continuato a portarselo nel file: la promessa sarebbe stata falsa proprio per
chi aveva qualcosa da proteggere. `settingsRepo.takeLegacyOrsApiKey()` la legge, la travasa e la
toglie dalla riga, una volta sola. I backup più vecchi restano validi perché `z.object` scarta le
chiavi che non conosce — e la chiave che vi è scritta viene lasciata cadere invece di rientrare.

### Gli errori hanno un modulo solo, e i contatori tacciono apposta

La regola 3 della sezione _Asincronia_ di [regole-codice](../regole-codice.md) esisteva da prima ed
era disattesa: undici scritture partivano come `void repo.update(...)` senza un `.catch`, e a quota
esaurita l'utente digitava e non succedeva niente.

**Scelta:** `describeError` in `src/lib/errorMessage.ts` decide _che cosa_ dire ed è puro — quindi
collaudato, senza DOM; `showError` in `src/app/errors.ts` è l'unico posto che lo mostra. La
distinzione passa dal **nome** dell'errore e non dal suo testo: un `Error` semplice, in questo
progetto, ha già un messaggio in italiano rivolto all'utente, mentre `QuotaExceededError`,
`VersionError` e sorelle hanno messaggi da programmatore.

Un gestore di `unhandledrejection` raccoglie ciò che sfugge. Ne discende una conseguenza che va
scritta: da quel momento **ogni** promessa rifiutata diventa una notifica, quindi i contatori di
quota di `src/services/cache.ts` — che non interessano a nessuno — hanno dovuto dichiarare il
proprio silenzio con `bestEffort`. Un silenzio dichiarato non è un errore ingoiato.

### L'avvio ha delle fasi, e vivono fuori da React

`bootstrap()` attendeva tre operazioni sul database senza `try/catch`: se l'apertura falliva o
restava bloccata, non veniva renderizzato nulla, e l'`errorElement` del router non poteva coprirlo
perché il router non arrivava a montarsi.

**Scelta:** una fase in un valore fuori dall'albero (`src/app/startup/startupState.ts`), letta con
`useSyncExternalStore`. L'avvio comincia prima di React e deve poter parlare comunque. Le fasi sono
sette; due sono **terminali** — `outdated` e `failed` — perché da lì l'unica uscita è ricaricare, e
tornare indietro mostrerebbe dati che non si possono più salvare.

Ne fanno parte i due eventi Dexie che nessuno gestiva: `blocked`, che non fallisce e non si risolve
— **resta lì**, ed è il caso in cui la pagina bianca dura per sempre — e `versionchange`, dopo il
quale questa scheda non può più scrivere. E una sentinella di lentezza a otto secondi, perché un
blocco senza evento resterebbe comunque muto.

### Due letture non passano da `useLiveQuery`, ed è una conseguenza e non una svista

`useOrsApiKey()` e `useLastBackupAt()` stanno in `src/app/data.ts` come tutti gli altri hook di
lettura, ma usano `useSyncExternalStore`: la loro sorgente non è una query Dexie. La convenzione
che conta è **dove l'interfaccia va a leggere**, non con quale strumento.

### Il costo di una sessione, misurato — e le tre cose che lo riducono

Il committente ha chiesto perché queste sessioni siano così lunghe. La risposta è misurabile, e non
è quella che sembra.

| Voce                                                      | Token  | Quota |
| --------------------------------------------------------- | ------ | ----- |
| Workflow «verifica caselle» — 20 agenti, 711 chiamate     | 2,18 M | 47%   |
| Workflow «verifica spostamenti» — 16 agenti, 411 chiamate | 1,56 M | 34%   |
| `supervisor` e `critic`                                   | ~0,2 M | 4%    |
| Tutto il resto: lettura, scritture, misure nel browser    | ~0,7 M | 15%   |

**L'85% è il fan-out multiagente, non la lettura dei documenti.** Ed è il numero che conta, perché
la reazione istintiva — «i documenti sono troppo lunghi» — avrebbe portato a tagliare la cosa
sbagliata.

Tre scelte, in ordine di ritorno:

**1. Un fan-out si dimensiona sui file da aprire, non sull'ambizione.** Venti agenti per rileggere
diciassette file: otto bastavano, e il resto è stato avvio di agenti che si sono passati lo stesso
contesto. La regola sta in `CLAUDE.md` accanto alle soglie di revisione. **La controverifica però
non si taglia**, ed è l'eccezione dichiarata: ha respinto cinque ribaltamenti su nove e sei
spostamenti su otto. Tagliarla farebbe risparmiare token e tornare a un piano che mente.

**2. `CLAUDE.md` è il costo fisso più caro, perché si paga a ogni richiesta.** Era arrivato a 409
righe portandosi dentro il **racconto** delle misure — «119, 26 e 6 px», «1.691 € contro 989 €» —
che appartiene a questo file. Ora porta la regola e il numero che la rende azionabile, e il rimando
per chi vuole la storia. **Misurato: da 31 a 24 KB, circa 1.700 token in meno per richiesta.** Meno
della metà di quanto stimato prima di farlo, ed è scritto qui perché la prossima volta si parta dal
numero vero: la sezione grossa sono le _Regole grafiche_, che sono operative e non si comprimono
senza perdere ciò che serve mentre si scrive un componente.

**3. Questo file ha un indice.** Trentasei ADR in 2.320 righe: chi cercava D31 apriva tutto. Ora la
tabella in testa porta al punto, e non costa nessun rimando riscritto — le ancore sono le stesse che
il documento già usa al proprio interno.

**Quello che non si tocca, e va detto:** leggere il piano per intero è costato ~175.000 token, ed è
esattamente ciò che il blocco chiedeva. Non è uno spreco da correggere, è il prezzo di una rilettura
che si fa due volte in sette blocchi.

### Che cosa questa decisione non chiude

Disco rotto, computer rubato, e l'utente che svuota i dati del sito deliberatamente: per quelli
serve una copia altrove, e la domanda che la sblocca è ancora quella di
[D27](00-decisioni-tecniche.md). `persist()` è una richiesta e non una garanzia — **verificato sul
campo il 19 agosto: Chromium l'ha rifiutata al primo tentativo**, con 341 kB occupati su 4,9 GB
concessi — e `estimate()` resta un ordine di grandezza su cui non si costruiscono soglie di
comportamento.

---

## D29 — Accessibilità: il contrasto si misura nel contesto, il movimento si può rifiutare

Tre caselle dello [Step 01](01-fondamenta.md) chiuse insieme al blocco 2 bis, perché ogni schermata
nuova le eredita gratis se stanno qui e vanno recuperate una per una se arrivano dopo.

### I token di stato del tema chiaro non arrivavano al minimo, e non si vedeva

[D12](00-decisioni-tecniche.md) fa del colore l'unico canale che comunica lo stato: quel canale
deve essere leggibile, o la decisione si contraddice da sola. **Misurato** nel contesto in cui i
token finiscono davvero — testo di 13-15 px sopra la pastiglia `bg-X/12`, che è il fondo più scuro
su cui capitano — il tema chiaro stava sotto il 4,5:1 di WCAG AA su **22 misure su 60**:

| Token       | Prima     | Peggiore prima | Dopo      | Peggiore dopo |
| ----------- | --------- | -------------- | --------- | ------------- |
| `--success` | `#12885e` | 3,42:1         | `#0f704d` | 4,57:1        |
| `--warn`    | `#b06f00` | 3,17:1         | `#8b5700` | 4,56:1        |
| `--danger`  | `#d33b3b` | 3,55:1         | `#b82929` | 4,56:1        |

Tinta e saturazione restano quelle: è scesa la luminosità, fino al primo valore che passa. Il tema
scuro passava già ovunque e non è stato toccato. La misura si rifà leggendo i token **dal foglio di
stile**, quindi non esiste un secondo elenco di colori da tenere allineato a mano.

**Il bordo `border-X/25` resta sotto il 3:1, e non è una svista:** non è lui a comunicare lo stato —
lo fanno testo e fondo — e alzarlo trasformerebbe una pastiglia in un riquadro colorato.

### Il movimento si riduce per proprietà, non si spegne

Sotto `prefers-reduced-motion` resta la comparsa e sparisce lo spostamento: `.animate-in` diventa
una dissolvenza senza traslazione, e le transizioni si riducono **per proprietà** — restano colore,
opacità e ombra, sparisce `transform`.

**Non si spegne del tutto apposta.** Radix aspetta la fine dell'animazione prima di smontare un
elemento: un `animation: none` cambierebbe il modo in cui Radix decide, e le conseguenze di quel
meccanismo sono già scritte nelle _Regole grafiche_. Una durata breve non tocca quel patto.

I grafici non li governa il CSS: l'animazione di Recharts è una proprietà del componente, e il suo
valore predefinito — **1500 ms** — è sei volte il massimo ammesso dalle _Regole grafiche_. Ora è
impostata a 220 ms e si spegne sotto quella preferenza.

### Il salto al contenuto non usa la forma canonica, e il motivo è la verificabilità

`sr-only focus:not-sr-only` poggia sull'**ordine** con cui Tailwind emette due utility di pari
specificità: se un giorno l'ordine cambia, il collegamento resta invisibile anche a fuoco e nessun
errore lo segnala. La classe `.skip-link` in `src/index.css` poggia invece su `:focus`, che porta
una specificità in più e vince qualunque sia l'ordine.

La differenza conta perché quel comportamento **non si può misurare qui**: nel browser automatico
`document.hasFocus()` è falso e nessun elemento corrisponde a `:focus` — è la stessa famiglia di
trappole di [D13](00-decisioni-tecniche.md). Fra due strade equivalenti si prende quella che non ha
bisogno di essere verificata.

Al cambio di rotta il focus si sposta sul contenuto, ma **non al primo disegno**: spostarlo appena
aperta l'applicazione lascerebbe fuori dal percorso di tabulazione proprio il collegamento «Vai al
contenuto».

---

## D30 — Una riga non è un controllo, e l'iniziale in grassetto è un'eccezione dichiarata

Il `critic` del 19 agosto 2026 ha segnalato tre deviazioni dalle _Regole grafiche_ nei file di
navigazione: `h-9` dove la scala dei controlli dice 38 o 32 px, e `font-bold` dove i pesi ammessi
sono due. Erano in `Sidebar.tsx`, `SidebarNavItem.tsx`, `CompanySwitcher.tsx`, `CompanyCard.tsx` e
`TripPlannerHeader.tsx` — quindi un pattern, non una svista. Decise dal committente.

**Misurate prima di decidere**, perché i casi sembravano uno ed erano tre.

### Le righe restano a 36 px, e la regola si scrive

Le voci di navigazione, le voci di un menu a tendina e il selettore dell'azienda **non sono
controlli**: sono righe di un elenco. La distinzione non è una scappatoia per giustificare il codice
esistente, ed è quella che regge:

- **una riga si scorre con l'occhio**, e la sua densità è una funzionalità — è un gestionale, non una
  pagina di presentazione, e quattro voci di navigazione a 38 px invece di 36 aggiungono spazio dove
  serve informazione;
- **un controllo si centra col dito**, e la sua misura minima è un vincolo — 24 px con il mouse, 44
  sotto `touch:`, che è ciò per cui la scala `h-9.5`/`h-8` esiste.

Le righe di questo progetto sono comunque a 44 px sotto `touch:`, quindi la scelta non tocca la
raggiungibilità: `CompanySwitcher` porta `touch:min-h-11` sia sul trigger sia sulle voci.

**Scelta: nessun pixel cambia, la regola smette di essere implicita.** Il costo di allinearle era
reale e il guadagno nullo: due pixel su quattro file di navigazione non si vedono, ma la regola non
scritta sì — è stata segnalata come difetto da chi rivedeva, e sarebbe stata segnalata di nuovo.

### I quattro controlli del pianificatore invece si allineano

`TripPlannerHeader` forzava a `h-9` un `Input` di testo, un `Input` data e due `Select`: quelli sono
controlli veri, e lì la deviazione non era difendibile. **Misurato:** la barra è alta 56 px e li
contiene a 38 senza stringere niente, quindi la compattazione non comprava nulla.

La correzione non riscrive l'altezza a `h-9.5`: **toglie l'override**, così l'altezza arriva da
`CONTROL_CLASS`. È la differenza fra avere una scala e ripeterne i valori — chi ripete un valore lo
può ripetere sbagliato, chi non lo dichiara non può.

### L'iniziale dell'azienda resta in grassetto, e si dichiara

Il quadratino pieno con la prima lettera del nome — nel selettore, nel menu e nella scheda azienda —
è `font-bold` in tre misure diverse: 12, 13 e 17 px. È **un carattere solo, in negativo, dentro un
fondo pieno**: in `semibold` si assottiglia e il quadratino sembra vuoto.

**Scelta: eccezione dichiarata**, registrata in `CLAUDE.md` accanto alla scala dei pesi. Vale per
quel caso e per nessun altro; una seconda si registra qui, come già si fa per le due eccezioni sul
colore. La regola generale non si indebolisce: `font-medium` per etichette e voci attive,
`font-semibold` per i titoli, e un elenco chiuso di eccezioni con il loro motivo.

---

## D31 — La versione del file di backup non è la versione di Dexie, e la catena nasce prima di servire

Tre scelte del blocco 3, prese insieme perché rispondono alla stessa domanda da tre lati: **che
cosa significa, per questo progetto, che lo schema è cambiato.**

### I due numeri sono due, e da oggi divergono

**Scelta:** il blocco 3 porta la versione del **file** di backup da 1 a 2 e lascia **Dexie alla
`version(1)`**. `SCHEMA_VERSION` si chiama ora `BACKUP_SCHEMA_VERSION` e vive in
`src/db/backupUpgrades.ts`, non più in `db.ts`.

**Perché Dexie non si tocca.** `stores()` dichiara gli **indici**, non i campi: una riga che
guadagna una proprietà non indicizzata non dà a Dexie niente da migrare. I quattro campi aperti qui
— `demandPallets`, `timeWindow` e `priority` su `stops`, `capacityPallets` su `vehicles` — sono
tutti opzionali e nessuno è indicizzato. Dichiarare una `version(2)` per loro non sarebbe
prudenza: farebbe partire una transazione di cambio versione in **ogni browser esistente**, e gli
ascoltatori `blocked` e `versionchange` aggiunti dal blocco 2 bis la renderebbero pure visibile
all'utente — per zero lavoro reale. La prima `version(2)` vera resta quella del blocco 4, con le
due tabelle della manutenzione, e il suo elenco in
[02-modello-dati.md](02-modello-dati.md) **non è stato anticipato**.

**Perché il file invece sì.** Il numero sul file non dice «gli indici sono cambiati», dice **che
cosa deve sapere un lettore per interpretarlo**. La forma è cambiata, e il numero serve a chi la
legge fra sei mesi.

**La conseguenza va scritta perché è quella che si sbaglia:** dopo il blocco 3 i due numeri sono
diversi — Dexie 1, file 2 — e resteranno diversi. Riallinearli **sembra** una correzione e non lo
è: sono due grandezze distinte che fino a ieri avevano lo stesso valore per caso. Il rinominare
`SCHEMA_VERSION` in `BACKUP_SCHEMA_VERSION` serve esattamente a togliere l'equivoco dal nome.

### Lo step v1→v2 non fa niente, ed è dichiarato

**Scelta:** la catena è un registro di funzioni pure indicizzate per la versione **di partenza**, e
il passo 1→2 esiste pur essendo l'identità. Un buco nel registro **solleva**, e un test verifica che
ogni intero da 1 alla versione corrente abbia il proprio passo.

**Perché non lasciarlo fuori.** Senza uno step dichiarato la catena non distinguerebbe mai
«versione conosciuta e già a posto» da «versione di cui non so nulla»: il primo file davvero da
recuperare passerebbe oltre senza essere toccato e verrebbe respinto dalla validazione con il
messaggio generico — cioè con l'unico messaggio che non aiuta chi ha in mano l'unica copia dei
propri dati. Il passo che non fa niente è la forma in cui quella distinzione diventa collaudabile
**oggi**, su un file vero, invece che nel blocco 4 nel momento in cui serve.

**Il passo non inventa valori, e nemmeno quello è ovvio.** I quattro campi sono opzionali: scrivere
un predefinito nel file di qualcuno significherebbe mettergli in archivio un dato che non ha mai
inserito — e per la priorità, per giunta, un valore che il modello rappresenta con l'assenza del
campo.

**Dove entra, ed è l'unico punto che conta.** In `readValidatedBackup`, **prima** di
`backupFileSchema.safeParse`. `backupDataSchema` ha le tabelle come chiavi obbligatorie: applicare
l'innalzamento dopo la validazione vorrebbe dire respingere il file prima di poterlo recuperare. Il
controllo «file troppo nuovo» si è spostato da `importAll` al modulo puro, così tutta la logica di
versione sta in un posto solo e si collauda senza aprire un database.

**Il campione congelato.** `src/db/backup-v1.fixture.json` è un file di backup nella forma che
l'esportazione produceva **prima** del blocco 3. Va catturato adesso e non dopo: è la forma in
circolazione oggi, e dal blocco 4 in poi nessuno saprebbe più riprodurla a memoria.

### La finestra oraria è un orario del giorno, e «normale» è l'assenza del campo

**Scelta:** `TimeWindow { fromMinutes, toMinutes }`, interi da 0 a 1440, con `from <= to`.

**Perché non un istante ISO.** Una tappa non ha una data propria — ce l'ha il viaggio — e un
istante scritto sulla tappa duplicherebbe quella data **potendo contraddirla**. Una finestra è
«dalle 8 alle 12», un orario del giorno e non un momento nel tempo.

**Perché i minuti e non i secondi**, che sono l'unità di base dichiarata per il tempo: `Stop` usa
già `serviceMinutes`, l'unità sta nel nome come in tutto il progetto, e `clock()` di
`src/lib/format.ts` — che esisteva dal blocco 1 **senza un solo chiamante** — è esattamente il
verso della lettura. La regola delle unità riguarda le grandezze convertibili; qui la conversione
avviene comunque solo in visualizzazione, e ora anche in ingresso, con `parseClock`.

**Due limiti dichiarati, e il secondo è arrivato da una domanda del `critic`.** Una finestra a
cavallo della mezzanotte non si modella: il giorno arriva a 1440, che è la mezzanotte successiva. E
una finestra di **ampiezza zero** — «08:00–08:00» — **è ammessa**, perché non è un intervallo
degenere da respingere ma un **appuntamento**, che nella distribuzione esiste eccome. Regge perché
lo [Step 07](07-ottimizzazione-vrp.md) tratta le finestre come **vincoli morbidi con penalità** e non
come rifiuti: sotto quel modello «alle 8 in punto» degrada in «il più vicino possibile alle 8», che
è ciò che chi l'ha scritta intende. Vietarla costringerebbe a scrivere 08:00–08:01 per dire la
stessa cosa. Se un domani le finestre diventassero vincoli rigidi, questa è la riga da rileggere.

**`priority` si salva solo quando non è normale.** L'assenza del campo **è** la priorità normale, e
non esiste un secondo modo di dirlo. Se le rappresentazioni fossero due — assente e `'normal'` —
ogni lettore dovrebbe ricordarsi di trattarle uguali, e il primo che se ne dimentica non se ne
accorge. Ne segue che una cancellazione si scrive con `undefined` **esplicito**: `Table.update` di
Dexie scorre le chiavi dell'oggetto che riceve e tratta `undefined` come cancellazione, mentre una
chiave omessa non è un'istruzione e lascerebbe in archivio il valore precedente. Verificato nel
browser su righe vere, non dedotto dalla documentazione.

**Un conteggio di bancali non viola S1**, come già dichiarato in [D24](#d24--il-carico-i-bancali-si-contano-il-ritiro-no):
è un'unità di conteggio, non una misura convertibile. Per la stessa ragione è intero.

---

## D32 — Il blocco 4: le decisioni che si prendono scrivendo il codice, e non prima

Cinque scelte del blocco 4. Le prime quattro lo [Step 17](17-manutenzioni-scadenze.md) le lasciava
esplicitamente «da decidere scrivendo il codice»: sono di dominio, non di implementazione, perché
cambiano la data e i numeri che l'utente si ritrova in archivio. La quinta è una domanda posta al
committente prima di cominciare.

### La cadenza si conta dalla scadenza vecchia, non dal giorno in cui si chiude

**Scelta:** chiudendo una scadenza ricorrente a tempo, la data nuova si ottiene sommando la cadenza
alla **scadenza precedente**. Se il risultato cade ancora nel passato, si aggiunge un'altra cadenza
finché supera il giorno della chiusura.

**Perché.** Un bollo scaduto il 10 marzo e pagato il 25 scade comunque il 10 marzo dell'anno dopo:
la cadenza descrive **il documento**, non il gesto di chi lo rinnova. Contare dalla chiusura
sposterebbe la ricorrenza in avanti a ogni ritardo, e nel giro di qualche anno la revisione di marzo
cadrebbe a settembre senza che nessuno l'abbia deciso.

**Il recupero non è un dettaglio.** Su una revisione dimenticata da diciotto mesi con cadenza dodici,
la prima regola da sola produrrebbe una data **ancora nel passato**: una scadenza appena chiusa che
nasce già scaduta. È raro e va scritto, non lasciato all'intuito di chi legge.

Il calcolo sta in `src/features/maintenance/nextDue.ts`, puro e collaudato, e comprende un caso che
`Date` sbaglia da solo: il 31 gennaio più un mese non è il 3 marzo. `setUTCMonth` normalizza in
silenzio il 31 febbraio, e l'errore si porta dietro a ogni rinnovo successivo.

### Per le persone la data nuova non si calcola affatto

**Scelta:** su una scadenza intestata a una persona il campo «prossima scadenza» nasce **vuoto** e va
compilato. La cadenza resta come testo d'aiuto, mai come valore precompilato.

**Perché.** Una patente rinnovata ha la data che c'è scritta sopra: il rinnovo vale cinque anni o tre
a seconda dell'età, e la motorizzazione decide senza consultare questo codice. Un valore precompilato
sarebbe corretto abbastanza spesso da essere accettato senza guardare, e sbagliato abbastanza spesso
da mettere in archivio una data che nessun documento porta.

**I chilometri invece si contano da adesso, non dalla scadenza vecchia**, ed è l'asimmetria che
sembra un'incoerenza: un tagliando fatto a 212.000 km su una scadenza che diceva 210.000 torna fra
30.000 km da dove il mezzo è **davvero**. L'usura non recupera il ritardo; un adempimento sì, perché
ha un calendario suo.

### `VehicleRoute.legs` entra ora, il motivo del ripiego no

**Decisione del committente, 19 agosto 2026**, posta come domanda prima di scrivere la migrazione.

**Scelta:** `legs` entra nel modello e `routeRepo.save` lo scrive. Il motivo del ripiego resta fuori.

**La premessa del piano era sbagliata e va corretta**, perché è quella che avrebbe deciso male: lo
[Step 06](06-pianificazione-percorso.md) diceva che farli dopo «costa una migrazione dedicata». Non è
vero — nessuno dei due sarebbe indicizzato e nessuno dei due è obbligatorio, quindi per
[D31](#d31--la-versione-del-file-di-backup-non-è-la-versione-di-dexie-e-la-catena-nasce-prima-di-servire)
non richiedono né una `version()` di Dexie né un passo nella catena del backup, né oggi né fra un
mese.

**Il motivo vero è un altro, ed è migliore:** `calculateRoute` le tratte le **calcola già**, in
entrambi i rami — reale e di ripiego — e `routeRepo.save` non aveva dove metterle. Ogni percorso
salvato le perdeva, e riottenerle costa una chiamata di rete a quota limitata. È attrito di dati, non
costo di migrazione.

**E i due campi non sono simmetrici**, che è la parte che decide. `legs` ha un produttore che esiste
già: nasce pieno. Il motivo del ripiego non ne ha nessuno finché `calculateRoute` non distingue le
proprie cause — che è una casella aperta dello Step 06 — quindi nascerebbe vuoto e resterebbe vuoto,
cioè sarebbe esattamente l'errore che [D16](#d16) ha appena finito di togliere con `Company.color`.

**`legs` è l'unico campo del modello scritto prima di essere letto**, e lo si dichiara qui invece di
lasciarlo scoprire: il consumatore è il riepilogo per tratta dello Step 06. La differenza con
`Company.color` è che lì mancava anche chi lo scrivesse.

### Si filtra dove una cosa si sceglie, non dove si conta

**Scelta:** gli hook che leggono anagrafiche archiviabili nascondono gli archiviati per impostazione
predefinita; **i percorsi che fanno i conti chiedono esplicitamente di includerli.**

**Non è una regola di stile: è un difetto misurato.** Con i report lasciati al valore predefinito,
archiviare un mezzo toglieva **4.585 € e 6.808 km** da otto mesi di consuntivo già chiuso — mentre la
conferma prometteva che i totali passati non sarebbero cambiati. `summarizeTrip` senza il mezzo prende
il ramo `emptyCost()`, che è zero su **ogni** campo, distanza e durata comprese: cioè esattamente il
difetto che [D26](#d26--non-si-cancella-ciò-che-lo-storico-cita-si-archivia) esiste per togliere,
rientrato dalla finestra insieme alla soluzione.

Filtrano: l'elenco della flotta, la rubrica, il menu che assegna un mezzo a un viaggio.
Non filtrano: i report, i riepiloghi dei viaggi, il registro, il pianificatore che **legge** il mezzo
già assegnato, e il conteggio mostrato prima di cancellare un'azienda.

**Il menu di scelta ha un caso proprio**, e sbagliarlo è peggio che non filtrare: **il valore già
selezionato resta dentro anche se archiviato.** Se sparisse, il `<select>` non troverebbe la propria
opzione, cadrebbe sul valore vuoto, e il primo salvataggio successivo scriverebbe quel nulla in
archivio — cancellando in silenzio un'assegnazione che nessuno voleva togliere. La regola vive in
`src/lib/archivable.ts` e non dentro il componente che ne ha avuto bisogno per primo, perché il caso
torna identico su luoghi e sedi.

### L'odometro resta in chilometri, ed è un'eccezione dichiarata

**Scelta:** `dueOdometerKm` e `odometerKm` sulle due tabelle nuove continuano in chilometri, come
`Vehicle.odometerKm` fa da sempre.

**Perché si registra adesso.** La regola delle unità di base vuole i metri, e finora la deroga viveva
su un campo solo senza che nessuno l'avesse decisa. Il blocco 4 la estende a due tabelle, quindi o si
dichiara o diventa un'abitudine. **Un odometro non è una distanza percorsa**: è la lettura di uno
strumento che il cruscotto mostra in chilometri, e che una persona ricopia guardandolo. Scriverlo in
metri vorrebbe dire moltiplicare per mille un numero letto, per riconvertirlo in ogni schermata —
inventando tre cifre di precisione che lo strumento non ha. L'unità sta nel nome, come ovunque nel
progetto.

Le distanze **calcolate** — `distanceM`, `RouteLeg.distanceM` — restano in metri, e la distinzione è
quella: si converte ciò che si misura, non ciò che si legge da un quadrante.

---

## D33 — Il blocco 5: un prezzo ha una data, un'azienda ha i suoi costi, e «ibrido» non è un carburante

Cinque scelte del blocco 5. Le prime tre rispondono alla stessa domanda da tre lati — **che cosa
rende vero un costo già consuntivato** — la quarta è di modello, la quinta è una domanda posta al
committente prima di cominciare.

### Il prezzo del carburante ha una data, e il ripiego è la parte che va conosciuta

**Scelta:** i prezzi diventano la tabella `fuelPrices`, una riga per (azienda, carburante, giorno di
validità), e `computeCost` riceve **la data del viaggio**. Il prezzo si sceglie con `priceAt` di
`src/services/fuelPrices.ts`, con tre regole in quest'ordine:

1. la voce più recente fra quelle che **precedono** la data;
2. se nessuna la precede, **la voce più vecchia che si conosce**;
3. se quel carburante non ha nemmeno una voce, **zero**.

**Perché.** Fino a ieri un viaggio di marzo si valorizzava al prezzo di oggi: un rincaro alla pompa
riscriveva all'indietro mesi di consuntivo già chiuso, e le serie mensili dei report — che esistono
per confrontare marzo con giugno — confrontavano due volte lo stesso prezzo. È lo stesso difetto che
[D26](#d26--non-si-cancella-ciò-che-lo-storico-cita-si-archivia) ha tolto sui mezzi archiviati, in
un'altra forma: numeri già mostrati che cambiano da soli, senza che nessuno lo segnali.

**La regola 2 è quella che si sbaglia, ed è la risposta a «dove sta il prezzo di un viaggio che lo
storico non copre».** Le due alternative sono peggiori entrambe: il prezzo di **oggi** è esattamente
il difetto da togliere, e **zero** farebbe crollare in silenzio un costo già consuntivato. Il prezzo
più vecchio conosciuto è il più vicino nel tempo fra quelli che qualcuno ha davvero scritto.

**E non è un caso limite: è la strada normale il giorno della migrazione.** I prezzi migrati nascono
datati al **giorno in cui la migrazione gira**, quindi ogni viaggio in archivio è anteriore e cade
sulla regola 2 — ottenendo **esattamente il valore con cui era già valorizzato**. È così che questo
blocco cambia il modo di calcolare senza cambiare un solo numero già mostrato. La strada alternativa
— una data sentinella nel 1970 — dava lo stesso risultato scrivendo in archivio un giorno che non è
mai esistito per nessuno, e lasciando la regola 2 come codice che nessuno esercita.

**Misurato, non dedotto.** Prima e dopo la migrazione, sugli stessi otto mesi di dati dimostrativi:
azienda 1 **60.218 €** su 40 viaggi, azienda 2 **59.259 €** su 50 viaggi, cinque righe di confronto
fra mezzi e otto righe di tappe — **identiche al centesimo**. Poi, aggiungendo un prezzo del gasolio
a 1,20 € valido dal 1° gennaio, il totale è sceso a **53.579 €** ed è **tornato a 60.218 €**
togliendolo. La funzionalità si vede, e non si vede quando non deve.

**Il limite dichiarato:** un prezzo si aggiunge, non si corregge. L'unico caso in cui una riga si
sovrascrive è **lo stesso giorno**, perché chi ricorregge un numero appena inserito sta rimediando a
una battitura. A parità di giorno vince la voce con il `createdAt` più recente — **su entrambi i
rami**, quello in vigore e il ripiego: se valesse solo sul primo, correggere il prezzo più antico
dello storico non cambierebbe niente per i viaggi che quel prezzo lo prendono dal ripiego, cioè
proprio per quelli a cui la correzione serviva. `priceAt` **chiama** `priceInForce` invece di avere
un ciclo proprio, così le due non possono divergere.

**Togliere un prezzo si conferma**, ed è l'unica cancellazione dell'applicazione che riscrive numeri
del passato: senza quella voce `priceAt` ne sceglie un'altra per le stesse date, e i totali dei mesi
che copriva si spostano. Lasciarlo accadere da un'icona di cestino sarebbe la beffa, in un blocco che
esiste per impedire ai costi di cambiare in silenzio.

### `Settings` si spezza: ciò che cambia cambiando azienda non è globale

**Scelta:** `Settings` resta una riga sola con `currency`, `theme` e `activeCompanyId`. I prezzi dei
carburanti diventano `fuelPrices`, e le tre tariffe operative — `avoidTolls`, `tollPerKm`,
`defaultDriverCostPerHour` — la tabella `companySettings`, con `companyId` come **chiave primaria**.

**Perché ora.** Era nell'elenco «che cosa NON entra» dello [Step 02](02-modello-dati.md), rimandato
qui con il motivo scritto: due aziende condividevano un solo prezzo del gasolio, e la seconda a
salvare sovrascriveva la prima senza dirlo. Non era un dettaglio prima e diventa un errore adesso,
perché da oggi quel prezzo ha una data e vale all'indietro su mesi di consuntivo.

**Il criterio, da applicare prima di aggiungere un campo a `Settings`:** se cambiando azienda la
risposta cambia, non appartiene a quella riga. Il tema è di chi guarda lo schermo; il prezzo del
gasolio è di chi lo compra.

**Una riga che manca non è un errore.** `companySettingsRepo.get` fonde con i predefiniti come fa
già `settingsRepo.get`: un backup di un archivio più vecchio, o un'azienda nata da un percorso che
non passa dal repository, non devono lasciare l'applicazione con un costo dell'autista a zero.
`companyRepo.create` scrive azienda, prezzi e tariffe **in una transazione sola**, e il seme dei dati
dimostrativi fa lo stesso: la promessa «un'azienda nasce con i propri prezzi» va mantenuta due volte
o non è mantenuta.

### «Ibrido» non è un carburante: nasce `Powertrain`

**Scelta:** `FuelType` **non cresce**. Resta l'elenco di ciò che si compra — gasolio, benzina, GPL,
metano, corrente — cioè di ciò che ha un prezzo. Come il mezzo si muove lo dice un tipo nuovo:
`Powertrain = 'combustion' | 'hybrid' | 'plugin_hybrid' | 'electric'`.

**Perché, ed è il punto che lo Step 08 aveva già scritto.** Un ibrido non si rifornisce di ibrido:
brucia gasolio o benzina, e un plug-in prende anche corrente. Metterlo fra i carburanti vorrebbe dire
chiedere «il prezzo dell'ibrido» in una tabella di prezzi, cioè inventare un numero che non esiste —
e da lì produrre costi sbagliati **in silenzio**, che per un'applicazione che serve a calcolare i
costi è il peggior modo di sbagliare.

**L'ibrido semplice non ha campi propri, e non è una svista:** non si ricarica dalla rete, quindi
tutta la sua energia viene dal carburante e il recupero in frenata sta già dentro un
`consumptionKmPerL` migliore. Per il calcolo è un termico. **Il plug-in è l'unico caso a due
tratti**, e ha `consumptionKwhPer100Km` ed `electricRangeKm`: fino all'autonomia si paga la corrente,
oltre il carburante, e la CO₂ esce solo dai chilometri termici.

**L'ipotesi che rende possibile il calcolo va conosciuta: il mezzo parte carico a ogni percorso.**
L'autonomia si applica una volta per riga di `VehicleRoute`, non una volta al giorno, perché la
ricarica avviene alla sede fra un giro e l'altro. Modellare lo stato di carica sarebbe un'altra cosa.

**`CostBreakdown.fuelLiters` significa da oggi solo litri**, e guadagna accanto `energyKwh`. Fino a
ieri conteneva i kWh di un mezzo elettrico — un mezzo aveva una fonte sola e il numero non poteva
essere ambiguo. Con due fonti nello stesso viaggio, un campo che cambia unità a seconda del mezzo
sarebbe un litro sommato a un kilowattora. Il **costo** invece resta una voce sola, `fuelCost`:
spezzarlo obbligherebbe ogni lettore dei report a ricordarsi di sommarne due.

**`consumptionKwhPer100Km` ed `electricRangeKm` sono deroghe a S1 come l'odometro di
[D32](#d32--il-blocco-4-le-decisioni-che-si-prendono-scrivendo-il-codice-e-non-prima)**: sono
letture di uno strumento e di una scheda tecnica, non distanze calcolate. L'unità sta nel nome.

### L'ottimizzatore smette di avere una formula propria

**Scelta:** `costPerKm` di `src/services/optimizer.ts` chiama `computeCost` su una distanza di
confronto dichiarata di **100 km**, e ne somma carburante, usura e pedaggio.

**Perché.** Era il rilievo dello [Step 08](08-costi-carburante.md): due formule per lo stesso costo
significavano assegnare le tappe a un numero e rendicontarle a un altro. **Costo fisso e costo
dell'autista restano fuori, e non è un cambiamento**: il fisso è per viaggio e non per chilometro,
l'autista si paga a tempo e a quel punto il tempo non esiste ancora. Erano esclusi anche prima, quindi
per ogni mezzo non plug-in il numero è identico a quello di ieri.

**I 100 km servono solo al plug-in**, ed è il motivo per cui sono dichiarati invece che scelti: per
ogni altra motorizzazione il costo di un chilometro non dipende da quanti se ne fanno. Misurato su un
chilometro solo, un plug-in sembrerebbe il mezzo più economico della flotta e vincerebbe **ogni**
confronto, per un motivo che sulla strada non esiste.

### `costPerKmExtra` non si sostituisce: gli si affianca

**Decisione del committente, 19 agosto 2026**, posta come domanda prima di scrivere il codice — è la
ragione per cui lo [Step 17](17-manutenzioni-scadenze.md) precede questo blocco
([D21](#d21--la-manutenzione-entra-prima-del-modello-dei-costi)).

**Scelta:** `Vehicle.costPerKmExtra` resta il valore scritto a mano che entra in `computeCost`.
Accanto compare un indicatore ricavato dalle spese vere del registro, con il periodo e i chilometri
su cui è calcolato. **Entrano tutte le voci intestate al mezzo**, comprese assicurazione, bollo e
revisione; patenti, CQC e voci dell'azienda no.

**Perché non sostituirlo.** Un mezzo con le spese registrate a metà risulterebbe **più economico** di
uno per cui nessuno ha registrato niente: un errore che si presenta come una precisione, e che
nessuna schermata distingue da un dato vero. Nella forma scelta, invece, chi vede uno scarto decide
se correggere il campo — e nessun numero già mostrato cambia da solo.

**Il limite che ne consegue è dichiarato:** con le spese a calendario dentro il conto, un mezzo fermo
per metà del periodo mostra un €/km alto perché bollo e assicurazione sono corsi lo stesso. È il
motivo per cui la finestra e il numero di voci si mostrano **accanto** al risultato invece di
lasciarlo solo: un €/km senza il periodo su cui è calcolato non si legge.

**La finestra è lo storico dei viaggi del mezzo**, dal primo all'ultimo, e non un intervallo scelto a
tavolino: i chilometri li conosciamo solo attraverso i viaggi registrati, e prendere le spese di un
periodo più largo gonfierebbe il numeratore lasciando fermo il denominatore.

### Un difetto trovato misurando, e non leggendo

Portando un plug-in a «Termica» dal form del mezzo, i due campi elettrici **restavano scritti in
archivio**: `react-hook-form` conserva il valore di un controllo smontato, e il salvataggio riscriveva
l'autonomia elettrica di un camion a gasolio. Non cambiava nessun costo — `computeCost` li legge solo
dove servono — ma era un dato che diceva una cosa falsa sul mezzo, e che il primo lettore futuro
avrebbe preso per buono. Ora li cancella la **motorizzazione**, non il fatto che il campo sia vuoto.
Nella stessa misura è emerso che `Number(null)` vale zero: un campo facoltativo mai toccato arrivava
a `setValueAs` come `null` e diventava uno zero, cioè «questo mezzo ha zero posti a pavimento». Il
perché sta in `src/features/vehicles/blankableNumber.ts`.

---

## D34 — Il blocco 6: assegnare costa quanto costa davvero, e una ripartizione non scade, si riverifica

Le scelte del blocco 6, quello in cui `assignStopsToVehicles` smette di essere codice morto. Le
prime due rispondono alla stessa domanda da due lati — **qual è il numero che l'ottimizzatore
minimizza** — e nascono entrambe da una misura nel browser, non da una lettura del codice.

### La funzione obiettivo è il costo **intero**, non il €/km

**Scelta:** la tappa va sul mezzo dove costa meno, e «meno» è la differenza fra il costo del giro
**con** quella tappa e il costo del giro **senza**. Passa da `computeCost`, quindi contiene
carburante, usura, pedaggi, ore dell'autista e — quando il mezzo era fermo — il **costo fisso della
partenza**.

**Perché, ed è stato misurato.** La prima versione moltiplicava i metri aggiunti per il `costPerKm`
del mezzo: un numero in euro, quindi sembrava già la cosa giusta. Sei tappe su tre mezzi costavano
**1.691 € contro i 989 €** dell'assegnazione manuale, e il risultato a schermo sembrava comunque
ragionevole. Il motivo è dichiarato in [D33](#d33--il-blocco-5-un-prezzo-ha-una-data-unazienda-ha-i-suoi-costi-e-ibrido-non-è-un-carburante):
`costPerKm` **lascia fuori il costo fisso e il costo dell'autista**, ed è giusto che lo faccia —
serve a confrontare due mezzi sulla stessa strada. Ma sono esattamente le due voci che si pagano
**una volta per mezzo impiegato**: con quelle fuori dal conto, aprire un giro nuovo sembrava gratis.

Il `costPerKm` resta quello che è sempre stato, e la schermata lo usa per **mostrare** quanto costa
un mezzo. Il criterio da ricordare: **un numero al chilometro non sa dire se conviene mandare un
secondo camion.**

### L'euristica di costruzione è miope, e il rimedio è una passata di miglioramento

**Scelta:** dopo la costruzione, un passaggio di **relocate fra i giri** sposta una tappa da un
mezzo all'altro finché il totale scende. È una delle caselle di [D05](#d05--ottimizzazione-multi-mezzo),
e non è un lusso.

**Perché.** Una costruzione greedy decide la prima tappa quando non sa ancora niente, e tutte le
altre ereditano quella decisione. Misurato sullo stesso viaggio: la ripartizione costruita costava
**2.199 €**; spostando **una** tappa a mano scendeva a **1.749 €**, cioè il 20% se n'era andato
nella prima riga. Con la passata di miglioramento l'algoritmo trova da solo i 1.749 €, e il
confronto con l'assegnazione di partenza — 2.364,80 € — diventa quello che la definizione di
completato dello [Step 07](07-ottimizzazione-vrp.md) chiede.

**La conseguenza che sorprende va detta: la ripartizione più economica usa spesso _meno_ mezzi di
quelli inclusi.** Due giri costano due volte la strada e due volte la partenza, quindi un mezzo si
apre solo quando il carico o la geografia lo impongono. Sembra che non abbia ripartito niente, ed è
invece la risposta giusta — **con un limite dichiarato**: la durata massima del turno non è ancora
un vincolo, ed è la ragione vera per cui un capo-piazzale a volte divide comunque.

### Un'assegnazione non ha un `isStale`: si riverifica

**Scelta:** nessun contrassegno «da rifare». I vincoli si ricalcolano contro le tappe di adesso, a
ogni lettura — `checkAssignment` di `src/services/assignmentCheck.ts`.

**Perché non è la stessa cosa del percorso.** `VehicleRoute` è un oggetto calcolato che porta con sé
**la fotografia** degli `stopIds` con cui è stato calcolato: `isStale` confronta due elenchi. Una
ripartizione no — vive sulle tappe stesse, dentro `assignedVehicleId`, e non esiste nessuna
fotografia da confrontare. Ricalcolare costa una passata su una decina di righe, e intercetta anche
il caso che un contrassegno **non vedrebbe**: un carico modificato senza toccare l'assegnazione.
Misurato nel browser — portando una tappa da 3.680 a 5.000 kg, il mezzo passa a «12.740 di 12.000 kg,
oltre la capacità: peso» senza che nessuno abbia toccato la ripartizione.

### `assignedVehicleId` assente vuol dire due cose, e il sottinteso si può spegnere

**Scelta:** su un viaggio con **un solo mezzo** l'assenza significa «quel mezzo»; con **più mezzi**
significa «non ancora assegnata». La regola sta in un posto solo, `effectiveVehicleId`.

**Perché serve la prima metà:** il pianificatore non ha mai scritto quel campo, quindi **ogni
viaggio già in archivio** ha tappe senza mezzo. Senza il sottinteso risulterebbero tutte scoperte, e
il confronto prima/dopo partirebbe da zero tappe assegnate.

**Perché serve poterlo spegnere:** dentro la bozza della schermata di ripartizione «nessun mezzo» è
una scelta che l'utente ha appena fatto, e interpretarla come «l'unico mezzo incluso» rimetterebbe
sul camion la tappa che ha appena tolto. `GroupOptions.implicitSingleVehicle` è l'unico posto che lo
spegne.

**Il limite dichiarato:** su un viaggio a un mezzo solo «non assegnata» non è davvero uno stato —
non c'è nessun altro posto dove la tappa possa stare. Se non ci sta, a dirlo è la riverifica, con il
motivo giusto: peso, volume, posti a pavimento o tipologia.

### I mezzi si distinguono per **lettera e peso del tratto**, non per colore

**Scelta:** il segnaposto porta la lettera del mezzo davanti al numero della tappa — «A1», «B2» — e
il giro che non si sta guardando si **attenua** invece di cambiare tinta.

**Perché è una deroga alla casella e non a D12.** Lo [Step 07](07-ottimizzazione-vrp.md) chiedeva
«un colore per mezzo su mappa», e [D12](#d12--identità-visiva-monocromatica) riserva il colore agli
stati: con quattro mezzi servirebbero quattro tinte che non dicono in che stato si trovi nessuno. La
lettera si legge anche in bianco e nero, regge a qualunque numero di mezzi, e non chiede all'occhio
di trasportare una tonalità da una parte all'altra dello schermo. **Il tratteggio non si poteva
riusare**: dice già «percorso stimato», e riusarlo gli avrebbe fatto dire due cose insieme.

### Il blocco di una tappa vive nella bozza, non in archivio

**Scelta:** spostare una tappa a mano la **blocca** per il calcolo successivo, e il blocco esiste
solo finché la finestra è aperta.

**Perché i due gesti sono uno solo:** dire «questa va sul furgone» e vedersela riportare altrove dal
ricalcolo è il modo più rapido di far perdere fiducia allo strumento. **Perché non in archivio:**
sarebbe un campo nuovo che vincolerebbe in silenzio ogni ripartizione futura, e l'assegnazione
accettata è già il documento di ciò che si è deciso.

**Spostare a mano non rimescola le altre tappe**, e non è una scorciatoia: se lo facesse, chi ne
sposta una si vedrebbe cambiare metà schermata sotto le mani. A ricalcolarsi subito sono i numeri —
carichi, chilometri, euro — che sono ciò che serve per capire se lo spostamento conviene.

### Che cosa il blocco 6 **non** ha fatto, con il numero che lo giustifica

**Il Web Worker di D05 non c'è, e la misura dice perché:** 100 tappe su 10 mezzi si ripartiscono in
**8 ms**. Un calcolo da 8 ms non blocca nessuna interfaccia, e la segnalazione di avanzamento con la
possibilità di interrompere — l'altra casella — sarebbe una barra di caricamento per qualcosa che
finisce prima di essere disegnata. Restano aperte entrambe, e il giorno in cui le tappe fossero
mille il numero da rimisurare è quello.

**La matrice distanze del servizio esterno non c'è**: si usa la stima locale in linea d'aria
maggiorata, che non consuma quota. Con venti tappe una matrice vera costerebbe quattrocento voci per
decidere un ordine che poi viene comunque confermato da **una** chiamata di itinerario.

**Clarke-Wright non è l'algoritmo implementato.** La costruzione è per **inserimento più economico**,
che è la forma naturale quando il criterio è il costo marginale di una flotta eterogenea: savings
nasce per minimizzare distanze con mezzi tutti uguali. La casella resta aperta invece che rientrata,
perché confrontare le due costruzioni sugli stessi casi è un lavoro che si può ancora fare.

**Finestre orarie e durata del turno non sono vincoli**, e la schermata lo **dichiara** dove si
scelgono i mezzi. Tacere avrebbe fatto leggere il silenzio come «rispettate».

### Due difetti trovati misurando, e non leggendo

**I carichi dei dati dimostrativi non stavano nel mezzo che li portava.** Il seme generava
100-1900 kg per tappa qualunque fosse il mezzo, quindi un viaggio caricava **3.660 kg su un furgone
da 1.400**: una ripartizione che i vincoli li rispetta ne usciva più cara di quella «manuale», e
sembrava un difetto suo. Ora ogni tappa prende una quota della capacità del mezzo. **Il file di
backup non c'entra e nessuna migrazione è coinvolta** — cambiano solo i dati che il seme inventa — ma
i numeri dimostrativi citati nelle misure dei blocchi precedenti si riferiscono al **campione
vecchio** e non si riproducono più uguali.

**Il confronto prima/dopo dichiara quando il «prima» non è confrontabile.** Un'assegnazione che
sfonda le capacità ha un costo che non si può mettere accanto a uno vero: la ripartizione automatica
rispetta i vincoli e contro un giro impossibile risulta quasi sempre più cara. Senza quella riga
sembrerebbe aver peggiorato le cose invece di aver reso il viaggio fattibile.

**E il peso, dentro una barra di capacità, si legge in chilogrammi.** `weight()` mostra 1.350 kg
come «1,4 t» esattamente come 1.400: nella scheda di un mezzo è la lettura giusta, in una barra che
serve a vedere il **margine** sono due cose opposte. È l'unico posto del progetto dove l'helper più
leggibile è quello sbagliato.

---

## D35 — Il blocco 6 bis: due pannelli non ci stanno insieme, e un bersaglio toccabile può nascondere un difetto

Le scelte dello [Step 16B](16-tablet-e-mobile.md), cioè del pianificatore su schermo stretto. Come
per D34, nascono da misure fatte nel browser: qui la misura ha corretto **due voci del censimento**
e ne ha trovate altre che nessuno aveva scritto.

### Sotto `desktop` si vede un pannello per volta, e la soglia non è `tablet`

**Scelta:** sotto i 1024 px il pianificatore mostra **l'elenco oppure la mappa**, con due linguette;
da 1024 in su restano affiancati come sempre.

**Perché la soglia è quella e non `tablet`.** È una somma, non un gusto: l'elenco vuole i suoi 380 px,
una mappa su cui si legga un percorso ne vuole almeno altrettanti, la barra laterale se ne prende 228. Fanno 1.008. Sotto quella cifra qualcosa deve cedere, e ciò che cedeva era la mappa: **larga
0 px a 375** — non stretta, assente — e **160 px a 768**, cioè presente e inutile. `main` sbordava di
**413 px** a 375 e di **248** a 768.

**Perché due linguette e non un foglio che sale dal basso.** Il foglio trascinabile compete con la
panoramica della mappa — lo stesso dito, sullo stesso pixel, con due significati — e va scritto a
mano perché nessuna libreria è in casa. Le linguette costano venti righe, si verificano, e su un
telefono dicono la verità: quelle due cose non si guardano insieme.

**Perché non le schede di Radix.** Sopra `desktop` i due pannelli si vedono **insieme**, e
`Tabs.Content` con `forceMount` continuerebbe a marcare come nascosto quello non attivo: direbbe a
un lettore di schermo il contrario di quello che c'è. Due pulsanti con `aria-pressed` dicono la cosa
giusta in tutti e due i casi. **I pannelli non si smontano**, si nascondono: ricreare `MapView`
costerebbe l'istanza di MapLibre e l'inquadratura a ogni scambio.

### Il riepilogo: si vede sempre il totale, si va a cercare il dettaglio

**Scelta:** il riepilogo del viaggio è una **riga sola** — totale, «Stima», «Da ricalcolare» — che si
apre su richiesta. Lo stato aperto vive in `useUi`, chiuso di default.

**Perché.** Il problema era verticale e cresceva da solo: ogni mezzo aggiunge una riga al riepilogo.
Misurato su una finestra alta 720 px con **tre** mezzi: colonna 608 px, di cui **riepilogo 411** ed
**elenco delle tappe 86**. L'unica area con cui si lavora ne aveva un settimo. La domanda era «che
cosa si vede sempre e che cosa si va a cercare», e la risposta è che il totale si guarda di continuo
mentre si sposta una tappa, mentre le cinque voci di costo si leggono quando si decide.

**Che cosa non si perde**, ed è la ragione per cui la scelta non costa niente: il costo **per mezzo**
è già sull'intestazione di ogni gruppo dell'elenco, dove si guarda mentre si decide. Dietro la riga
resta il dettaglio che nell'elenco non c'è: chilometri per mezzo e ripartizione per voce.

**Dopo:** a 375 px l'elenco passa da 156 a **357 px**; a 720 px di altezza il riepilogo passa da 411
a **50**.

### `touch:min-w-11` toglie il `min-width: auto`, ed è la causa unica di tre sbordi

**Il difetto più istruttivo del blocco, e non era nel pianificatore.** [D19](#d19--il-bersaglio-toccabile-si-decide-dal-puntatore-non-solo-dalla-larghezza)
mette `touch:min-w-11` su ogni `Button` per garantire 44 px. Quel `min-width` esplicito **sostituisce**
il `min-width: auto` che ogni elemento flessibile ha di suo, cioè proprio la regola che gli impedisce
di scendere sotto la larghezza del proprio contenuto. Dentro una riga piena il pulsante si stringe
fino a 44 px e la sua etichetta — `whitespace-nowrap` — viene **dipinta sopra i vicini**.

Misurato: **119 px** sul pulsante dei mezzi del pianificatore, **26** sul promemoria di backup nella
barra superiore (su **ogni** pagina, e non era censito), **6** su «Svuota cache». Tre righe diverse
del censimento, una causa sola. Prima di 16A gli stessi pulsanti facevano sbordare il contenitore
invece di dipingere fuori: il bersaglio toccabile non ha creato il problema, gli ha cambiato forma —
e la forma nuova non fa scorrere niente, quindi non la vede nessuna delle misure di
[D22](#d22--lo-sbordo-orizzontale-non-si-misura-sul-documento).

**Rimedio: `shrink-0` su `Button`.** Un pulsante che si stringe non guadagna niente, perde solo il
proprio bordo. Dove il gruppo di pulsanti non ci sta, va a capo — è la regola di
[D20](#d20--lelenco-dei-viaggi-ha-una-struttura-sola-non-due-impaginazioni-alternate), e ora la
seguono l'intestazione del pianificatore e quella della scheda del mezzo.

### Due voci del censimento erano descritte male, e rimisurarle conta

**«Linea Adriatica» non dipingeva fuori dal proprio riquadro.** `truncate` porta `overflow: hidden`,
quindi taglia con i puntini: è lo sbordo **voluto** che D22 dice di distinguere. Il difetto vero
c'era, ed era un altro: a 768 px la riga era larga 456 px e i suoi figli ne occupavano esattamente
456, perché la colonna dei chilometri entrava proprio a `tablet:`. A 375 px al nome restavano una
quarantina di pixel e si leggeva «Line…». Ora la riga **va a capo** come quella dell'elenco viaggi, e
i chilometri entrano da `desktop:`.

**La notifica non taglia niente.** Rimisurata a 375: il contenitore di Sonner è largo 375 px a x=16 —
quindi 16 oltre il bordo — ma **la pastiglia** sta a x=16 larga 343, cioè dentro, con lo stesso
margine da tutti e due i lati; `position: fixed`, quindi non fa scorrere niente; e `elementFromPoint`
sui bordi dice che non intercetta clic. Sonner 2 applica già `--mobile-offset-right: 16px`. Era la
misura di un riquadro vuoto, non un difetto: la casella **rientra**, con il numero scritto.

### Quello che nessuno aveva censito, trovato guardando

- **Il grafico dei costi mostrava un numero sbagliato**, ed era **già censito**: il blocco 6 lo aveva
  visto a 1280 px come «6 px fuori dal grafico» e rimandato al blocco 8, insieme agli altri report.
  Guardandolo su un telefono si è capito che non era un'etichetta che sborda, era una cifra in meno,
  e a quel punto rimandarla non aveva più senso. `margin.left: -14` più una `YAxis` larga 48
  lasciano all'etichetta 34 px, e «14k €» ne vuole quaranta: 14.000 € si leggeva **«4k €»** e 11.000
  **«1k €»**, a ogni larghezza. Non è un'etichetta stretta, è una cifra in meno. Margine a 0 e asse a 52. **La trappola da ricordare:** un margine sinistro negativo con una `YAxis` a larghezza fissa
  taglia in silenzio la cifra più significativa, e si vede solo con l'etichetta più lunga di tutte.
- **I due filtri della flotta leggevano entrambi «Tutt».** `flex-1` vale `flex-basis: 0`, quindi nel
  conto che decide dove andare a capo i due menu valevano **zero** e l'interruttore restava sulla
  loro riga: 74 px l'uno, misurati. Con un pavimento `min-w-[150px]` la riga si spezza dove il
  commento diceva già che si sarebbe spezzata.
- **Le due frecce di riordino della tappa erano a 20 px con il mouse**, sotto i 24 delle _Regole
  grafiche_. Invisibile alla verifica dello Step 16, che si fa a 375 e 768: lì `touch:` le porta a 44.

### I segnaposti restano a 26 px: seconda eccezione dichiarata alla regola dei 44

**Scelta:** i controlli di zoom di MapLibre crescono a 44 px sotto `touch:` — sono impilati in
verticale, crescono davvero e non si sovrappongono. **I segnaposti no.**

**Perché.** A schermo stretto due segnaposti già si toccano — «⌂», «A1» e «B1» si sovrappongono su
una mappa dell'Italia a 375 px. Portarli a 44 li farebbe coprire l'uno con l'altro, e un segnaposto
nascosto è peggio di un segnaposto piccolo: è la stessa ragione per cui D19 vieta di allargare l'area
con uno pseudo-elemento, applicata al disegno invece che all'area. **La mitigazione è che la mappa
non è mai l'unico modo di arrivare a una tappa:** l'elenco la porta a tutta larghezza, ed è lì il
bersaglio grande. È la seconda eccezione dichiarata dopo l'interruttore di `Switch`.

La regola è scritta in `src/index.css` con `@variant touch`, che applica la condizione della variante
a una regola che utility non è: la soglia resta dichiarata in un posto solo.

### Il giro su tutte le schermate a 375 px, e le sei cose che si leggevano peggio

Chiuso il pianificatore, il committente ha chiesto di **guardare ogni schermata su telefono** e di
correggere ciò che si legge peggio. La caccia è stata fatta con cinque agenti in parallelo, uno per
gruppo di schermate, e ogni rilievo è passato da uno scettico prima di essere creduto. Il criterio
era uno solo — **informazione che si perde**, non spaziature da rifinire — ed è quello che ha tenuto
corta la lista.

- **La targa spariva sotto `tablet:`**, in ogni riga di manutenzione e nelle incombenze del cruscotto.
  Era la scelta sbagliata proprio dove costa di più: su un telefono, davanti al mezzo, quello che si
  confronta è «FT 209 XZ», non «Camion 3 assi». E non era mancanza di spazio — la riga è larga 283 px
  e con la targa ne usa 280. Ora si vede sempre, e le tre righe che la ospitano **vanno a capo**
  invece di tagliare il vicino. Vale anche per le persone: `detail` è il numero di patente, quindi il
  commento del componente dice «il secondo identificativo» e non «la targa».
- **I chilometri di una voce di registro** erano riservati a `desktop:`. Sono il dato con cui si
  giudica se un tagliando è recente: una voce che non dice a quale odometro è stata fatta vale la
  metà. Verificato registrandone una vera, perché il registro dei dati dimostrativi era vuoto — ed è
  esattamente il caso che sarebbe passato inosservato fino alla prima voce dell'utente.
- **Il nome dell'autista era in `truncate`** nel titolo della propria scheda: un nome da 33 caratteri
  ne perdeva cinque, e non c'era nessun altro posto dove leggerlo. Un titolo va a capo.
- **«archiviato» stava dentro il `truncate` dell'etichetta di un luogo**, in coda: era la prima cosa
  che il troncamento mangiava. Uno stato non si accorcia; a cedere dev'essere il nome, che ha
  l'indirizzo sotto come riserva.
- **I quattro filtri delle manutenzioni erano una griglia a colonne fisse**, e il commento accanto
  diceva che «a schermo stretto vanno a capo da soli»: le griglie non vanno a capo. A 768 px erano
  quattro colonne da 117 px con 71 utili, dove «Tutti gli intestatari» ne chiede 130 — non si leggeva
  più a che cosa fosse impostato il filtro.
- **Le tessere numeriche a colonne fisse si rompono quando il contenitore è più stretto del numero che
  contengono.** Cinque tessere di report a 1024 px fanno 140 px l'una e «66.306 km» a 28 px ne chiede
  150: il numero finiva dipinto fuori dalla propria scheda. Il rimedio è il conteggio automatico con
  un pavimento — `repeat(auto-fit,minmax(min(160px,100%),1fr))` — che dà 2 colonne a 375, 3 a 768, 4
  a 1024 e 5 sopra, e **non può** produrre una colonna troppo stretta per il proprio contenuto. È la
  forma già in uso per le griglie di schede, con un pavimento più basso.

### Un difetto nato dal blocco stesso, e vale come avvertimento

Nascondere la mappa cambia la `className` di `MapView`. React riscrive l'attributo `class` quando la
prop cambia, e MapLibre aveva aggiunto lì la propria classe `maplibregl-map` — quella che dà
`position: relative` e trattiene il canvas. Alla prima commutazione la classe spariva e **il canvas
usciva dal proprio riquadro**, disegnandosi in cima alla pagina sopra l'intestazione: misurato a 0,0
con il contenitore a y=282. Il rimedio è di due elementi — fuori le classi di chi impagina, dentro
una stringa che non cambia mai — e la regola generale è che **un contenitore a cui una libreria
aggiunge classi non può ricevere una `className` che varia**.

Nello stesso posto è entrato un `instance.resize()` prima di `fitBounds`: il contenitore passa da
nessuna misura alla sua nell'istante in cui cambia la chiave di inquadratura, e non è garantito
quale delle due notifiche arrivi prima. Su una mappa già in misura non fa niente.

**Il limite dichiarato, sollevato dal `critic` e verificato a metà.** Da telefono il pianificatore
apre sull'elenco, quindi **la mappa nasce dentro un antenato `display: none`**. In Chromium funziona,
ed è misurato: alla creazione il canvas ha il proprio contesto WebGL e la misura predefinita di
800×600, e al primo passaggio sulla mappa diventa 750×1060 — cioè 375×530 al rapporto di questo
schermo — con sette segnaposti e sei tratti disegnati. **Su WebKit non è verificato**, ed è un motore
che storicamente ha avuto problemi a creare un contesto WebGL in quello stato: va provato su un
iPhone vero, che è anche l'unico posto dove il puntatore è davvero grosso. Se un giorno risultasse
rotto, le strade sono due e non equivalenti — ritardare la creazione al primo passaggio sulla mappa,
oppure ricreare lo stile alla prima transizione a visibile — e la scelta va fatta da chi ha il
dispositivo per misurarla.

---

## D36 — Il blocco 6 ter: un piano che si conta da solo, e le regole con una implementazione sola

Il blocco 6 ter non tocca il prodotto. Rilegge il piano per intero — cosa che in sette blocchi non
era mai successa — e mette nel repository gli strumenti che finora erano scritti a parole. Le due
metà sono la stessa cosa vista da due lati: **ciò che si fa a mano ogni volta, prima o poi si fa
sbagliato**, e il piano ne ha già la prova in tre punti.

### La rilettura: nove ribaltamenti proposti, quattro passati

Ogni casella dei diciassette step è stata verificata contro il codice — non contro quello che il
documento afferma — e ogni verdetto che **ribaltava un segno** è passato da uno scettico con il
mandato di refutarlo. È il metodo di [D14](#d14--il-piano-si-ordina-per-lavoro-non-per-numero), e
serve esattamente a questo: **cinque ribaltamenti su nove sono stati respinti.**

I quattro che sono passati:

| Casella                                                              | Da → a                | Che cosa era successo                                                                                     |
| -------------------------------------------------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------- |
| «Sistema di versioning e migrazioni» ([Step 02](02-modello-dati.md)) | `[~]` → `[x]`         | Un residuo mai riletto: Dexie è alla `version(3)` con due `upgrade()` veri e il file ha la propria catena |
| «Scheda Manutenzione del mezzo» ([Step 04](04-cruscotto-mezzo.md))   | `[ ]` → `[x]`         | Costruita dal blocco 4 passando dallo Step 17, e nessuno era tornato a spuntarla qui                      |
| «Pannello di ottimizzazione» ([Step 07](07-ottimizzazione-vrp.md))   | `[x]` → `[~]`         | Tre cose su quattro sono a schermo; **l'obiettivo no**, né dichiarato né scelto                           |
| «Eliminazione con conferma» ([Step 03](03-company-flotta.md))        | `[x]` → `[~]` → `[x]` | Difetto vero, chiuso da una riga: vedi sotto                                                              |

**E uno dei cinque respinti vale quanto quelli passati.** Il verificatore voleva abbassare i
riquadri di sintesi dei report perché non hanno un periodo selezionabile — ma il periodo è **la
casella accanto**, che è già aperta. Abbassare anche questa avrebbe fatto pagare due volte la stessa
funzionalità mancante, cioè il difetto di conteggio che D14 esiste per togliere. **Un contatore che
mente in difetto mente.**

**L'unica riga di `src/` che questo blocco ha scritto** nasce da un ribaltamento: la conferma prima
di eliminare un'azienda nominava «N mezzi, la rubrica e tutti i viaggi», mentre `companyRepo.remove`
svuota **dodici** tabelle — il blocco 4 le aveva aggiunto autisti, registro e scadenze, il blocco 5
prezzi e tariffe. Una conferma che dichiara meno di quello che succede è
[D26](#d26--non-si-cancella-ciò-che-lo-storico-cita-si-archivia) vista dall'altro lato: lì i numeri
cambiavano da soli, qui spariva roba che nessuno aveva nominato.

### Ogni cosa vive in un posto solo, e gli altri rimandano

**Il difetto misurato:** rileggendo, **quattro numeri su sei** divergevano già fra `README.md` e
`RIPRENDI-QUI.md` — i test (267 contro 268, con la misura a 268), le righe e i file (24.188 su 246
contro 24.209 su 245), e **un errore di lint che era stato corretto e continuava a comparire fra i
debiti aperti**. Nessuno dei due documenti sapeva di sbagliare, perché entrambi erano stati scritti
a mano dallo stesso agente in due momenti diversi.

**Scelta:** ogni cosa ha un posto solo, dichiarato in `CLAUDE.md` con la tabella che lo assegna. Le
**misure di stato** stanno nella tabella «Stato attuale del codice, misurato» del
[README](README.md) e in nessun altro documento; le **regole** in `CLAUDE.md`; i **motivi** qui; lo
stato **per casella** nel file dello step; la **storia** in [storia.md](storia.md).

**Perché non basta «aggiornarli tutti».** Aggiornare tre copie è un'operazione che riesce finché
qualcuno se ne ricorda, e non se ne ricorda: sono già divergenti. Una copia sola non si può
disallineare.

### La storia esce dal punto di ripartenza

`RIPRENDI-QUI.md` era arrivato a **666 righe** e portava la storia di sette blocchi. Chi riapre una
sessione ha bisogno di sapere **dove siamo, che cosa non rifare e che cosa fare adesso** — non di
rileggere sette blocchi per arrivarci. La storia è andata in [storia.md](storia.md), dal blocco più
recente al primo, e il punto di ripartenza è tornato a fare il proprio mestiere.

**Che cosa resta in `RIPRENDI-QUI.md`, ed è il criterio:** ciò che serve **prima di toccare il
codice**. Le regole vive che un blocco precedente ha prodotto restano, perché sono trappole che si
pagano subito; il racconto di come sono nate se ne va, perché si paga solo quando qualcuno chiede
perché.

### Ogni casella aperta o è in un blocco, o dichiara la condizione

**Contando le orfane è emerso un terzo stato che non doveva esistere:** caselle aperte che non
appartengono a nessun blocco e non dicono che cosa aspettano. Il ricalcolo di massa dei percorsi era
appuntato «al blocco 6, con la politica di quota»; il blocco 6 **ha deciso di non costruire la
matrice distanze** ([D34](#d34--il-blocco-6-assegnare-costa-quanto-costa-davvero-e-una-ripartizione-non-scade-si-riverifica)),
cioè la premessa a cui era agganciato non è mai venuta al mondo. Stessa sorte per i parametri di
turno dello Step 08, gemelli dei vincoli morbidi dello Step 07.

**Il precedente che rende questo un difetto e non un dettaglio è nel piano da agosto:**
l'esportazione CSV stava in due step, non era di nessuno dei due, e **non fu fatta da nessuno dei
due**.

**Scelta: due stati, non tre.** Una casella aperta o ha un blocco, o ha scritta accanto **la
condizione che ce la porterebbe**. L'elenco delle condizioni sta nel [README](README.md), e non è
una lista di scuse: «costa quota, e la quota è l'unica risorsa che non torna» è una ragione
verificabile, «più avanti» non lo è.

### Tre spostamenti valutati e scartati, con il motivo

Registrati perché la scelta resti tracciabile e non venga rimessa in discussione a caso — è la forma
che [regole-codice](../regole-codice.md) usa già per le regole scartate. Tutti e tre erano proposte
mie, e tutti e tre sono caduti sotto due scettici indipendenti.

**Il blocco 7 non si spezza.** Ha 48 caselle aperte o a metà contro le 14–32 di ogni altro blocco,
ed era la candidatura più ovvia. Ma la prova di lavoro doppio non regge: fra le due metà proposte
**non c'è nessun altro blocco in mezzo**, mentre 16A e 16B — il precedente citato — stanno agli
estremi del piano con quattro blocchi in mezzo che ereditano dal primo. Senza nessuno in mezzo, un
ordine interno dichiarato fa lo stesso lavoro di un confine. E il confine costa: **«blocco 7»
compare 45 volte in otto documenti**, e ognuna vorrebbe dire uno di due blocchi diversi — lo stesso
guasto silenzioso che il piano rifiuta di pagare per la rinumerazione. **La taglia resta un problema
vero, ed è un criterio diverso da quello di D14**: si chiama eseguibilità, e se un giorno diventerà
la ragione per spezzare qualcosa va dichiarata come tale invece di essere fatta passare per lavoro
doppio.

**Il blocco 9 non passa prima del blocco 8.** L'argomento era che il garage personale porta una
regola — non entra nelle somme aziendali — che lo Step 15 e [D23](#d23--un-titolare-solo-e-le-scadenze-del-mezzo-diventano-scadenze-vere)
dichiarano «da verificare una schermata alla volta», e che il blocco 8 apre nove pannelli nuovi.
**Cade su due fatti.** Primo: quei documenti dicono **verificare**, e riverificare non è rifare —
tradurlo in «ripassarli tutti» gonfia l'argomento. Secondo, ed è decisivo: i report sono per azienda
**per costruzione**, perché ogni loro lettura scende da `useActiveCompanyId`, e un garage che è una
`Company` come le altre ci entra come le altre. Di quell'argomento sopravvive **una casella su
nove** — il filtro per company del cruscotto, che è l'unico punto in cui più titolari entrerebbero
nello stesso totale — ed è diventata una nota accanto a quella casella.

**Le cinque caselle che lo Step 13 ripete dallo Step 12 non escono da nessuno dei due.** Il
precedente dell'export CSV non si applica: quello stava in **due blocchi diversi**, ed è per questo
che nessuno lo fece. Step 12 e Step 13 sono **lo stesso blocco**, e soprattutto sono **due strade
alternative** — backend proprio contro servizio gestito — di cui se ne percorrerà una sola. Non è
lavoro doppio, è un **conteggio** doppio che gonfiava del 19% la taglia già XL del blocco: le
caselle restano dove sono, marcate a coppie, e il README dichiara «32 scritte, 27 distinte».

### Gli spostamenti che invece reggono stanno in D14

Sono due e cambiano davvero il blocco che esegue: il cancello `npm run verify` con il perimetro dei
test, che passa dal blocco 7 a questo; e le due caselle dell'itinerario reale dello
[Step 06](06-pianificazione-percorso.md), che un blocco non l'avevano mai avuto.

### Le regole hanno una implementazione sola, e H3 rientra

**Il difetto:** l'hook e `CLAUDE.md` dicevano cose diverse. L'hook trattava H5 — «ogni chiamata
esterna passa da `cache.ts`» — come un **avviso**, mentre `CLAUDE.md` lo dichiara **HARD**. Due
implementazioni della stessa regola, divergenti, e nessuna delle due sapeva di sbagliare.

**Scelta:** le regole vivono in `scripts/guardrails.mjs`, e lo importano sia l'hook — che guarda il
testo appena scritto — sia `npm run guardrails`, che misura tutto `src/` e produce i numeri della
tabella di stato. Una sola implementazione non può divergere da sé stessa.

**H3 entra nell'hook, e la ragione per cui prima non c'era non si applicava a lui.** «Come
espressioni regolari darebbero troppi falsi positivi» è vero per H2 e falso per H3: **H3 è un
conteggio di righe**. E l'hook è `PostToolUse`, cioè gira **dopo** la scrittura — il file che legge
è quello definitivo, quindi il conteggio è esatto e non euristico. Il limite si dichiara nel
messaggio: bloccare non annulla la scrittura, dice che ora il file va spezzato.

**H2 resta fuori, e adesso c'è il numero.** La regex ingenua sulle dichiarazioni che cominciano per
maiuscola segnala **12 file su 140**, e sono **tutti** falsi positivi: `TONES`, `ICONS`, `SIZES`
sono costanti, non componenti. Un cancello che grida al lupo dodici volte su dodici smette di essere
letto — è lo stesso argomento con cui si scartano gli avvisi rumorosi, applicato prima di
introdurli.

**Quello che nessuno strumento vede, e va saputo:** `prettier --write` passa da Bash, non da Edit,
quindi l'hook non lo intercetta — e [D17](#d17--un-linter-che-non-dipende-dal-compilatore-e-prettier-misurato-sul-codice)
registra che il formattatore da solo ha portato un file da 321 a 429 righe. È il motivo per cui
`npm run verify` mette `guardrails` **in fondo**, dopo `format:check`.

### Un cancello sempre rosso non è un cancello

`npm run verify` sarebbe nato rosso e sarebbe rimasto rosso: H4 ha una violazione, `src/app/data.ts`,
dichiarata in [D15](#d15--il-backup-vive-dentro-srcdb-e-h4-aveva-una-terza-violazione-non-censita) e
assegnata al blocco 7. Un cancello che nessuno può far passare viene disattivato entro la settimana.

**Scelta:** un elenco di **eccezioni dichiarate** dentro lo script, ognuna con l'ADR che la motiva.
Lo script le conta a parte e non fallisce; una violazione **nuova** lo fa fallire. Quando il blocco 7
chiude quella riga, la voce sparisce dall'elenco e lo script torna a sorvegliare anche lì. È
l'opposto di spegnere la regola: l'eccezione è scritta dove chi la incontra la legge.

### Gli strumenti che entrano, e quelli che non entrano

Il criterio è quello dichiarato dal committente: **si automatizza ciò che si è dovuto rifare a mano
più di una volta.** Se è successo una volta sola, non serve uno strumento.

| Strumento                                                                           | Quante volte a mano                                                                                 | Esito     |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | --------- |
| Il giro di misura nel browser (`scripts/measure-screen.js`, skill `measure-screen`) | **6 blocchi**: 2, 2 bis, 3, 4, 6, 6 bis                                                             | entra     |
| La chiusura di un blocco (skill `close-block`)                                      | **8 blocchi**, con tre contatori corretti e quattro numeri divergenti                               | entra     |
| Il conteggio delle caselle (`npm run checkboxes`)                                   | **3 correzioni** di contatore in sette blocchi                                                      | entra     |
| H3 nell'hook                                                                        | **4-5 volte**: `seed.ts`, `types.ts`, la ripartizione due volte, cinque uscite da `repositories.ts` | entra     |
| `npm run verify`                                                                    | regola attiva e disattesa dal primo giorno, e **tre dipendenti nati oggi**                          | entra     |
| Il perimetro dei test                                                               | un conteggio sbagliato creduto per un blocco intero                                                 | entra     |
| `engines.node` e `.nvmrc`                                                           | **zero** incidenti in sette blocchi                                                                 | non entra |
| Un flusso GitHub Actions                                                            | nessuna CI, uno sviluppatore solo: senza `verify` locale non aggiunge nulla                         | non entra |
| H2 nell'hook                                                                        | 12 falsi positivi su 140 file, misurati                                                             | non entra |
| `shadow-*` e `text-sm` nell'hook                                                    | violati **una volta ciascuno**, e oggi a zero                                                       | non entra |
| Una skill per **aprire** un blocco                                                  | duplicherebbe `RIPRENDI-QUI.md`, che questo blocco riduce proprio perché torni a farlo lui          | non entra |

**Il perimetro dei test ha un limite dichiarato, e va detto perché sembra una svista:** oggi cambia
il conteggio di **zero** — la cartella dei worktree è vuota e non c'è un file di test fuori da
`src/`. Entra adesso perché `verify` incatena `vitest run`, e un cancello che scandisce un checkout
fuori dal repository può andare rosso, o verde, su codice che non è del progetto.

### Due difetti trovati misurando, e non leggendo — nel frammento di misura

Il frammento che misura lo sbordo e i bersagli è stato **provato contro l'applicazione vera** invece
di essere consegnato perché sembrava giusto. Ha sbagliato due volte, e sono i due errori che rendono
il file più prezioso del tempo che risparmia:

1. **`elementFromPoint` restituisce `null` fuori dallo schermo**, quindi ogni controllo sotto la
   piega risultava minuscolo: **17 falsi positivi su una pagina sola**. Ora ogni controllo viene
   portato in vista prima di essere sondato, e lo scorrimento rimesso dov'era.
2. **Sondare gli angoli del quadrato boccia ogni controllo con i bordi arrotondati.** `rounded-lg`
   sono 8 px di raggio: il punto d'angolo cade fuori dalla forma ed `elementFromPoint` restituisce
   il genitore. **Cinque pulsanti da 44×44 esatti risultavano `0/4`.** Si sondano i punti medi dei
   lati, che stanno sulle mediane dove il raggio non arriva, e che continuano a cadere **fuori** da
   un controllo davvero più piccolo del quadrato richiesto.

E una terza, che il progetto aveva già pagato a mano: la prima versione contava un `truncate` fra
gli sbordi. È lo sbordo **voluto** di [D22](#d22--lo-sbordo-orizzontale-non-si-misura-sul-documento),
ed è lo stesso errore che [D35](#d35--il-blocco-6-bis-due-pannelli-non-ci-stanno-insieme-e-un-bersaglio-toccabile-può-nascondere-un-difetto)
aveva già fatto su «Linea Adriatica». Un frammento riscritto a memoria lo rifà; uno versionato, no.

**È questo il ritorno vero del file**, e non le battute risparmiate: porta con sé cinque trappole
già pagate, e chi lo riscrive da capo ne reintroduce almeno una.

### E due che ha trovato il `critic`, sugli strumenti stessi

Sono la prova che la soglia di revisione vale anche quando il codice non è di prodotto.

- **Un commento diceva il contrario del codice.** `scripts/guardrails.mjs` dichiarava che H1 «si
  misura soltanto e non decide l'esito», mentre H1 finiva fra le violazioni bloccanti in entrambi i
  percorsi. È stato corretto **il commento e non il comportamento**: due reti sulla stessa regola
  costano una regex, e l'hook gira mentre si scrive, cioè prima che il linter abbia visto qualcosa.
  Ma un file che esiste per non far mentire i numeri non può mentire sul proprio conto.
- **`npm run checkboxes` poteva uscire verde su un piano rotto.** Saltava i file senza caselle, e la
  scorciatoia sembrava innocua perché l'unico file senza caselle è questo ADR. Il giorno in cui le
  caselle di uno step vero sparissero — un merge, una riformattazione — l'intestazione continuerebbe
  a dichiarare «18/26» e lo script tacerebbe. Ora salta un file solo se **non dichiara niente**.

**E il primo test scritto su quelle funzioni ne ha trovata subito una terza**: `countLines('')`
restituiva 1 invece di 0, perché `''.split('\n')` ha lunghezza uno. Oggi non cambia nessun numero —
in `src/` non ci sono file vuoti — ed è esattamente il genere di errore che si scopre solo
esercitando la funzione invece di rileggerla. I due script hanno ora **17 test**, e il perimetro di
Vitest li dichiara per esteso invece che con un carattere jolly.

### Che cosa il `supervisor` e il `critic` hanno imparato in sette blocchi

Le loro istruzioni citavano «H1–H5 / S1–S3». `CLAUDE.md` oggi ha **H1–H6 e S1–S6**: quattro
guardrail erano invisibili al revisore, fra cui tutte e tre le regole grafiche — che sono
esattamente quelle su cui il `critic` ha prodotto il proprio rilievo migliore
([D30](#d30--una-riga-non-è-un-controllo-e-liniziale-in-grassetto-è-uneccezione-dichiarata)),
trovandole senza che nessuno gliele avesse chieste.

Al `critic` sono state aggiunte due cose che nascono da difetti misurati, non da buone intenzioni:

- **Non affermare un pixel che non hai misurato.** Una riga che dal markup sembrava sotto i 44 px ne
  misurava 55 — ma andando a verificare quella segnalazione sbagliata è saltato fuori D22, che era
  molto peggio. Vale nei due sensi: una geometria si dichiara «da verificare», e una segnalazione
  sbagliata non si archivia.
- **Prima di dichiarare una deviazione, controlla se è già dichiarata.** **Tre volte su sette
  blocchi la correzione giusta è stata cambiare la regola, non il codice** — D19, D24, D30.

Al `supervisor` è stata aggiunta la tabella delle **sei omissioni che sono già costate un difetto
misurato**: il passo nella catena del backup quando nasce una tabella, i due numeri di versione che
non vanno riallineati, le decisioni di migrazione in un modulo puro condiviso, la data del viaggio a
`computeCost`, il filtro sugli archiviati, e il `.catch(reportFailure(...))` sulle scritture non
attese. Sono i punti in cui un piano di **questo** progetto sbaglia, e nessuno di essi si deduce
dalle regole generali.

### Il costo di una sessione, misurato — e le tre cose che lo riducono

Il committente ha chiesto perché queste sessioni siano così lunghe. La risposta è misurabile, e non
è quella che sembra.

| Voce                                                      | Token  | Quota |
| --------------------------------------------------------- | ------ | ----- |
| Workflow «verifica caselle» — 20 agenti, 711 chiamate     | 2,18 M | 47%   |
| Workflow «verifica spostamenti» — 16 agenti, 411 chiamate | 1,56 M | 34%   |
| `supervisor` e `critic`                                   | ~0,2 M | 4%    |
| Tutto il resto: lettura, scritture, misure nel browser    | ~0,7 M | 15%   |

**L'85% è il fan-out multiagente, non la lettura dei documenti.** Ed è il numero che conta, perché
la reazione istintiva — «i documenti sono troppo lunghi» — avrebbe portato a tagliare la cosa
sbagliata.

Tre scelte, in ordine di ritorno:

**1. Un fan-out si dimensiona sui file da aprire, non sull'ambizione.** Venti agenti per rileggere
diciassette file: otto bastavano, e il resto è stato avvio di agenti che si sono passati lo stesso
contesto. La regola sta in `CLAUDE.md` accanto alle soglie di revisione. **La controverifica però
non si taglia**, ed è l'eccezione dichiarata: ha respinto cinque ribaltamenti su nove e sei
spostamenti su otto. Tagliarla farebbe risparmiare token e tornare a un piano che mente.

**2. `CLAUDE.md` è il costo fisso più caro, perché si paga a ogni richiesta.** Era arrivato a 409
righe portandosi dentro il **racconto** delle misure — «119, 26 e 6 px», «1.691 € contro 989 €» —
che appartiene a questo file. Ora porta la regola e il numero che la rende azionabile, e il rimando
per chi vuole la storia. **Misurato: da 31 a 24 KB, circa 1.700 token in meno per richiesta.** Meno
della metà di quanto stimato prima di farlo, ed è scritto qui perché la prossima volta si parta dal
numero vero: la sezione grossa sono le _Regole grafiche_, che sono operative e non si comprimono
senza perdere ciò che serve mentre si scrive un componente.

**3. Questo file ha un indice.** Trentasei ADR in 2.320 righe: chi cercava D31 apriva tutto. Ora la
tabella in testa porta al punto, e non costa nessun rimando riscritto — le ancore sono le stesse che
il documento già usa al proprio interno.

**Quello che non si tocca, e va detto:** leggere il piano per intero è costato ~175.000 token, ed è
esattamente ciò che il blocco chiedeva. Non è uno spreco da correggere, è il prezzo di una rilettura
che si fa due volte in sette blocchi.

### Che cosa questa decisione non chiude

Il piano si conta da solo, ma **non si giudica da solo**: nessuno script sa se un `[x]` è meritato,
e la rilettura contro il codice resta un lavoro di lettura. È stata fatta due volte in due giorni; la
terza va decisa, non aspettata.

E il blocco 7 resta grande. L'ordine interno dichiarato è un rimedio più debole di un confine, e se
alla prova dei fatti non basterà, la ragione per spezzarlo sarà l'eseguibilità — non il lavoro
doppio, che qui non c'è.

---

## D37 — Il blocco 7: un selettore di posizione solo, un logo che non gonfia il backup, e un ripiego che sa perché

Il blocco più grande del piano, eseguito nell'ordine dichiarato — sedi, aggregazione per mezzo unica,
ambiente di test, schermate — e chiuso per intero il 19 agosto 2026. Tre scelte non ovvie, più i
difetti che la misura ha trovato e la lettura no.

### Un solo selettore di posizione, non due

**Scelta:** `src/components/LocationPicker.tsx` combina ricerca indirizzo (`StopSearchBox`), clic
sulla mappa e trascinamento del marcatore, ed è l'unico punto in cui l'app sceglie una posizione.
Lo usano sia il dialogo delle sedi sia quello dei luoghi.

**Perché.** Le due caselle — «scelta della posizione della sede» e «correzione manuale della
posizione trascinando il marcatore» — erano la stessa domanda posta da due anagrafiche diverse. Un
componente scritto due volte diverge alla prima modifica fatta da un lato solo; il precedente è
`archivable.ts` (D32), che esiste apposta perché la stessa regola ripetuta in tre componenti prende
tre strade.

**Il trascinamento è un'estensione additiva di `MapView`**, non un componente parallelo:
`draggableMarkerId`/`onMarkerDragEnd` sono prop opzionali, un solo marker alla volta è trascinabile,
e nessun chiamante esistente cambia comportamento. `MapView` resta il componente condiviso da
pianificatore, dashboard, sedi e luoghi.

### Il logo dell'azienda è una data URL, con un limite scritto

**Scelta:** `Company.logo?: string`, ridimensionato lato client a 256×256 (canvas, nessuna
dipendenza nuova) e respinto se la data URL supera 150 kB dopo la compressione.

**Perché un limite, e perché quel numero.** `exportAll()` esporta le tabelle intere (D28): un logo
non compresso finirebbe in ogni file di backup, gonfiandolo per un dato che non cambia mai. 150 kB è
generoso per un PNG 256×256 compresso — la soglia serve a intercettare una foto caricata per sbaglio,
non a stringere un logo vero. Il limite si applica **dopo** il ridimensionamento: un'immagine grande
che si riduce bene passa, una piccola e già compressa che eccede comunque viene respinta con un
errore esplicito invece di un salvataggio silenzioso.

**Cancellazione esplicita.** Rimuovere il logo scrive `logo: undefined` nel payload di
`companyRepo.update`, non omette la chiave — la stessa regola di `Table.update` che vale su ogni
altro campo opzionale del progetto.

### Il ripiego del routing distingue le proprie cause, con codici ORS verificati

**Scelta:** `VehicleRoute.fallbackReason` (opzionale, non indicizzato — nessuna migrazione, stesso
precedente di `legs`, D32) distingue quattro cause: `no_api_key`, `service_unreachable`,
`quota_exceeded`, `no_route_for_vehicle`.

**La categorizzazione è verificata sulla documentazione ufficiale di OpenRouteService, non
assunta:**

| Segnale                                                               | Motivo                                 |
| --------------------------------------------------------------------- | -------------------------------------- |
| Nessuna chiave                                                        | `no_api_key`                           |
| `fetch()` lancia (rete irraggiungibile)                               | `service_unreachable`                  |
| HTTP 429                                                              | `quota_exceeded`                       |
| Codice ORS 2009 («route could not be found»)                          | `no_route_for_vehicle`                 |
| Codice ORS 2010 («point was not found»)                               | `no_route_for_vehicle`                 |
| Ogni altro caso (5xx, corpo non interpretabile, eccezione imprevista) | `service_unreachable` (ripiego sicuro) |

**Perché la pastiglia non porta sempre alla chiave.** `no_route_for_vehicle` è informazione di
dominio — per un camion che non passa da nessuna parte è **la risposta**, non un guasto — e
proporre «inserisci la chiave» in quel caso sarebbe un consiglio sbagliato travestito da aiuto.
Stessa logica per `service_unreachable`: è temporaneo, una chiave non lo risolve. Il collegamento a
`/settings` compare **solo** per `no_api_key` e `quota_exceeded`, gli unici due casi in cui inserire
o correggere la chiave cambia davvero l'esito.

### Limiti dichiarati

- **Il pianificatore e i report non mostrano ancora il contrassegno di motorizzazione.** Il blocco
  l'ha chiuso su griglia flotta e scheda del mezzo; le altre due schermate restano senza, fuori dal
  perimetro assegnato — non un rifiuto, un confine di tempo.
- **`Vehicle.emptyWeightKg` è l'unico campo tecnico nuovo in chilogrammi mentre `grossWeightT` resta
  in tonnellate**: non è un'incoerenza dimenticata, è che `grossWeightT` ha un'eccezione dichiarata
  (si legge da un documento, S1) che `emptyWeightKg` non ha.
- **`src/db/repositories.ts` è arrivato esattamente a 350 righe** chiudendo l'eccezione H4 di D15: la
  prossima aggiunta a quel file vuole un sottomodulo, non una riga in più.
- **Il ricalcolo di massa dei percorsi stimati resta fuori sequenza**, con la condizione già scritta
  nel README: costa quota, e nessuno ha ancora inserito una chiave.

### Difetti trovati misurando, e non leggendo

Lo stesso pattern del blocco 6 ter: uno strumento provato contro l'applicazione vera trova cose che
la lettura del codice non avrebbe visto.

1. **Il filtro «disponibilità» della flotta confrontava un istante ISO con un giorno**, e non
   trovava mai un mezzo impegnato — `trip.date` è `"2026-08-19T00:00:00.000Z"`, `todayIso()` è
   `"2026-08-19"`, e i due non collimano mai per confronto di stringa. Lo switch degradava in
   silenzio a «solo mezzi attivi». Trovato dal `critic`, corretto con `isoDay(trip.date) !== today`.
2. **`new Date().toISOString()` al posto di `todayIso()`**, due volte nella stessa fase
   (`VehicleNextTrip.tsx`, `useVehicleStats.ts`): converte in UTC e sbaglia «oggi»/«il mese corrente»
   nelle ore serali italiane. Lo stesso errore in due file dello stesso blocco è un pattern, non due
   sviste — l'ennesima conferma che ogni fase merita il proprio giro di `critic`.
3. **I collegamenti di attribuzione della mappa (© CARTO, © OpenStreetMap) nascevano a 12 px di
   altezza**, ben sotto i 44 richiesti sotto `touch:`. A differenza del segnaposto (D19, D35), qui
   crescere non rompeva nulla di adiacente: `@variant touch { .maplibregl-ctrl-attrib a { min-height:
44px } }` li porta a misura, stesso principio dei controlli di zoom — **non una quarta eccezione
   dichiarata**, un bersaglio fatto grande davvero, verificato in browser senza distorsioni visibili.
4. **Un `<tspan>` di un grafico Recharts non ha uno `scrollWidth` che significhi «sbordo»**: le
   etichette di «Ripartizione del costo» risultavano fuori dal proprio riquadro per 25-28 px, e a
   schermo non sborda nulla — l'SVG non impagina per box CSS, e la libreria posiziona il testo per
   coordinate, non per flusso. `scripts/measure-screen.js` esclude ora `instanceof SVGElement` dallo
   sbordo dipinto: è la sesta trappola documentata nel file, verificata visivamente prima di
   escluderla e non presunta.
5. **La scala della mappa (`.maplibregl-ctrl-scale`) può mostrare un'etichetta più larga della
   propria barra** a certi livelli di zoom — «100 km» su una barra di 10 px. È un controllo
   MapLibre, preesistente a questo blocco (non introdotto da nessun file toccato), e non ha un
   rimedio applicativo ragionevole: si registra come osservazione, non come difetto da correggere.
6. **Misurare un dialogo aperto con `document.querySelectorAll('*')` senza scoping conta anche i
   controlli della pagina sotto il backdrop**, che risultano "irraggiungibili" perché il backdrop
   intercetta `elementFromPoint` — corretto, non un difetto: un controllo coperto da un overlay non
   deve rispondere al tocco. La misura di un dialogo va scoperta su `[role="dialog"]`, non sul
   documento intero.

### Un fan-out si divide anche dove non ha un'interfaccia da attendere

**Scelta**, registrata anche in `CLAUDE.md`: due fasi che non condividono un file possono partire
insieme, anche dentro un blocco con un ordine dichiarato — l'ordine vincola solo ciò che dipende
davvero. Fase 2 (aggregazione costi) e Fase 3 (ambiente di test) non condividevano un solo file e
sono partite in parallelo; la Fase 4 (quattro sotto-fasi più la Fase 5) è partita solo dopo che
Fase 1 e Fase 2 avevano prodotto le interfacce che consuma — `LocationPicker` e `useVehicleStats`
corretto. **La prova che l'ordine andava rispettato lì:** la Fase 1 ha deciso solo scrivendo il
codice che `useDepots` doveva filtrare gli archiviati, un bug reale che il `critic` ha trovato — un
fan-out che avesse indovinato quella firma in anticipo per la Fase 4 l'avrebbe indovinata male.

---

## D38 — Il blocco 8: la spesa senza mezzo resta separata, e una cache per identità non per contenuto

Tre scelte del blocco 8, prese prima di scrivere il codice che le presuppone.

### La spesa di manutenzione senza mezzo non si ripartisce

**Scelta:** le voci del registro intestate a una persona o all'azienda (`subjectKind !== 'vehicle'`)
restano **fuori** dal costo per mezzo e dal €/km di manutenzione. Il report le mostra come un totale
separato — «spesa non attribuibile a un mezzo» — accanto alla ripartizione per mezzo, mai sommate
dentro di essa.

**Perché.** Le due alternative erano entrambe scartate dallo stesso principio che regge
[D33](#d33--il-blocco-5-un-prezzo-ha-una-data-unazienda-ha-i-suoi-costi-e-ibrido-non-è-un-carburante):
non si inventa un numero che nessun documento sostiene. Ripartire la spesa di una patente o
dell'albo autotrasporto su un mezzo a caso produrrebbe un €/km più alto per un motivo che quel mezzo
non ha causato, e la ripartizione «per quota» richiederebbe una regola — a testa? a chilometro? — che
il committente non ha dato e che diventerebbe un secondo modello da manutenere. Tenerla separata
costa una riga in più nel report, non un numero inventato.

**La conseguenza dichiarata:** la somma delle colonne «per mezzo» non torna con il totale generale
delle spese di manutenzione dell'azienda. È voluto, e il report lo scrive accanto al numero — la
stessa disciplina di `VehicleCostComparison` e `VehicleConsumptionComparison`, che mostrano lo scarto
invece di correggerlo da soli.

### Il filtro mezzi dei report include il viaggio, non ne spacca il costo

**Scelta:** il filtro «mezzi selezionati» include un viaggio se **almeno uno** dei mezzi scelti vi ha
partecipato. Il costo del viaggio resta quello intero, anche quando il viaggio ne ha coinvolti altri
non selezionati.

**Perché.** Spaccare il costo di un viaggio a più mezzi per attribuirne una quota a ciascuno
richiederebbe una regola di ripartizione — la stessa domanda posta e chiusa da
[D34](#d34--il-blocco-6-assegnare-costa-quanto-costa-davvero-e-una-ripartizione-non-scade-si-riverifica)
per l'ottimizzatore, ma qui applicata a un rendiconto già chiuso, dove inventarla varrebbe lo stesso
prezzo del carburante di oggi su un viaggio di marzo: un numero preciso e falso. Il pannello
«confronto tra mezzi» resta comunque preciso per mezzo, perché lì il costo **è già** per riga di
percorso e non serve spaccare niente.

**Il filtro «company» non esiste ancora come selettore**, per lo stesso motivo scritto nello
[Step 09](../09-report-grafici.md): senza il contrassegno di specie di [D23](#d23--un-titolare-solo-e-le-scadenze-del-mezzo-diventano-scadenze-vere)
— che nasce nel blocco 9 — non c'è un secondo titolare da poter scegliere. Il report resta sulla sola
azienda attiva, come ogni altra lettura del progetto.

### La cache dei risultati aggregati è per identità dei riferimenti, non per contenuto

**Scelta:** `src/services/reportCache.ts` memorizza il risultato di `summarizeTrip` per
`(tripId, riferimento di routes, riferimento di vehicles, riferimento di stops, riferimento di
pricing)`, dove il riferimento è l'identità dell'array così come arriva da `useLiveQuery` — non un
hash del suo contenuto.

**Perché non un hash.** `Stop` non porta `updatedAt` — nessuna riga del progetto lo garantisce su
tutte le tabelle coinvolte — quindi un hash corretto dovrebbe serializzare ogni campo di ogni tappa a
ogni chiamata: un lavoro dello stesso ordine di grandezza di quello che dovrebbe risparmiare, per un
volume di dati (poche centinaia di viaggi) dove il calcolo diretto costa già sub-millisecondi.
L'identità del riferimento è invece **gratis** e **mai stantia**: `useLiveQuery` produce un nuovo
array solo quando i dati che quella query legge sono davvero cambiati, quindi due render con lo
stesso riferimento hanno per costruzione lo stesso contenuto.

**Il beneficio vero non è il cambio di filtro, ed è stato corretto dopo la revisione del `critic`.**
La prima versione di questo paragrafo diceva che il beneficio stava nel cambiare filtro più volte
nella stessa sessione — falso: `useReportData` filtra `summaries` già calcolati con un `.filter()` a
valle, che non tocca mai `summarizeTrip` una seconda volta, con o senza cache. Il beneficio reale è
l'**aggiunta di un viaggio**: `useTripSummaries` ricalcola l'intero elenco quando `trips` cambia
riferimento, e senza questa cache un nuovo viaggio ricalcolerebbe da zero anche i riepiloghi di tutti
quelli già visti. La casella `[~]` a metà dello Step 09 restava tale perché mancava un consumatore
che stressasse il caso — non perché mancasse un secondo filtro.

**Il limite dichiarato:** la cache non è condivisa fra due montaggi diversi del componente — dal
Cruscotto ai Report, per esempio — perché ogni `useLiveQuery` apre una propria sottoscrizione e
produce un nuovo riferimento anche a parità di contenuto. Estenderla a quel caso vorrebbe dire
tornare all'hash di contenuto scartato sopra, per un guadagno che sui volumi di dati di oggi non si
misurerebbe.

---

## D39 — Il blocco 9: un contrassegno che vale su ogni riga, e un consumo che si misura

Cinque scelte del blocco 9. Le prime due sono di modello e costano una migrazione; la terza è la
decisione che lo [Step 15](15-area-personale.md) aveva lasciato aperta sui costi; le ultime due sono
del committente, e una **toglie** lavoro invece di aggiungerne.

### `Company.kind` è obbligatorio, e si scrive su ogni riga esistente

**Scelta:** `Company` prende `kind: CompanyKind` **obbligatorio**, con una `db.version(4)` che
riscrive le righe già in archivio e un passo `4→5` della catena del backup che fa lo stesso sui file.
`BACKUP_SCHEMA_VERSION` passa da 4 a **5**, Dexie da 3 a **4**: i due numeri restano diversi, come
[D31](#d31--la-versione-del-file-di-backup-non-è-la-versione-di-dexie-e-la-catena-nasce-prima-di-servire)
pretende.

**L'alternativa scartata era più economica, e va detta perché sembra migliore.** Un campo
facoltativo letto da un accessore unico — `companyKind(company)` sul modello di `effectiveVehicleId`
— non avrebbe richiesto **nessuna** migrazione: né la versione di Dexie, né il passo di catena, né i
due test che li sorvegliano. Il costo che si sarebbe pagato al posto di quello è però di un genere
peggiore: **il valore predefinito vivrebbe nel lettore**, e ogni lettore che se ne dimenticasse
vedrebbe un garage come un'azienda — cioè esattamente il difetto che questo contrassegno esiste per
impedire. Con il campo obbligatorio, invece, i **tre** punti in cui una `Company` nasce — il form, il
seme dimostrativo, l'importazione di un backup — sono costretti **dal compilatore** a dichiarare la
specie. È successo davvero: alzando l'obbligatorietà, `tsc` ha segnalato tutti e tre in una passata,
più due fixture e una riga di test. Un accessore avrebbe ottenuto lo stesso risultato solo se
qualcuno se ne fosse ricordato.

**Il commento in `db.ts` sulle versioni «per zero lavoro reale» non si applica a questo caso**, ed è
la confusione più facile da fare. Quel commento parla dei quattro campi del blocco 3 —
`demandPallets`, `timeWindow`, `priority`, `capacityPallets` — che restano **facoltativi per sempre**:
un archivio che non li ha è già a posto, e una transazione di cambio versione non avrebbe niente da
scrivere. `kind` è nella famiglia opposta, quella di `driverId` (v2) e `powertrain` (v3): campi che
devono **valere su ogni riga**. Il criterio da applicare la prossima volta non è «il campo è
indicizzato?» ma «esiste una riga in archivio che senza questa migrazione risponderebbe male?».

**La `version(4)` non dichiara nessuno `stores()`**, e nemmeno questo è una dimenticanza: `kind` non
è indicizzato, quindi non c'è nessun indice da ridichiarare — ma le righe vanno riscritte lo stesso.
Toccare una tabella non richiede di averne ridichiarato gli indici, ed è scritto in `db.ts` dal
blocco 4.

### Il garage non entra nelle somme aziendali, e la sola falla era una riga

**Misurato, non dedotto: nessuna schermata del progetto somma su più aziende.** Le uniche due
aggregazioni su un insieme di titolari più grande di uno sono il conteggio «e altre N» delle
incombenze e il `companies.length` della pastiglia del backup. Ogni totale in euro — report,
cruscotto, elenco viaggi, scheda mezzo, scheda azienda — nasce da un `companyId` singolo che scende
da `useActiveCompanyId`. Il garage non poteva quindi «inquinare» un euro aziendale.

**Poteva però diventarlo.** `useActiveCompanyId` ripiegava su `companies[0]?.id`, e `companyRepo.list`
ordina per **nome**: un garage chiamato «Auto di casa» sarebbe diventato il titolare attivo al primo
avvio, o ogni volta che `activeCompanyId` puntava a un titolare cancellato. Da lì il garage non
sarebbe entrato in una somma — sarebbe **diventato** la somma, su ogni schermata, in silenzio. Il
ripiego preferisce ora un'azienda, e cade sul garage solo se non ci sono aziende: chi usa
l'applicazione **soltanto** per i propri mezzi è un caso legittimo, non una configurazione a metà.

**La conseguenza gradita:** con il garage modellato come titolare, storico dei viaggi e report si
separano **da soli**, senza un filtro nuovo. Un contrassegno su `Trip` dentro la stessa azienda
avrebbe richiesto di filtrare ogni consumatore di `useTripSummaries` a mano, e il primo dimenticato
avrebbe mescolato i viaggi personali nel consuntivo aziendale.

**Un'eccezione dichiarata, e una sola: le scadenze del garage entrano nel riquadro delle
incombenze**, con il nome del titolare accanto. Il riquadro è l'unica lettura del progetto che ignora
il titolare attivo, e la sua ragione dichiarata è che «una scadenza invisibile perché si stava
guardando un'altra azienda è una scadenza che si scopre in ritardo» — la revisione dell'auto di casa
è il caso tipico, non l'eccezione. Non contraddice la regola perché **una scadenza non è una somma di
denaro**: il conteggio «e altre N» era già un conteggio su tutti i titolari prima di questo blocco, e
resta quello che è. Deciso dal committente il 20 agosto 2026.

### Le voci di costo si spengono con un parametro, non con uno zero

**Scelta:** `CostInput` guadagna `activeItems?: ActiveCostItems`, **assente = tutte attive**, e
`activeCostItems(kind)` è l'unico posto in cui la deduzione dalla specie si fa. Su un garage si
spengono costo fisso di missione e costo orario di chi guida; carburante, usura al chilometro e
pedaggi restano — un'autostrada la paga anche chi va in vacanza.

**Perché non bastava azzerare i due campi sul mezzo, ed è misurato.** `computeCost` calcola
`hourlyRate = vehicle.driverCostPerHour || rates.defaultDriverCostPerHour`: con `||`, uno zero sul
mezzo **non azzera niente** — ripiega sulla tariffa dell'azienda. Un viaggio personale «senza
autista» avrebbe mostrato 30 € di autista, e il test che lo dimostra è in `costsPersonal.test.ts`.

**Restano comunque due livelli, e il motivo di tenerli tutti e due va scritto o il prossimo lettore
ne toglie uno.** Lo zero scritto sui campi del mezzo personale e su `defaultDriverCostPerHour` del
garage rende **onesto il dato**: la schermata dei costi operativi non mostra affatto quel campo a un
garage, e un 22 nascosto lì sotto sarebbe un numero che nessuno può né vedere né correggere. Il
parametro rende **corretto il calcolo**, e lo rende corretto anche su un garage nato prima di questo
blocco o arrivato da un backup, dove quei numeri valgono ancora 20 e 22. Sono due scopi diversi, non
la stessa difesa ripetuta.

**Il precedente di [D33](#d33--il-blocco-5-un-prezzo-ha-una-data-unazienda-ha-i-suoi-costi-e-ibrido-non-è-un-carburante)
taglia in tutte e due le direzioni, e la differenza va conosciuta.** `CostInput.date` è obbligatorio
proprio per non lasciare un valore predefinito silenzioso, e un campo facoltativo qui **sembra** la
stessa violazione. Non lo è: il predefinito di `date` — «oggi» — era **sbagliato per quasi tutti** i
chiamanti, mentre «tutte le voci attive» è **giusto per tutti e otto** quelli che esistevano prima di
questo blocco, che sono aziendali. Chi se ne dimentica ottiene il comportamento di sempre, non un
numero falso.

**Il limite dichiarato:** un `CostBreakdown` **non dice** quali voci ha pagato. Lo sa il chiamante,
perché ogni schermata del progetto è di un titolare solo. Metterlo dentro il conto avrebbe
obbligato `sumCosts` a una regola di fusione fra voci attive diverse che nessuno ha chiesto, per un
caso — sommare un viaggio aziendale e uno personale — che nessuna schermata produce. Dove il numero
si mostra, a non disegnare le due voci spente è l'interfaccia: `TripSummaryDetails` non le costruisce
affatto, invece di mostrare due zeri che direbbero «questo viaggio ha un autista che costa niente».

**La sovrapposizione con `optimizer.costPerKm` esiste e resta.** Quella funzione somma già solo tre
voci a valle, quindi passarle `activeItems` non cambierebbe un centesimo, e non gliela si passa. Da
oggi ci sono però **due** meccanismi che escludono le stesse due voci per due ragioni diverse: là
perché il fisso è per viaggio e l'autista si paga a tempo che lì non si conosce ancora, qui perché il
titolare quelle voci non le paga affatto. Chi un domani ne unificasse uno dei due, unifichi anche i
motivi.

### Il consumo si misura, e il confronto smette di essere tautologico

**Scelta:** `Vehicle` prende `actualConsumptionKmPerL` e `actualConsumptionKwhPer100Km` — i gemelli
**misurati** dei due dichiarati — più `batteryCapacityKwh`. `energyUse` di `src/services/costs.ts`
preferisce il misurato quando c'è, ed è l'unica riga in cui la scelta si prende.

**Il difetto che questo chiude era già a schermo, e nessuno lo vedeva.** Il confronto «consumo
dichiarato / effettivo» della scheda del mezzo era **tautologico**: i litri «effettivi» li ricavava
da `computeCost`, che li calcolava come `distanceKm / consumptionKmPerL` — cioè dal dichiarato
stesso. Lo scarto era **sempre zero** su ogni mezzo `combustion` e `hybrid`, e uno zero lì si legge
come una conferma. Con il misurato in mezzo, i chilometri per litro ricostruiti sono quelli veri, e
quello scarto comincia a significare qualcosa — **anche sui mezzi aziendali**, dove il difetto c'era
da sempre.

**Il limite va conosciuto, ed è lo stesso genere di difetto che D33 esiste per impedire.**
`computeCost` legge sempre il valore **corrente** del mezzo: correggere il consumo reale
**rivalorizza all'indietro** ogni viaggio già registrato di quel mezzo, perché questo numero non è
storicizzato come lo è un `FuelPrice`. Non è una classe nuova — `consumptionKmPerL` e
`costPerKmExtra` si comportano già così — ma **questo campo nasce per essere corretto nel tempo**,
quindi lo si incontra spesso invece che quasi mai. Il rimedio scelto non è un divieto né un dialogo
di conferma — è un campo fra venti dentro un form che salva tutto insieme — ma la conseguenza
**scritta accanto al campo**, con il numero dei viaggi che cambieranno valore. Storicizzarlo per
davvero è la stessa domanda del registro dei pieni, e vale un blocco.

### Il registro dei pieni e i motocicli escono, e le due uscite hanno motivi opposti

**Il registro dei pieni non entra**, ed è una decisione del committente con un argomento che regge da
solo: **un «pieno» non è un'unità sola**. Un'auto a gasolio compra litri, una elettrica kilowattora,
il metano si vende a chilogrammi, e un plug-in compra tutte e due le cose nello stesso mese. Un
registro fatto bene vuole una riga per **vettore energetico**, non una per rifornimento — ed è
esattamente la separazione che D33 ha già dovuto fare tenendo `fuelLiters` ed `energyKwh` in due
campi distinti. Vale un blocco, non una casella, e la condizione che lo farebbe entrare è scritta nel
[README](README.md) fra le voci fuori sequenza.

**I motocicli sono cancellati**, e con loro cade la terza decisione dello Step 15 — quella sul
profilo di percorso — perché non ha più un soggetto. Un garage contiene **le tipologie da patente B**,
cioè quelle che il calcolo del percorso tratta già come automobili: il criterio è una proprietà che i
mezzi hanno di loro (`routingProfile === 'driving-car'`) e non un elenco scritto a mano, quindi non
va tenuto allineato a nessuna seconda lista.

**Ed è la ragione per cui il comparatore può riusare l'itinerario invece di ricalcolarlo per mezzo**,
che è il vincolo più stretto di tutto il blocco. La chiave di cache di `calculateRoute` contiene
`restrictionsOf(vehicle)` — altezza, larghezza, lunghezza, massa, carico per asse — **anche sul
profilo `driving-car`, dove quei valori non vengono nemmeno spediti a OpenRouteService**. Tre
automobili di misure diverse sullo stesso itinerario produrrebbero quindi tre richieste con corpo
identico e tre risposte uguali, bruciando tre volte la quota per un confronto solo. `compareVehicles`
riceve distanza e durata **già calcolate** e le valorizza N volte: l'eccezione dello Step 15 — «se i
mezzi hanno vincoli di sagoma diversi il percorso cambia davvero» — resta vera e qui non si applica.
Il giorno in cui un garage potesse contenere un mezzo pesante, quella è la riga da rileggere.

---

## D40 — Il blocco 9 bis: un percorso che non tiene niente in ostaggio, e un avanzamento che non si scrive

Sei scelte del blocco 9 bis. Le prime tre sono di impianto e si spiegano insieme — dove vive il
percorso, come ci si arriva, dove sta il suo avanzamento; le altre tre sono di dettaglio, e ognuna
nasce da un vincolo che il codice esistente poneva già.

### Il percorso è una rotta **fuori** da `AppLayout`, e la posizione è il suo significato

**Scelta:** `/inizia` è una rotta **sorella** di `AppLayout`, non una sua figlia — la prima e unica
del progetto. Non eredita barra laterale, selettore del titolare, `ConfirmProvider` né l'effetto che
applica il tema.

**Perché.** Il percorso esiste perché chi apre l'applicazione per la prima volta non sa quale delle
dieci voci di menu aprire per prima. Mostrargliele intorno mentre glielo si spiega è la
contraddizione più diretta possibile, e il selettore in alto direbbe per giunta «Nessun titolare».

**L'alternativa scartata era una fase di avvio nuova**, sul modello di `'first-run'`, e va detta
perché sembra la strada naturale: `AppRoot` fa già uno `switch` su `StartupPhase` e monta schermate
fuori dal router. Non regge sul secondo requisito: lo stesso percorso deve riaprirsi da «Nuova
azienda» e «Nuovo garage», cioè **dentro** l'applicazione, dove una fase di avvio non torna più.
Una rotta lo copre in tutti e due i casi; una fase in uno solo.

**Il costo si paga in due punti, ed è dichiarato.** `ConfirmProvider` sta dentro `AppLayout`, quindi
nessun passo può chiamare `useConfirm` — è il motivo per cui il passo dei prezzi **non** riusa
`FuelPricesCard`, che monta lo storico e da lì chiede una conferma. E l'effetto del tema viveva
anch'esso in `AppLayout`: è uscito in `useThemeClass()`, che ora chiamano tutti e due.

### `history.replaceState` prima che il router nasca, e il router che nasce quando serve

**Scelta:** dopo «Parti da zero», `beginGuidedSetup()` scrive la riga delle impostazioni e poi
riscrive l'indirizzo con `history.replaceState`. `createBrowserRouter` non si costruisce più al
caricamento del modulo: lo costruisce `appRouter()`, chiamata da `AppRoot` nel ramo `'ready'`.

**Perché la seconda metà esiste, ed è un difetto misurato e non previsto.** La prima versione aveva
il solo `replaceState`, e a schermo si vedeva `/inizia` nella barra degli indirizzi e **il cruscotto
vuoto sotto**. `createBrowserRouter` fotografa `window.location` nell'istante in cui lo si
costruisce, e quell'istante era l'`import` di `AppRoot` — cioè l'avvio dell'applicazione, prima che
qualcuno scegliesse alcunché. Riscrivere l'indirizzo dopo non lo osservava nessuno.

**Perché non `router.navigate`**, che sarebbe la risposta ovvia: in fase `'first-run'` il
`RouterProvider` non è montato, quindi il router non è inizializzato, e navigare su un router fermo
non porta da nessuna parte. **Perché non un `loader` che rediriga da `/`**: farebbe anello con «Lo
faccio dopo», che dal percorso porta proprio al cruscotto.

**E la schermata di primo avvio non cambia di una parola.** Cambia solo la funzione passata a
`choose('empty', …)`, che ha già la forma richiesta. Le sue tre strade e il suo avviso sulla perdita
dei dati sono il rimedio a un danno misurato ([D28](#d28--la-tenuta-dei-dati-primo-avvio-esplicito-e-ciò-che-non-entra-nel-backup-esce-da-dexie)),
non un'introduzione — e il cappello «Cominciamo» sta **dopo** la scelta, dove non può più confondere
un primo avvio con uno sfratto.

### L'avanzamento non si scrive da nessuna parte: si deduce dall'archivio

**Scelta:** non esiste un campo «primo avvio completato». `useSetupProgress()` fa **una sola**
`useLiveQuery` che legge impostazioni, titolari, sedi e mezzi, e risponde `undefined` finché
l'archivio non ha risposto.

**Le due alternative sono entrambe sbagliate, e per due motivi diversi.** In `Settings` non ci può
stare: è una riga sola per tutti i titolari, e il criterio di `CLAUDE.md` è «se cambiando azienda la
risposta cambia, non appartiene lì». In `localValue` nemmeno: sopravvivrebbe a uno sfratto del
browser e **lo nasconderebbe**, che è precisamente il difetto che D28 esiste per togliere. La
domanda ha già la propria risposta dentro l'archivio — un titolare, una sede attiva, un mezzo
attivo — e una risposta dedotta non può mentire su un titolare cancellato a mano.

**`undefined` mentre carica non è pignoleria.** Gli altri hook ripiegano su `[]`, che è
indistinguibile da «non ce n'è nessuno»: un riquadro che decidesse su quel valore lampeggerebbe «ti
manca una sede» a chi ne ha tre, ed è la stessa trappola che `TripFormDialog` documenta sul proprio
precompilamento. Per lo stesso motivo la lettura è **una** e non quattro: quattro sottoscrizioni
possono rispondere in quattro momenti, e il riquadro direbbe cose diverse a ogni fotogramma.

**Il passo iniziale si calcola una volta sola**, e non è la stessa cosa: `SetupPage` aspetta che
`progress` esista e solo allora monta `SetupFlow`, che tiene il passo in `useState`. Derivandolo dai
dati, «Indietro» tornerebbe avanti da solo un istante dopo, perché il passo appena confermato
risulta fatto.

### Il percorso modifica solo ciò che ha creato lui

**Scelta:** un passo obbligatorio già soddisfatto da una riga che **non** è nata in questa
esecuzione non si attraversa, né avanti né indietro; e le righe si filtrano sul titolare corrente
prima di guardarle.

**Le due falle erano vere e sono state trovate misurando, non leggendo.**

La prima l'ha trovata il `critic`: chi archivia l'unica sede di un'azienda che ha già dei mezzi
torna al passo 2, lo conferma, e si ritrova al passo 3 con un **mezzo vero** precompilato sotto il
titolo «Il primo mezzo» — un aggiornamento in silenzio dove tutto dice «creazione». Il rimedio non è
un'etichetta più onesta: è non attraversare affatto quel passo.

La seconda è emersa provando il secondo ingresso: creando la **seconda** azienda, il passo 2 mostrava
la sede della **prima**, già compilata, e alla conferma l'avrebbe aggiornata. `useLiveQuery`
restituisce l'elenco precedente finché la query nuova non ha risposto, e `companyId` era appena
cambiato. Il filtro `item.companyId === companyId` costa una riga e chiude la classe intera.

**E l'invariante della sede predefinita ha ora un secondo custode.** `depotRepo` non la conosce —
vive dentro `DepotFormDialog`, con il debito già dichiarato nel suo commento — quindi il percorso la
mantiene allo stesso modo, leggendo **anche le sedi archiviate**: una sede archiviata conserva il
proprio `isDefault`, e ripristinandola sarebbero due predefinite fra cui `TripFormDialog` sceglie la
prima che trova. Spostare l'invariante dentro `depotRepo` con una transazione resta da fare, e ora
gli scrittori sono due invece di uno.

### Il passo del mezzo chiede cinque campi, e lo decide lo schema

**Scelta:** tipologia, nome, targa, alimentazione, consumo. L'alimentazione muove anche la
motorizzazione nei **due casi puri**: elettrico vuol dire `powertrain: 'electric'` e un consumo in
kWh/100 km; gli altri quattro carburanti restano `combustion`.

**Il piano ne chiedeva tre**, e i due in più non sono un allargamento: `vehicleDraftSchema` rende
obbligatorio anche `name`, quindi un passo che chiedesse la sola targa fallirebbe la validazione **in
silenzio**; e senza l'alimentazione il passo dopo chiederebbe il prezzo del gasolio a chi ha
un'auto a benzina, perché il predefinito di ogni tipologia del catalogo è `diesel`.

**Il legame fra i due campi sta in un posto solo**, e il motivo è che il `superRefine` dello schema
decide che cosa è obbligatorio guardando `powertrain` e non `fuelType`: se i due si separassero, un
mezzo dichiarato «Elettrico» potrebbe salvarsi senza consumo in kWh e **costare zero di energia su
ogni viaggio**. Per la stessa ragione la deduzione si rifà anche dopo un cambio di tipologia, che
riscrive `fuelType` fra i predefiniti di catalogo senza toccare la motorizzazione: oggi nessuna delle
otto tipologie nasce elettrica, quindi non cambia niente — il giorno in cui una lo fosse, cambierebbe
tutto e nessuno se ne accorgerebbe.

**Limite dichiarato:** ibrido e plug-in non si scelgono qui. Sono i due casi con **due** fonti di
energia da dichiarare, e stanno nel form completo.

### Le illustrazioni cambiano griglia per restare nella stessa famiglia

**Scelta:** le sei illustrazioni grandi usano `viewBox 0 0 96 96` invece del `0 0 24 24` delle icone
dei mezzi, con lo stesso `strokeWidth: 1.6`, `currentColor` e nessun riempimento.

**Perché non la stessa griglia, che sembrerebbe la scelta coerente.** `iconBase()` fissa il tratto a
1,6 su una griglia 24: ingrandita a 96 px di lato, quella stessa istruzione rende un tratto da
**6,4 px**, quattro volte quello delle icone accanto. La famiglia grafica è il tratto che si
**vede**, non il numero scritto nel file: con la griglia alla misura del disegno, 1,6 resta 1,6 a
schermo. Nessuna eccezione a [D12](#d12--identità-visiva-monocromatica) — nessun esadecimale, nessun
token di stato, e i passi fatti si distinguono per **forma** (la spunta) e non per colore.

### Che cosa questo blocco non chiude

- **Il percorso non chiede logo, partita IVA, contatti e sede fiscale.** Un titolare nato da qui ha
  quei quattro campi vuoti finché non li compila dal form del titolare, che resta al suo posto **per
  la modifica**. È il prezzo di un primo passo che chiede due cose sole, ed è il passo che sta
  davanti a tutti gli altri.
- **La «sede base» del mezzo resta vuota**: `Vehicle.depotId` serve a distinguere fra più sedi, e con
  una sola non distingue niente. Scriverlo qui sarebbe un campo mai chiesto né confermato — lo stesso
  difetto che il blocco 9 ha appena tolto dalla scheda del mezzo.
- **Il passo della chiave non ha una conferma da intercettare.** `setOrsApiKey` scrive a ogni tasto,
  perché la chiave sta in `localStorage` e non in una tabella: «Salta» non annulla ciò che si è già
  digitato, e la schermata lo dice invece di lasciarlo scoprire.
- **I nove pulsanti spenti senza spiegazione restano nove.** `disabled={!companyId}` in cinque
  schermate, più `disabled={!depotId}` nel form del viaggio. Il rimedio di questo blocco è il
  riquadro del cruscotto — che quei nove casi li previene tutti per l'utente nuovo — non un giro su
  nove schermate per l'utente che ci arriva da un'altra strada.
- **Dopo un ricaricamento «Indietro» salta ai passi che il percorso non ha creato in questa
  esecuzione**, quindi da «Prezzi» torna a «Chi sei». È la conseguenza voluta della regola qui sopra,
  e va saputa: per rivedere una sede già salvata si passa da «Punti di partenza», non dal percorso.

### Un difetto trovato misurando, e l'ottava trappola del metodo

Oltre alle due falle già raccontate, la misura delle schermate ne ha prodotta una terza che non è un
difetto del codice ma del **metodo**: un controllo **disabilitato** risulta sempre `0/4` bersagli
raggiunti, perché `Button` porta `disabled:pointer-events-none` e `elementFromPoint` restituisce il
genitore. Il pulsante «Verifica» della chiave nasce spento — il campo è vuoto — e a tutte e cinque le
larghezze compariva come bersaglio sotto misura pur essendo 84×44, il doppio del minimo. Si legge dal
`box`, e si toglie compilando il campo che lo accende. È registrata nella skill `measure-screen` e in
testa a `scripts/measure-screen.js`, dove sono le altre sette — e vale identica su `/settings`, che
nessun blocco recente ha toccato.

---

## D41 — Il blocco 11, aperto in anticipo: un programma che tiene i dati, e i nomi che non si cambiano

Il 9 novembre 2026 il committente ha chiesto Electron **adesso**, prima del blocco 10 e **solo per
Windows**, con il motivo scritto: «è più facile per me mantenere salvati i dati fino a quando
facciamo 10 e 12». Questa decisione dice che cosa quella richiesta scavalca, che cosa lascia com'è, e
che cosa si è misurato prima di scrivere codice.

### Che cosa scavalca, e che cosa no

**Scavalca due giudizi.** [D27](#d27--il-futuro-del-database-resta-aperto-e-questo-è-ciò-che-si-fa-intanto)
aveva scelto di **non** anticipare Electron e aveva chiamato la forma ridotta — guscio con IndexedDB
invariato — «innocua ma compra poco». E l'ordine di [D14](#d14--il-piano-si-ordina-per-lavoro-non-per-numero)
metteva il desktop dopo l'export. Qui decide il committente, e il motivo è suo: chi installa un
programma ha i dati in una cartella sua e non in un browser che può svuotarli.

**Non scavalca la domanda di D27**, che resta aperta: _chi installa e chi apre da un link devono
vedere gli stessi dati?_ Il programma desktop ha un archivio **proprio**, non condiviso con quello del
browser, e un backup resta l'unico modo di portare i dati dall'uno all'altro. [R03](rischi-e-note.md)
non si chiude per chi apre dal browser, e il primo vincolo di D27 — **il browser conta** — resta vero:
`npm run dev` e l'applicazione web non sono cambiati.

### Perché basta un guscio, e non serve toccare lo strato dati

Verificato in una prova isolata e poi sul programma vero, su Windows 11 con Electron 45.2.3:

- **IndexedDB persiste fra un avvio e l'altro** con lo schema `app://truck-track`: un contatore scritto
  vale 0, 1, 2 in tre avvii di fila, e i dati dimostrativi caricati ci sono ancora dopo aver chiuso e
  riaperto il programma.
- **`navigator.storage.persisted()` vale `true` al primo avvio**, senza chiederlo. È l'esatto
  contrario del browser, dove Chromium risponde no in silenzio: lo sfratto che D27 descriveva
  («lo sfratto prende tutto») qui non si presenta. Zero righe di `src/db/` cambiate.

### L'origine non si cambia mai, e nemmeno il nome della cartella dei dati

**`app://truck-track` è l'origine con cui Chromium indicizza IndexedDB.** `file://` ne avrebbe una per
ogni percorso, e spostare la cartella del programma farebbe sparire l'archivio. Lo schema è dichiarato
privilegiato — `standard` perché il router usa la cronologia del browser, `secure` perché MapLibre
vuole un contesto sicuro, `supportFetchAPI` — e `electron/protocol.ts` serve `dist/`.

**Il nome della cartella dei dati è `productName` di `package.json`**, cioè «Truck Track»
(`%APPDATA%\Truck Track`), e **non** il `productName` della configurazione di electron-builder: la
prova isolata ha dato `spike-tt` per questo. Cambiare l'uno o l'altro **non dà nessun errore**: il
programma riparte vuoto, con l'archivio vecchio ancora sul disco e irraggiungibile. Per questo un test
(`electron/identity.test.ts`) fissa entrambi, e cambiarli costa una decisione e non una svista.

In sviluppo i dati stanno in «Truck Track (sviluppo)», e a dirlo è **`ELECTRON_RENDERER_URL`**, non
`app.isPackaged`: lo stesso eseguibile può girare non impacchettato sulla build di produzione
(`npm run electron:start`), e lì i dati sono quelli veri.

### Il renderer di produzione non lo costruisce electron-vite

**electron-vite forza `base: './'` nella build di produzione del renderer**, ignorando quello
dichiarato (`node_modules/electron-vite/dist/chunks/lib-DoUt4oMD.js`, riga 571). Con un router a
percorsi, su `/fleet/abc` lo script cercato in `/fleet/assets/…` riceve la pagina HTML, e l'errore è
un «MIME type text/html» che non dice niente. **Misurato**, non dedotto.

Quindi: il renderer di produzione è la build Vite di sempre (`npm run build` → `dist/`, base `/`),
servita da `app://`; electron-vite costruisce **solo il processo principale e il preload**, e il
renderer compare nella sua configurazione solo in sviluppo, dove riusa `plugins` e `resolve` di
`vite.config.ts` invece di ridichiararli. L'avviso «renderer config is missing» in produzione è
atteso. Il gestore dello schema **non** risponde con la pagina HTML a un percorso che ha
un'estensione: uno script mancante deve fallire come tale.

### La finestra, e ciò che la pagina non può fare

`contextIsolation` e `sandbox` accesi, `nodeIntegration` spento. Misurato dentro la pagina: `process`
non esiste e `require('fs')` non espone `readFileSync`. La navigazione fuori dall'origine è bloccata, e
i collegamenti `https` — le attribuzioni di MapLibre — si aprono nel browser di sistema; gli strumenti
per sviluppatori ci sono solo in sviluppo. `resolveAssetPath` rifiuta `..`, barre rovesce (su Windows
`..\` risale come `../`), lettera di unità, byte nullo e codifiche rotte, ed è coperta da test.

**Il preload non espone niente alla pagina.** Ha un lavoro solo, a senso unico: osserva la classe
`dark` sull'elemento radice e dice al processo principale quale tema è acceso, che colora la barra del
titolo di conseguenza (`nativeTheme.themeSource`) e lo ricorda in `theme.txt` perché la barra abbia il
colore giusto già al primo disegno. **`src/` non sa di Electron e non cambia una riga.** Verificato in
entrambi i temi. È costruito in CommonJS: un preload in una finestra isolata non può essere un modulo
ES.

### Che cosa si è trovato misurando

- **`await app.whenReady()` al livello più alto di un entry ESM non finisce mai**: Electron emette
  `ready` dopo aver caricato il modulo. Va scritto `.then`, e il commento sta in `main.ts`.
- **Una finestra fuori schermo non può essere più grande dello schermo**: Electron la riduce in
  silenzio e l'immagine esce ritagliata e stirata. `scripts/make-brand-assets.mjs` sceglie una scala che
  ci stia e **ricontrolla la misura catturata**, e chiede il rettangolo del contenuto perché Windows 11
  disegna un bordo di 1 px anche alle finestre senza cornice.
- **La finestra cresceva a ogni avvio.** Passare posizione e misura al costruttore la faceva crescere di
  6-7 px; impostarle dopo la creazione la riduceva a 1-2 px, per l'arrotondamento di Electron fra pixel
  fisici e indipendenti dalla scala (schermo al 110%). Misurato: 1073 → 1079 in quattro cicli. La
  correzione vera è **ricordare solo ciò che l'utente ha cambiato**, con una tolleranza di 4 px
  (`hasChanged` in `electron/windowBounds.ts`): quattro aperture senza toccare niente lasciano il file
  identico, e uno spostamento vero si salva.
- **Un download dal collegamento `<a download>` apre la finestra di salvataggio di Windows**, ma la
  intitola con l'indirizzo interno (`blob:app://truck-track/…`). `electron/downloads.ts` le dà un titolo
  leggibile, la cartella Documenti e il filtro sul tipo di file. La scelta di dove salvare resta
  all'utente: un backup che finisce in una cartella che nessuno ha scelto è un backup che nessuno
  ritrova.
- **Dall'origine `app://truck-track`** Nominatim e i tasselli cartocdn rispondono 200, e il preflight
  CORS di OpenRouteService risponde `Access-Control-Allow-Origin: *` identico a quello che dà a
  `http://localhost:5173`. MapLibre disegna con WebGL 2 e il pianificatore si apre.
- **`npm install electron` non ha scaricato il binario** su questa macchina: serve
  `node node_modules/electron/install.js`. È scritto nello Step 11.
- **L'installazione ha spostato 17 pacchetti già presenti** — `rolldown` da 1.2.4 a 1.2.18,
  `@oxc-project/types`, `@jridgewell/sourcemap-codec` — dentro i loro intervalli di versione, perché
  electron-vite ne chiede di più recenti. Tipi, test e build passano; si dichiara perché `rolldown` è il
  bundler della build web.

### La revisione del `critic`: nessun rischio per i dati, otto difetti veri, corretti

Il `critic` ha letto tutti i file di `electron/` e non ha trovato **niente che perda o corrompa dati
dell'utente** né un buco di sicurezza sfruttabile senza già controllare uno script nella pagina. Ha
trovato difetti nel percorso di errore e nei casi limite, che si sono corretti nello stesso blocco:

- **`.then(start, onRejected)` non vede le eccezioni lanciate da `start`.** Se `start` lanciava, il
  processo restava vivo senza una finestra e con il blocco di istanza singola preso: ogni apertura
  successiva «non partiva» più. Ora `.then(start).catch(failStart)`, che chiude con `app.exit(1)`.
  Stesso difetto nello script delle immagini, dove `window-all-closed` vuoto lo lasciava appeso.
- **Il tema nativo faceva chiaro, scuro, chiaro a ogni avvio** per chi aveva scelto il chiaro: il
  preload riferiva lo stato iniziale, `class="dark"` fisso di `index.html`, prima che l'applicazione
  lo cambiasse. Ora il preload riferisce solo i **cambi**, una volta sola e a cose assestate (2 s)
  lo stato vero, che corregge il caso raro in cui il tema ricordato e quello dell'archivio
  divergono; il processo principale ignora un tema uguale a quello acceso, e non scrive più su disco
  a ogni messaggio.
- **«Chiuso alla radice» era vero solo per la finestra non toccata.** Se l'utente ne spostava una,
  si salvavano anche larghezza e altezza rilette, già gonfiate. Ora `settleBounds` tiene, **per ogni
  lato** che non si è mosso oltre la tolleranza, il valore già nel file. Misurato su finestre vere:
  quattro sessioni con uno spostamento di 33 px lasciano larghezza e altezza a 1073×692.
- **Una finestra salvata massimizzata su un monitor scollegato si apriva non massimizzata**, perché
  «massimizzata» dipendeva da `bounds`. `planOpening` lo decide in un posto solo e lo prova; la misura
  predefinita si stringe all'area di lavoro, perché 860 di altezza esce da un 1366×768.
- **La finestra «Informazioni» diceva «nella cartella del programma»**, ma i dati stanno in
  `%APPDATA%\Truck Track`: chi la leggeva poteva credere che disinstallare toccasse i dati.
- **`resolveAssetPath` lasciava passare** i due punti oltre il primo segmento (flussi NTFS come
  `app.js::$DATA`, che restituiscono lo stesso file), i nomi riservati ai dispositivi (`/CON`, `/nul.js`)
  e i punti o spazi finali. Nessuno usciva dalla radice, ma ora sono rifiutati e provati.
- **Il gestore dello schema** trasformava ogni errore di `stat` in «non è un file», cioè nella pagina HTML:
  ora solo `ENOENT` e `ENOTDIR` lo sono, e ogni altro errore diventa un 500 che lo dice.
- **Mancavano `will-redirect` e `render-process-gone`** (una finestra vuota senza spiegazione se la
  pagina muore con la mappa); in sviluppo l'identificativo di Windows è `.dev`, così non si raggruppa
  con il programma installato; `ELECTRON_RENDERER_URL` si ignora nel programma impacchettato; e i test di
  `electron/` girano in `node` e non in jsdom, con quelli che mancavano a `rememberWindow` e a
  `windowStateFile`.

**Che cosa non si è corretto, e il motivo.** Un gestore dei permessi che nega tutto potrebbe rompere
`navigator.storage.persist()`, da cui dipende ciò che l'archivio dichiara: **prima si misura**, e
sta in una casella dello Step 11 insieme a una CSP e a `will-frame-navigate` — difese in profondità,
non sfruttabili oggi. Il menu contestuale è una funzione, non un difetto, ed è un'altra casella. E i
guardrail **non coprono `electron/`**: lo script misura solo `src/` e l'hook solo `/src/`; estenderli
va fatto insieme alla correzione dei percorsi con `/` su Windows, e `net.fetch(` farà scattare un falso
positivo di H5.

### Le tre dipendenze

`electron`, `electron-vite` ed `electron-builder`, tutte MIT e **solo `devDependencies`**: zero peso sul
bundle web. Sono quelle che lo [Step 11](11-electron.md) già nomina e che il committente ha chiesto.
Manutenzione attiva (Electron 45.2.3, electron-vite 6.0.0, electron-builder 26.18.0), electron-vite
dichiara Vite 8 fra i peer. **Il costo che non si vede nel bundle:** Electron scarica un binario di
oltre cento megabyte per chiunque installi le dipendenze.

### Che cosa resta aperto, con la condizione

- **L'installatore è la prima alpha, 0.0.1, non firmata**: Windows mostrerà «Editore sconosciuto».
  Misurato: `Truck Track Setup 0.0.1 alpha.exe` pesa 122 MB, e `app.asar` solo 2,6 MB con 31 file e
  nessun `node_modules` (`'!node_modules'` in `files` funziona: React, MapLibre e il resto sono già
  dentro `dist/`). Si costruisce senza amministratore e senza errori di firma. **Provato con
  un'installazione silenziosa** in una cartella di prova: crea i collegamenti e la voce in «App
  installate», il programma installato parte con titolo, icona e versione giusti, e disinstallarlo
  toglie tutto e **lascia intatti i dati**. Le pagine visive della procedura le ha provate il
  committente installandola sul proprio computer («sembra essere ok»). Non provato: l'aggiornamento
  sopra una versione già installata, un'altra macchina.
- **La chiave di OpenRouteService va reinserita nel programma desktop.** Sta in `localStorage`, fuori dal
  backup per [D28](#d28--la-tenuta-dei-dati-primo-avvio-esplicito-e-ciò-che-non-entra-nel-backup-esce-da-dexie),
  e l'origine è nuova. Vale per chiunque porti i dati dal web al desktop.
- **I testi che dicono «browser»** — il primo avvio («L'archivio di questo browser è vuoto»), le
  Impostazioni, l'avviso di backup, la chiave — nel programma desktop non sono veri. D28 chiede che il
  titolo dica il fatto, quindi correggerli non la contraddice; non sono stati toccati perché il
  committente ha chiesto di lasciare il resto com'è, e **li ha rimandati ai prossimi step** il 9
  novembre 2026. Sono una casella dello [Step 11](11-electron.md), con le righe di codice e la
  condizione che la porta in un blocco.
- **Il salvataggio del backup è provato fino alla comparsa della finestra e al suo titolo, non fino al
  file scritto**, e l'importazione di un backup dentro Electron non è stata provata.
- **macOS**: menu, icone, DMG, firma e notarizzazione restano caselle aperte e dichiarate tali.
- **Su questa macchina `npm run verify` esce rosso per due difetti che c'erano già**: il checkout ha
  fine riga CRLF (`core.autocrlf=true`) e `format:check` segnala 387 file; e `scripts/guardrails.mjs`
  confronta percorsi con `/` e su Windows non riconosce `src/db/` e `src/services/`, quindi segnala
  quattro violazioni HARD che non esistono. **Misurato su `main` pulito**, quindi non dipendono da
  questo blocco. Tipi, test e lint passano, e i file nuovi sono formattati.

---

## D42 — L'export puro: formati scritti una volta, e un file che esce da un collegamento

Blocco 10, prima ondata ([Step 10](10-export.md)): **solo la parte pura**, senza interfaccia, senza PDF
e senza codice QR. Vive in `src/services/export/**` e in `src/lib/downloadFile.ts`. Nessuna
dipendenza nuova; `src/db/backup.ts` non è stato toccato (D31).

### Le scelte, con il motivo

- **Un solo modulo CSV, tre chiamanti** (tappe, rendiconto costi, serie dei grafici): è il criterio di
  D14, togliere lavoro doppio. Separatore **`;`**,
  perché la virgola è il separatore decimale italiano e Excel spezzerebbe `12,5` in due celle; **BOM
  UTF-8** in testa, altrimenti Excel apre il file in Windows-1252 e le accentate diventano `Ã¨`; fine riga
  **CRLF**, anche dopo l'ultima riga. Niente riga `sep=;`: sporcherebbe gli altri lettori.
- **Neutralizzazione delle formule**: un testo che comincia per `=`, `+`, `-`, `@`, tab o CR (anche dopo
  spazi) prende l'apostrofo, intestazioni comprese. Indirizzi e note li scrive chiunque e li apre un
  altro. I numeri non si toccano e `-0` diventa 0.
- **KMZ senza dipendenze**: `zip.ts` è uno scrittore ZIP minimo, **senza compressione** (metodo
  _stored_), con dentro solo `doc.kml`. Si rinuncia all'unico vantaggio del KMZ sul KML; per 50 tappe sono
  poche decine di kB. Il rischio è che un binario scritto a mano sbagli in silenzio: il test lo rilegge
  con un lettore indipendente, confronta il CRC con quello di Node e fissa il vettore noto
  `123456789` → `0xCBF43926`.
- **Google Maps**: il collegamento si divide in più collegamenti, ciascuno con un tetto di waypoint
  (`GOOGLE_MAPS_WAYPOINT_LIMITS`, predefinito `mobile`) e al massimo 2048 caratteri; ogni collegamento
  riparte dall'arrivo del precedente, quindi il giro è continuo. **Il tetto ufficiale oltre il valore
  usato non è verificato online**, ed è dichiarato nel commento: meglio un collegamento in più che una
  tappa persa in silenzio. Waze è `https://waze.com/ul?ll=lat,lng&navigate=yes`, dalla documentazione.
- **JSON del viaggio**: `TRIP_EXPORT_FORMAT_VERSION = 1`, **separata** da `BACKUP_SCHEMA_VERSION`.
  `parseTripExport` toglie il BOM, **riconosce un file di backup e lo rifiuta**, poi valida versione,
  schema e coerenza interna (id duplicati, titolare, viaggio, percorsi con mezzi e tappe presenti).
  `company` è costruita campo per campo: partita IVA e logo non finiscono nel file. Il file porta
  `PERSONAL_DATA_NOTICE`, come D25 pretende.
- **Download**: `<a download>`, mai `window.open(blob:…)`, che nel desktop il gestore delle finestre
  nega in silenzio. L'URL temporaneo si revoca dopo **60 s** (`OBJECT_URL_REVOKE_DELAY_MS`), non subito
  dopo `click()`: i 60 s sono un compromesso, **non una prova**.

### Stato delle caselle

**Nove `[~]` e nessuna `[x]`**: nessun utente può ancora ottenere un file, perché manca l'interfaccia.
Aperte: PDF (tre caselle) e stampa del cruscotto, copia degli indirizzi negli appunti, QR.

### Difetti e limiti

- `tripExportFile.test.ts` aveva 360 righe (H3): l'ultimo `describe` è passato in
  `tripExportFileDuplicates.test.ts`.
- **`downloadBackup` in `src/db/backup.ts` ha ancora la revoca immediata** (sospetto già noto,
  `backup.ts:34`): adotterà l'helper nella seconda ondata, perché `src/db/**` non era della pista.
- **Non verificato**: un GPX/KML/KMZ aperto in un navigatore reale, in Google Earth o in My Maps; il
  limite corrente di tappe di Google Maps; il download dentro Electron; il CSV aperto in Excel reale. Il
  `critic` non ha letto `geojson.ts` né i test.

---

## D43 — Il modello del vettore: righe che si aggiungono, zone dentro il listino

Blocco 10 bis, parte modello ([Step 19](19-confronto-vettore.md)), **senza schermata**. Dexie **4 → 5**,
file di backup **5 → 6**, due numeri diversi apposta (D31).

### Le cinque decisioni dello Step 19, prese dal committente come raccomandate

1. **Zona = insieme di regioni**, con la regione come identità predefinita.
2. **Più vettori nel modello**, uno solo in schermata finché non ne esiste un secondo.
3. **Listino datato**: riga che si **aggiunge**, come `FuelPrice` (D33).
4. **Un solo ingresso**, dalla tappa del pianificatore.
5. **Solo titolari aziendali**: `canHaveCarriers(kind)` è l'unico posto della regola, parente di
   `activeCostItems`, non un controllo a parte.

### La forma

- `Carrier` (`companyId`, nome, note, `archivedAt`) è archiviabile come le altre anagrafiche
  (D32). `CarrierRateCard` è una riga che si
  aggiunge; la correzione nello stesso giorno sostituisce la voce, come `fuelPriceRepo.setPrice`.
- **Le zone stanno annidate nel listino**, non in una tabella propria: la tariffa di una zona è datata
  col listino, e una tabella a parte ripeterebbe `validFrom` su ogni riga. Limite: l'id di una zona è
  stabile solo dentro il proprio listino.
- **Unità di base**: tariffe in €/kg (gli €/q.le solo a schermo); adeguamento carburante e IVA sono
  frazioni. **`null` su una tariffa di zona vuol dire «tariffa mancante»**, non zero; **`null` su una voce
  accessoria vuol dire «non nota»** (esce dall'imponibile, compare nell'avviso `unknown_accessories` e
  `complete` vale `false`); zero vuol dire «non applicata».
- `carrierRateCards` non porta `companyId`: un listino non cambia vettore e un vettore non cambia
  azienda. La cancellazione dell'azienda lo raggiunge passando dai vettori.
- **`version(5)` senza `upgrade()`**: le tabelle nascono vuote e nessuna riga cambia (criterio di
  D39). Il passo `fromV5` del backup aggiunge le
  due tabelle vuote. `region?` su `Place` e `Stop` è opzionale: **nessuna migrazione**. Vettori e
  listini **restano nel backup**, come la rubrica (D25).
- Lo schema si applica **alla scrittura nel repository**: un listino con l'IVA scritta `22` o con
  «Tosacna» non entra, altrimenti renderebbe il backup non più riapribile.

### Il calcolo

- Il prezzo al chilo si applica a **tutto** il peso, non a scaglioni; le soglie sono comprese nella
  fascia che chiudono. Ogni voce si arrotonda al centesimo come in fattura; l'imponibile è la somma
  delle voci arrotondate; l'IVA si calcola sull'imponibile.
- **`rateCardAt` non ripiega sul listino più vecchio**, divergenza voluta da `priceAt` / D33: là il
  ripiego protegge un consuntivo già mostrato, qui prima dell'offerta il prezzo non esiste e lo stato
  `no_rate_card` lo dice. La domanda si riapre con la casella «registrare il confronto».
- **L'avviso di soglia non continua** è un estremo inferiore (tariffa della fascia superiore × peso
  della soglia), senza la costante «+1 kg»: in Toscana dà 58,00 € e non 58,29. Con pesi interi c'è una
  finestra larga quanto un chilo di tariffa (0,29 €) in cui scatta anche se 201 kg non costano davvero
  meno: voluto, ma **da confermare con chi conosce il vettore**.
- Test sui valori della fattura: 390 kg in Toscana = 113,10 €, 550 kg in Puglia = 159,50 €, e le soglie
  (58,29 contro 60; 64,32 contro 80; 500/501). **I listini di prova sono costruiti all'indietro da quei
  soli valori, il resto è inventato e dichiarato tale** (`carrier.fixtures.ts`): nessun listino reale è
  nel repository né nel seme.

### Difetti misurati

- **`resetDatabase` elencava le tabelle a mano** e avrebbe lasciato **2 tabelle su 15** («Azzera» con
  dentro i prezzi di un'azienda vera): ora legge `BACKUP_TABLES`.
- **La cache del geocoder conserva il risultato già trasformato**: le voci scritte prima del campo non
  avrebbero mai avuto la regione per 90 giorni. `GEO_RESULT_SHAPE` è entrato nella chiave; costa una
  richiesta per ogni ricerca già fatta, una volta sola.
- Pelias, sui dati di Who's On First, per l'Italia chiama `region` la **provincia** e `macroregion` la
  regione: si legge `macroregion`, e `canonicalRegion` respinge le province. Nominatim restituisce nomi
  bilingui («Trentino-Alto Adige/Südtirol») e serve `addressdetails=1`; Pelias può rispondere in inglese
  («Tuscany»). **Tutto letto dalla documentazione e dal codice, non da una risposta reale**: i test usano
  risposte costruite. Se il formato fosse diverso, la regione resterebbe assente e si sceglierebbe a mano.

### Limiti e rimandi

- La regola sul garage vale solo in `carrierRepo.create`: un backup con vettori sotto un garage entra
  lo stesso, perché `importAll` riversa le tabelle intere. Luoghi e tappe già in archivio restano senza
  regione (riempirli costerebbe geocoding inverso, [R02](rischi-e-note.md)).
- **Per la seconda ondata (B2)**: salvare e scegliere a mano la regione (`StopSearchBox`,
  `TripPlannerPage`, `PlacesPage`, `PlaceFormDialog`, `LocationPicker`, che oggi copiano i campi a mano);
  i testi di `CompanyCard` e «Sostituisci tutto» devono nominare vettori e listini; l'arrotondamento
  sta privato in `carrierCost.ts` mentre la regola vuole un modulo unico (`src/lib/money.ts`;
  `analytics.ts:339` ha un suo `round` senza l'addendo 1e-7); **`src/entities/types.ts` è a 348 righe su
  350** e va spezzato prima di aggiungere altro.

---

## D44 — Il desktop: indurito, ma non ancora provato; e i guardrail su Windows

Blocco 11, rifiniture ([Step 11](11-electron.md)) e debito 11 di RIPRENDI-QUI.

### Gli strumenti

- **`.gitattributes` con `eol=lf`**: il repository contiene già LF (con `core.autocrlf=true` git converte
  al commit), il difetto era solo nella **copia di lavoro** CRLF, che faceva segnalare a `format:check`
  387 file. La copia di lavoro di `main` va riletta una volta (vedi sotto); non è stata rilettura
  automatica perché è un `reset --hard` su tutto il checkout.
- **Percorsi normalizzati** in `scripts/guardrails.mjs` e nel suo hook: su Windows i quattro falsi H4/H5 sono
  spariti, e `npm run guardrails` esce **verde** con lo stesso esito di Linux.
- **`electron/` è sotto i guardrail** (2.047 righe su 31 file): H1, H3, H4, H6 a zero. **H5 ha una chiamata
  dichiarata, non un file escluso**: `net.fetch(pathToFileURL(` in `protocol.ts`, una forma sola, così ogni
  altro `fetch` nello stesso file resta una violazione.

### L'indurimento della finestra

Gestori di richiesta e di controllo dei permessi che lasciano passare **solo `persistent-storage`** e solo
per l'origine `app://` (`permissionPolicy.ts`); CSP senza `unsafe-eval` e con la sola deroga
`style-src 'unsafe-inline'`; navigazione bloccata fuori da `app://truck-track` (`will-navigate`,
`will-redirect`, `will-frame-navigate`, `setWindowOpenHandler`); finestra con `contextIsolation` e
`sandbox`; menu contestuale puro e testabile. **Il motivo di lasciar passare `persistent-storage`** è la
difesa dei dati del committente: negarlo avrebbe tolto la richiesta di conservazione a `storage.persist()`.

### Difetti trovati

- 3 test su 550 stantii dopo il restringimento della forma lecita di `net.fetch`.
- **Difetti d'integrazione, trovati solo mettendo insieme le piste**: lo scanner degli host della CSP
  (un test che legge i sorgenti di `src/`) ha preso per un host un **URL scritto in un commento** di
  `runtime.ts` (pista D), e poi **cinque host nuovi** della pista A — Google Maps, Waze, i namespace XML di
  GPX e KML — che non vengono mai contattati. Ora il test li dichiara «solo link». È la lezione già
  scritta in RIPRENDI-QUI per i fan-out: due parti scritte in parallelo, composte senza allineare, si
  vedono solo a merge fatto.

### Non provato, da fare dentro il programma (`npm run electron:start`)

1. Tasto destro su un campo: taglia, copia, incolla, suggerimento ortografico.
2. Incollare la chiave di OpenRouteService col mouse.
3. La mappa si carica senza errori CSP in console: **`connect-src` non include `blob:`**, e se MapLibre
   legge URL `blob:` con `fetch` la mappa si rompe solo nell'app impacchettata.
4. `navigator.storage.persisted()` resta `true` dopo un riavvio. Il commento di `permissionPolicy.ts`
   dichiara una misura su Electron 45.2.3 e un test la fissa, ma **la misura non è stata rieseguita** in
   questa ondata.
5. Un link esterno non naviga dentro la finestra.

**Il `critic` ha approvato**; non ha aperto `.claude/hooks/**`. H2 resta non coperto dagli strumenti.

---

## D45 — I testi del desktop e i pulsanti spenti: il luogo si riconosce, non si dichiara

Blocco 10, pista D: la casella dello [Step 11](11-electron.md) sui testi che dicono «browser», e il debito 8.

### Il luogo in cui gira il programma

**Non esisteva un modo di saperlo**: il preload non espone niente alla pagina (scelta di sicurezza di
D41) e in
`src/` non c'era nessun controllo. `src/lib/runtime.ts` decide che è desktop se lo schema è `app:` **oppure**
lo user agent contiene `Electron/<n>`. Misurato su Electron 45.2.3: lo user agent è
`… Chrome/156 Electron/45.2.3 …` e nessun file di `electron/` lo cambia. **Lo schema da solo non basta**: con
`npm run electron:dev` la finestra mostra `http://localhost`. Un `window.isDesktop` avrebbe rotto la scelta di D41;
ora `src/` sa di Electron, ma leggendo due segni che la pagina già vede. Limite: un altro programma
Electron che ospitasse la pagina sarebbe preso per il desktop.

**Il lessico vive tutto in `src/lib/storageWords.ts`**, le due versioni a fianco. Le 15 frasi BROWSER sono
identiche a quelle di `main` (verificate con uno script contro `HEAD`). Le frasi desktop dicono «in questo
computer, in una cartella dell'applicazione», non promettono «al sicuro» e consigliano ancora il backup; un
test vieta nei valori desktop «browser», «sito», «navigazione privata» e «sicur».

### Il ripensamento su D41

D41 dichiarava che «il testo «browser» del primo avvio resta». **Il piano di questa ondata l'ha cambiato**: la
schermata di primo avvio nel desktop parla ora di «questo computer», e dice a chi usava la versione web che i
suoi dati sono rimasti là (si esporta un backup da lì e si importa qui: è vero, l'archivio è proprio). Il
committente deve confermare.

### I pulsanti spenti

`setupGaps.ts` ha le parole del cruscotto copiate alla lettera e `gatedBySetup(missing, id)` lega `disabled`
e `aria-describedby`; `SetupGapNote` è una riga **sempre visibile** (non un `title`) con un pulsante verso il
percorso guidato, e non si disegna finché `useSetupProgress()` è `undefined`. **Restano due copie delle
parole** (`setupGaps.ts` e `SetupChecklist.tsx`): un test di parità rende il cruscotto e rompe se divergono.

### Difetti trovati

- **I siti spenti erano dieci, non nove** (il primo grep su `!companyId` perdeva `MaintenancePage`, scritta
  `view.companyId`), e **nessun pulsante si spegne per mancanza di mezzi**: `TripFormDialog` non richiede un
  mezzo, quindi la nota del dialogo dice **solo la sede**. Il debito 8 è chiuso nel codice.
- In `FleetPage` l'«Aggiungi mezzo» dello stato vuoto **non era spento senza titolare**, e il clic non faceva niente.
- Un H4 vero introdotto e tolto: un test importava `@/db/db`.
- **Misurato**: primo avvio (lessico browser e desktop), le cinque pagine senza titolare, il dialogo del
  viaggio e `/settings`, alle cinque larghezze: **0 sbordo**, nessun bersaglio realmente sotto misura (restano
  le trappole 7 e 8 del metodo). **Non misurato**: il passo della chiave (cambia solo il testo di una nota).

### Limiti

Restano a dire «browser» o «altra scheda» nel desktop **8 messaggi** in file fuori dal perimetro:
`errorMessage.ts` (5), `imageResize.ts` (1), `AppRoot.tsx` (2): il debito 10 è **a metà**. La frase «non viene
mai inviata altrove» sulla chiave è falsa (va a OpenRouteService): era già nel testo originale ed è rimasta
identica. **Il testo nel programma desktop vero lo deve leggere il committente.**

---

## D46 — Cloud in sospeso: i dati restano locali, e prima della 1.0.0 si chiude tutto il resto

Decisioni del committente del 9 novembre 2026, durante la sessione di coordinamento del blocco 10.

### La risposta a D27

D27 chiedeva _chi installa il
programma e chi lo apre da un link devono vedere gli stessi dati?_ La risposta è **no**: i dati restano
**locali** a ogni installazione o browser, e si spostano con il **backup esportato e importato** che già c'è.
Il cloud ([Step 12](12-cloud-login.md), [Step 13](13-account-e-condivisione.md)) **resta nel piano, in sospeso**: si fa
più avanti, e non è più sulla strada della 1.0.0. Le due caselle dello Step 11 marcate come scommesse su D27
si chiudono di conseguenza.

### La 1.0.0

**È locale: Windows, non firmato, come ora** (desktop e/o browser). La firma di Windows, macOS e
l'aggiornamento automatico sono **uno step successivo, insieme al cloud**. L'installatore si costruisce solo
quando il committente lo chiede (`npm run dist:win`).

### Prima della 1.0.0 si chiude tutto il resto, residui a metà compresi

Ordine approvato, ogni blocco a piste parallele su file separati:

1. seconda ondata: A2 (menu «Esporta», foglio di viaggio, stampa) e B2 (schermata del confronto, debito 9);
2. **tenuta dei dati locale**: import con anteprima e conferma, tipi/Zod/enum, error boundary (Step 02, 01) —
   viene per secondo perché il backup è ora l'unico modo di spostare i dati;
3. **consuntivo** (Step 08) e registrazione del confronto (Step 19);
4. **mappa** (Step 05);
5. **itinerario e viaggi** (Step 06, con Tooltip e Table dello Step 01);
6. **ottimizzazione** (Step 07, più i parametri dello Step 08);
7. chiusura del desktop Windows, icona web, 1.0.0.

**Tre caselle rientrano `[-]` col motivo scritto, e si riaprono a una condizione:** Web Worker e barra di
avanzamento (il calcolo dura **8 ms** misurati; si riaprono oltre i mille punti), valuta e unità configurabili
(esiste una sola valuta; si riaprono con la seconda), interfaccia astratta dei repository (serve solo al
cloud; si riapre con lui). **La matrice distanze, con cache e suddivisione, si costruisce ma resta
spenta di default**: si attiva solo con la chiave inserita e con un avviso di quota, perché costa quota e la
stima locale decide già l'ordine delle tappe senza consumarne. Il [PDF](10-export.md) parte dalla stampa del
browser, senza libreria; il QR è una libreria piccola **da proporre** con peso, licenza e manutenzione.

### Che cosa ha insegnato il lavoro in parallelo

- **Quattro piste in parallelo consumano una finestra da cinque ore in una mezz'ora**: due volte il contatore è
  passato da circa 0–30% al 93–98% in 25–30 minuti, con quattro agenti, i loro supervisor e i loro critic.
  Una prova con **un solo agente Haiku** su un lavoro meccanico (sei controlli e un commit) ha usato circa
  89.000 token e circa due punti.
- **Fermare un agente non cancella i file**: restano nel suo worktree, e un agente fermato si riprende con
  il contesto intatto. Per questo le piste vanno istruite a **committare a ogni blocco coerente**: i commit
  provvisori `WIP` hanno salvato 28 file della pista A e 4 della C.
- **I difetti veri sono emersi all'integrazione**, non dentro le piste (D44): due test della CSP rossi per
  cose scritte da piste diverse. Un'integrazione per volta, con i controlli su `main` dopo ogni merge, li ha
  trovati e isolati.
- Il `git reset --hard` sull'intero checkout per applicare `.gitattributes` è stato **bloccato come pericoloso**
  dalla modalità automatica: va lanciato dal committente (D44).

---

## D47 — La stampa e il menu Esporta: il PDF è una stampa, e le voci si spengono con il motivo

Blocco 10, seconda ondata, pista A2 ([Step 10](10-export.md), interfaccia). Nessuna dipendenza nuova, nessun
QR. Vive in `src/features/export/**`, `src/print.css`, `src/lib/copyText.ts`.

### Le scelte, con il motivo

- **Nessuna libreria PDF** (D46): foglio di viaggio e riepilogo costi sono documenti HTML montati in un
  portale `#print-root` sotto `body` e stampati con `window.print()`; il PDF è «Salva come PDF» del browser.
  `src/print.css` nasconde la shell con CSS (`body > *:not(#print-root)`), **non** con `print:hidden` sparsi.
  Sulla carta è sempre nero su bianco: l'unico punto dove il tema non conta.
- **Il cruscotto si stampa com'è**, con la classe `print-page` su `html`, tolta e rimessa a `afterprint`, tema
  chiaro forzato e **attesa di 800 ms** perché i grafici si ridisegnino. **L'attesa è una stima, non una
  prova**: la stampa vera non è stata provata.
- **Il menu «Esporta» sta nell'intestazione del pianificatore** (le azioni sul viaggio intero), non nella
  toolbar. Legge con gli stessi hook di `useTripPlanner` ma **senza montarlo**, perché quello ha un effetto di
  ricalcolo automatico: `buildExportBase` è una **copia dichiarata** della composizione, confermata uguale dal
  `critic`. Se una delle due cambia, cambia anche l'altra: la strada giusta è estrarre una `buildParts`
  condivisa, ma sta in file della pista B.
- **Una voce senza dati resta, spenta, con il motivo scritto** (nessuna tappa; nessun percorso valido per
  rendiconto e riepilogo costi): sparire sembra un menu rotto, restare accesa produce un file vuoto. Un
  percorso invecchiato non conta come calcolato. Le avvertenze dei generatori escono come notifica dopo il
  salvataggio, e il pulsante dice «Preparato», non «Esportato».
- **I report esportano `ReportData` già filtrato**: un periodo, una fonte. Le colonne seguono `activeItems`
  (D39), e il nome del file porta il periodo.
- **`downloadBackup` passa da `downloadFile`** (revoca a 60 s): il sospetto di D42 su `backup.ts:34` è chiuso
  nel codice, **non provato dentro Electron**.

### Stato delle caselle

Step 10: **5/15 fatte** (GeoJSON, CSV tappe, CSV rendiconto, CSV grafici, copia indirizzi), **8 a metà**. Il
JSON del viaggio manca dell'**importazione**: `parseTripExport` esiste e nessuna interfaccia lo chiama.
Aperte con la loro condizione: **PDF con mappa statica** (serve un'immagine della mappa senza rete: tasselli
di Carto fuori dalla CSP, o un rendering su canvas) e **QR** (la libreria non è scelta).

### Difetti e limiti

- Il `critic` ha trovato due violazioni **H2** (`ShareLinksDialog`, `TripSheetPart`, più componenti per
  file): corrette. H2 resta l'unica regola che nessuno strumento misura.
- **Non verificato**: `window.print()` reale, la stampa del cruscotto con i grafici, il download dentro
  Electron, GPX/KML/KMZ in Google Earth, My Maps e navigatori, i link in Google Maps e Waze, il CSV in Excel
  reale, gli appunti fuori da jsdom. **Misurato**: `/` e `/reports` alle cinque larghezze e il pianificatore a
  375, 768 e 1024 px, **0 sbordo**; mancano il pianificatore a 1280 e il menu aperto.
- **Domanda aperta al committente**: note delle tappe e nome dell'autista finiscono nei file e nel foglio.
- `PrintPortal` chiude al ritorno di `print()` e non su `afterprint`; `useExportData` potrebbe esportare un
  viaggio vuoto nei primi millisecondi, prima che le query rispondano.

---

## D48 — Step 19, la schermata: un dialogo e non una pagina, e un confronto sull'imponibile

Blocco 10 bis, seconda ondata, pista B2 ([Step 19](19-confronto-vettore.md)). **Nessuna migrazione, nessun
rialzo del file di backup** (D31, D39): Dexie resta a 5, il file a 6.

### Le scelte, con il motivo

- **Ingresso unico dal dettaglio della tappa** (`StopDetailDialog` → `CarrierComparisonDialog`), nascosto se
  `!canHaveCarriers(kind)`: la decisione 4 di D43. Niente rotta, niente voce di navigazione.
- **Un modulo puro**, `src/services/carrierComparison.ts`, senza React né Dexie: le tre righe (vettore, mezzo
  proprio, mezzo proprio con autista) **sull'imponibile**, con il vettore mostrato escluso e incluso IVA.
  Confrontare un lordo con un netto darebbe ragione al mezzo proprio in silenzio. Il caso del foglio sta lì.
- **Il mezzo proprio è `compareVehicles`/`computeCost`, nessuna formula copiata**: «con autista» è `total`,
  «senza» è `total − driverCost`.
- **Il pedaggio inserito non cambia la firma di `computeCost`**: il modulo prende il breakdown con la stima e
  sostituisce `tollCost` e `total` fuori, riportando `tollSource: 'estimated' | 'entered'`, che la schermata
  mostra. Il costo di un viaggio resta una formula sola.
- **La portata è `exceedsCapacity`** in `assignmentConstraints.ts`, usata **anche** da `blockerFor`: il vincolo
  resta uno, condiviso con ripartizione e riverifica. Un mezzo oltre portata mostra il costo ma è escluso dal
  «più economico».
- **Il limite di ore è `CompanySettings.maxDayHours`, opzionale**, con il predefinito 10 in **un punto solo**
  (`maxDayHoursOf`), letto con `??` e mai scritto sulle righe vecchie: il criterio di D39 dice che nessuna riga
  risponderebbe male senza.
- **Km e ore senza una chiamata nuova**: l'itinerario calcolato **solo se è fatto della sola tappa**, altrimenti
  la stima in linea d'aria (con scarto e andata e ritorno) etichettata «stimato»; sempre modificabili a mano.
- **La regione si salva e si sceglie a mano**: la copia dei campi, prima a mano in cinque punti, è una funzione
  sola (`lib/pickedLocation.ts`); un luogo senza regione dà lo stato «regione mancante», **mai una tariffa
  inventata**. I luoghi e le tappe già in archivio restano senza regione (geocoding inverso: quota, R02).
- **Vettori e listino si gestiscono dall'interfaccia**, perché `carrierRepo` non aveva nessun chiamante: senza,
  la schermata era vuota. Tariffe di zona in €/q.le a schermo ed €/kg nel dato; campo vuoto = `null`.
- **`roundCents` è unico** in `src/lib/money.ts` (addendo 1e-7). **Conseguenza dichiarata**: i report ora
  arrotondano come la fattura al limite del centesimo; un test lo dice.
- **Debito 9 chiuso**: l'invariante «una sola sede predefinita» sta dentro `depotRepo`, in una transazione
  (`create`, `update`, `unarchive`), e `DepotFormDialog` e il passo 2 del percorso guidato non la mantengono più.
- **`src/entities/types.ts` spezzato** in `baseTypes`, `fleetTypes`, `tripTypes`, e resta **facciata di
  re-export**: circa 110 file lo importano e nessun import è stato riscritto.

### Stato delle caselle

Step 19: **16/21 fatte, 0 a metà** (erano 6/21 e una a metà). Restano le cinque fuori sequenza, ciascuna con la
sua condizione. Il costo mostrato quando il pedaggio è inserito dice «inserito»: il foglio ha sempre avuto quello.

### Difetti e limiti

- **Il caso del foglio è riprodotto al centesimo** (224,08 € di vettore, 266,65 € di mezzo proprio, 403,83 € con
  autista), **ma i suoi ingressi sono ricostruiti all'indietro** — 487,5 km, 85 km/h, 12,5 km/L, gasolio 1,75 €,
  0,12 €/km, pedaggio inserito 139,90 €, listino 0,27 €/kg oltre 500 kg più 10% più 5,19 € di DDT — perché il
  documento dello step non li riporta. **Sono dichiarati tali nel test.** Va rifatto con i dati veri del foglio.
- Il `critic` ha trovato e fatto correggere: un vincitore con autista a zero che diceva «Costano uguale», i
  negativi non limitati, un vettore archiviato a dialogo aperto. **Non ha letto** `rateCardDraft`, `ZoneEditor`,
  `RateCardFields`, `carrierCost` e i loro test.
- **Dubbi per il committente**: (1) oltre il limite di ore il mezzo proprio resta candidato a «Conviene», con
  il solo avviso; (2) con l'autista a zero le due righe del mezzo proprio coincidono.
- Il modulo del listino usa `useState` e non react-hook-form (un array di zone): l'eccezione è dichiarata.
  Aggiunge un `set-state-in-effect` al debito 4.
- **Non verificato**: Electron, la pagina `/places` e `PlaceFormDialog` a schermo, il flusso con più vettori,
  `CarrierManagementDialog` misurato da solo. **Misurato**: il dialogo del confronto alle cinque larghezze, 0
  sbordo, e il dialogo del listino con 20 zone a 375 px.

---

## D49 — Privacy dei file esportati e codice QR: ciò che esce dal programma non porta note né autista

Blocco 10, seconda ondata, pista A3 ([Step 10](10-export.md)). Una dipendenza nuova, `uqr`.

### La decisione del committente (10 novembre 2026)

**Le note delle tappe e il nome dell'autista compaiono nel foglio di viaggio stampato, non nei file che escono
dal programma**: CSV delle tappe e del rendiconto, GPX, KML, KMZ, GeoJSON e JSON del viaggio. Il motivo: sono
testo scritto per l'autista e dati di una persona, e un file gira fuori dal programma, dove nessuno lo controlla.

- **Il JSON del viaggio resta in formato 1**, senza rialzo di versione: `notes` è assente, `drivers` è vuoto. Lo
  schema non cambia, quindi **un file v1 scritto prima, con autisti e note, si rilegge ancora**: un test lo prova.
- **Restano nel JSON** `Trip.notes`, le note dei mezzi e quelle delle sedi: la decisione nomina solo le note
  delle tappe e l'autista (`Vehicle.driverId` è un id opaco). Il `critic` lo segnala; **decide il committente**.
- Un test per ciascuno dei sette formati dimostra l'assenza, e uno dimostra la **presenza** nel foglio stampato.

### Il codice QR

`uqr` 0.1.3 (MIT, **zero dipendenze**, tipi inclusi, rilascio del 3 aprile 2026). **Misurato sul pacchetto**:
10,2 kB minificato, **3,9 kB gzip**, nessun `eval` né `new Function` (la CSP non ha `unsafe-eval`), nessuna API di
rete o del DOM, funziona senza DOM (test in Node). Un URL da 2000 caratteri con correzione d'errore media **entra**
(matrice fino a 177 moduli); oltre la capienza della versione 40 (3000 caratteri) lancia un errore, che il pulsante
passa a `showError`. Un QR **a richiesta per ogni collegamento** (Google Maps per pezzo, Waze per tappa), in SVG
`currentColor`, senza nessuna chiamata di rete. `qr.ts` è puro, `QrCode.tsx` disegna.

### La terza eccezione grafica, di leggibilità

**Il QR è nero su bianco in ogni tema**: uno scanner non legge un QR a colori invertiti. Registrata in `CLAUDE.md`
accanto alla traccia sulla mappa e alle serie dei grafici, come quella regola pretende.

### Limiti

**Non provato con uno scanner reale**, né il QR in tema chiaro (provato solo lo scuro). Il contrasto del pulsante
premuto (`bg-surface-2` su `Button`) va controllato a occhio. **Misurato**: il dialogo dei collegamenti con il QR
aperto alle cinque larghezze, 0 sbordo, 0 bersagli sotto misura; il QR è 224×224 px.

---

## D50 — La ricerca di un indirizzo preferisce la zona della sede, e non esclude niente

Fuori dagli step: richiesta del committente del 10 novembre 2026 («migliorare la ricerca nella pianificazione
con le mappe che abbiamo»). **Nessun provider nuovo**: R08 dice come si valuterebbe, e Google Maps resta scartato.

### Il difetto, misurato

La ricerca mandava solo il testo, su tutta Italia. Una prova reale su Nominatim con «via roma 12»: **senza zona**
i primi risultati sono Piacenza e Bergamo; **con il riquadro di Firenze** salgono Bagno a Ripoli (Firenze), Pisa e
Pistoia. Per un'azienda regionale la prima «Via Roma» d'Italia non è quasi mai quella giusta.

### La scelta

- **`geocode(query, apiKey, near?)`**: la sede del viaggio entra come **preferenza e non come filtro**. OpenRouteService
  (Pelias) riceve `focus.point.lon/lat`; Nominatim un `viewbox` di ±1° (circa 110 km per lato) **senza** `bounded=1`.
  Un indirizzo lontano resta fra i risultati, solo più in basso: chi cerca fuori regione lo trova ancora (nella prova
  restano Reggio Emilia e Faenza).
- **La zona sta nella chiave di cache**, arrotondata a 0,1° (circa 11 km), perché è un parametro che cambia il
  risultato e `src/services/cache.ts` vuole nella chiave **solo** quelli che lo cambiano. Due ricerche dalla stessa sede
  condividono la risposta; un'altra sede rifà la richiesta. `GEO_RESULT_SHAPE` non cambia: la forma del risultato è la
  stessa, e le voci già in cache senza zona restano valide per chi non ne passa una.
- **Coordinate non valide si ignorano**: niente `NaN` in un URL.
- **Il pianificatore passa la sede** (`TripPlannerPage` → `StopSearchBox`). Senza sede, la richiesta è identica a prima.

### Limiti

- **`focus.point` di OpenRouteService non è verificato su una risposta reale** (serve una chiave): è il parametro
  documentato di Pelias, e uno non riconosciuto sarebbe ignorato in silenzio, quindi il caso peggiore è «nessun
  miglioramento». Nominatim è provato.
- **Solo il pianificatore**: `PlacesPage` e `LocationPicker` (la rubrica e il selettore a trascinamento) cercano
  ancora su tutta Italia. Per il selettore la zona naturale è il centro della mappa.
- Una sola sede come zona: un'azienda con sedi lontane tra loro ne vede una sola. Un'idea più ricca (la zona delle
  tappe già inserite) cambierebbe la chiave di cache a ogni tappa, e va decisa con il costo in quota davanti.

---

## Changelog delle decisioni

| Data       | Decisione     | Modifica                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-08-18 | D01-D09       | Versione iniziale, confermata con il committente                                                                                                                                                                                                                                                                                                                                                                                |
| 2026-08-18 | D06           | i18next sostituito da vocabolario centralizzato, dipendenza rimossa                                                                                                                                                                                                                                                                                                                                                             |
| 2026-08-18 | D10           | MapLibre bloccato alla 5.24 dopo problemi con la 6                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-08-18 | D06, Step 14  | **Rivisti da D11**: la libreria di componenti è Radix diretto, non shadcn/ui                                                                                                                                                                                                                                                                                                                                                    |
| 2026-08-18 | D11           | Radix Primitives dentro i wrapper esistenti, con i sei motivi verificati                                                                                                                                                                                                                                                                                                                                                        |
| 2026-08-18 | D12           | Identità visiva monocromatica, colore riservato allo stato                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-08-18 | D13           | A scheda nascosta non avanzano fotogrammi, animazioni né transizioni                                                                                                                                                                                                                                                                                                                                                            |
| 2026-08-18 | D14           | Il piano si ordina per blocchi di lavoro; ogni spostamento ha il suo motivo                                                                                                                                                                                                                                                                                                                                                     |
| 2026-08-18 | D14           | **Rivista un'ipotesi**: 15 e 13 non sono la stessa modifica al modello dati, ma 15 precede 13                                                                                                                                                                                                                                                                                                                                   |
| 2026-08-18 | D15           | Backup dentro `src/db/`; censita la terza violazione H4 in `src/app/data.ts`                                                                                                                                                                                                                                                                                                                                                    |
| 2026-08-18 | D16           | `Company.color` rimosso: scritto e mai letto da quando l'interfaccia è monocromatica                                                                                                                                                                                                                                                                                                                                            |
| 2026-08-18 | D17           | Prettier misurato sullo stile esistente; larghezza 100 con la curva a supporto                                                                                                                                                                                                                                                                                                                                                  |
| 2026-08-18 | D08, D17      | **Rivisto**: il linter è oxlint, non ESLint — typescript-eslint rifiuta TypeScript 7                                                                                                                                                                                                                                                                                                                                            |
| 2026-08-18 | D13           | **Aggiunta una quarta conseguenza**: a scheda nascosta non arriva nessuna notifica di ridimensionamento, `ResizeObserver` compreso                                                                                                                                                                                                                                                                                              |
| 2026-08-18 | D18           | Due soglie, `tablet` e `desktop`; i nomi predefiniti di Tailwind rimossi dal tema, con il guardrail H6 a difenderli                                                                                                                                                                                                                                                                                                             |
| 2026-08-18 | D19           | `touch:` si decide dal puntatore oppure dalla larghezza; i bersagli crescono a 44 px invece di allargare l'area                                                                                                                                                                                                                                                                                                                 |
| 2026-08-18 | D20           | L'elenco viaggi ha una struttura sola che va a capo, e le larghezze di colonna vivono in un posto solo                                                                                                                                                                                                                                                                                                                          |
| 2026-08-18 | D21           | **Nuovo Step 17** su richiesta del committente: 17A diventa il blocco 4, prima del modello dei costi; i blocchi successivi scalano di uno                                                                                                                                                                                                                                                                                       |
| 2026-08-18 | D22           | Lo sbordo orizzontale si misura sui contenitori che scorrono, non sul documento: `main` ne nascondeva 71 px                                                                                                                                                                                                                                                                                                                     |
| 2026-08-18 | D23           | Decise dal committente: le due scadenze spariscono da `Vehicle` con migrazione; il garage personale è un titolare come l'azienda, e il proprietario polimorfo è cancellato                                                                                                                                                                                                                                                      |
| 2026-08-18 | D14, Step 15  | **Rivisto**: senza il proprietario polimorfo cade il motivo che ordinava 15 prima di 13. L'ordine resta, il vincolo no                                                                                                                                                                                                                                                                                                          |
| 2026-08-19 | D24           | Decise dal committente: i bancali sono una terza dimensione opzionale, il ritiro non si modella, il rimorchio è un mezzo unico                                                                                                                                                                                                                                                                                                  |
| 2026-08-19 | D24, Step 07  | **Chiusa una domanda aperta**: il controllo di capacità cumulativo di `assignStopsToVehicles` non è un'approssimazione, è corretto — e va commentato                                                                                                                                                                                                                                                                            |
| 2026-08-19 | D25           | Decise dal committente: le scadenze hanno un intestatario di tre specie, e nasce una rubrica minima degli autisti. Il criterio è «ciò che condiziona la circolazione»                                                                                                                                                                                                                                                           |
| 2026-08-19 | D25, D23      | **Distinzione registrata**: il polimorfismo si rifiuta quando le specie hanno la stessa forma (D23), si adotta quando non ce l'hanno (D25)                                                                                                                                                                                                                                                                                      |
| 2026-08-19 | D26           | Decisa dal committente: mezzi, sedi e luoghi si archiviano con `archivedAt`, non si cancellano quando lo storico li cita                                                                                                                                                                                                                                                                                                        |
| 2026-08-19 | D24           | Deciso dal committente: una tappa con bancali su un mezzo che non li dichiara **si assegna e si segnala**, e `AssignmentResult` prende un terzo canale                                                                                                                                                                                                                                                                          |
| 2026-08-19 | D25           | Deciso dal committente: i dati personali restano nel backup e l'esportazione lo dichiara; la cifratura con password è stata valutata e scartata                                                                                                                                                                                                                                                                                 |
| 2026-08-19 | D28           | Blocco 2 bis: primo avvio come scelta esplicita, chiave ORS e data del backup fuori da Dexie, modulo unico degli errori, fasi di avvio                                                                                                                                                                                                                                                                                          |
| 2026-08-19 | D29           | Contrasto dei token di stato misurato nel contesto e corretto nel tema chiaro; movimento ridotto rispettato; salto al contenuto                                                                                                                                                                                                                                                                                                 |
| 2026-08-19 | D13           | **Aggiunta una quinta conseguenza**: il documento non ha il focus, quindi `:focus` non corrisponde a nulla e nessuna regola CSS agganciata al focus è verificabile                                                                                                                                                                                                                                                              |
| 2026-08-19 | D13           | **Aggiunta una sesta conseguenza**: il menu a tendina di un `<select>` nativo non si apre, quindi una scelta si verifica sull'evento `change` e non simulando l'apertura                                                                                                                                                                                                                                                        |
| 2026-08-19 | D27           | **Confermata sul campo**: `persist()` rifiutata in silenzio da Chromium alla prima richiesta — «no» è davvero il caso normale                                                                                                                                                                                                                                                                                                   |
| 2026-08-19 | D30           | Decisa dal committente: le righe di elenco stanno a `h-9` e non sono controlli; i controlli del pianificatore si allineano alla scala; l'iniziale in grassetto è un'eccezione dichiarata                                                                                                                                                                                                                                        |
| 2026-08-19 | D31           | Blocco 3: la versione del **file** di backup va a 2 e Dexie resta a `version(1)`; la catena di innalzamento nasce con un passo identità dichiarato e un campione v1 congelato                                                                                                                                                                                                                                                   |
| 2026-08-19 | D31           | `timeWindow` in minuti dalla mezzanotte, con il limite dichiarato della mezzanotte; l'assenza di `priority` **è** la priorità normale, e si cancella con `undefined` esplicito                                                                                                                                                                                                                                                  |
| 2026-08-19 | D24, Step 06  | **Attuata**: `demandPallets` e `capacityPallets` esistono e si compilano; il commento sul controllo cumulativo è in `optimizer.ts`                                                                                                                                                                                                                                                                                              |
| 2026-08-19 | D32           | Blocco 4: la cadenza si conta dalla scadenza vecchia; per le persone la data si chiede; `legs` entra e il motivo del ripiego no                                                                                                                                                                                                                                                                                                 |
| 2026-08-19 | D32, D26      | **Difetto misurato e corretto**: con il filtro sugli archiviati al valore predefinito, archiviare un mezzo toglieva 4.585 € da otto mesi di consuntivo                                                                                                                                                                                                                                                                          |
| 2026-08-19 | D32, Step 06  | **Corretta una premessa**: `legs` e il motivo del ripiego non richiedevano una migrazione dedicata; il motivo per farli ora è un altro                                                                                                                                                                                                                                                                                          |
| 2026-08-19 | D32, S1       | L'odometro resta in chilometri: è la lettura di uno strumento, non una distanza calcolata. Eccezione dichiarata                                                                                                                                                                                                                                                                                                                 |
| 2026-08-19 | D33           | Blocco 5: il prezzo del carburante ha una data di validità; il ripiego è «il più vecchio conosciuto», ed è la strada normale il giorno della migrazione                                                                                                                                                                                                                                                                         |
| 2026-08-19 | D33, Step 02  | **Attuata la separazione di `Settings`**, rimandata qui dal blocco 4: prezzi e tariffe operative diventano righe per azienda                                                                                                                                                                                                                                                                                                    |
| 2026-08-19 | D33           | `Powertrain` nasce separato da `FuelType`: «ibrido» è una motorizzazione e non ha un prezzo. `CostBreakdown.fuelLiters` significa solo litri, e `energyKwh` gli si affianca                                                                                                                                                                                                                                                     |
| 2026-08-19 | D33, D31      | File di backup alla **4** e Dexie alla **3**: i due numeri restano diversi di uno, come D31 pretende                                                                                                                                                                                                                                                                                                                            |
| 2026-08-19 | D33           | Decisa dal committente: `costPerKmExtra` **si affianca** al costo reale ricavato dal registro invece di essere sostituito; entrano tutte le voci intestate al mezzo                                                                                                                                                                                                                                                             |
| 2026-08-19 | D33, Step 08  | `optimizer.costPerKm` smette di avere una formula propria e chiama `computeCost`: l'ottimizzatore assegnava a costi diversi da quelli rendicontati                                                                                                                                                                                                                                                                              |
| 2026-08-19 | D33           | **Difetto misurato e corretto**: tornando a «Termica», i campi elettrici restavano in archivio; e `Number(null)` trasformava un campo vuoto in uno zero                                                                                                                                                                                                                                                                         |
| 2026-08-19 | D34           | Blocco 6: la funzione obiettivo è il **costo intero** e non il €/km — misurato, 1.691 € contro 989 € con il solo €/km                                                                                                                                                                                                                                                                                                           |
| 2026-08-19 | D34, D05      | Aggiunta la passata di **relocate fra i giri**: la costruzione greedy è miope, e una tappa spostata a mano valeva il 20% del totale                                                                                                                                                                                                                                                                                             |
| 2026-08-19 | D34           | Un'assegnazione **non ha un `isStale`**: si riverifica contro le tappe di adesso, e così si vede anche un carico cresciuto dopo                                                                                                                                                                                                                                                                                                 |
| 2026-08-19 | D34, D24      | **Attuato il terzo canale**: una tappa con bancali su un mezzo che non li dichiara si assegna e si segnala, dalla funzione fino alla schermata                                                                                                                                                                                                                                                                                  |
| 2026-08-19 | D34, D12      | I mezzi sulla mappa si distinguono per **lettera e peso del tratto**, non per colore: la casella dello Step 07 chiedeva una tinta per mezzo                                                                                                                                                                                                                                                                                     |
| 2026-08-19 | D34           | **Difetto misurato e corretto**: i carichi dei dati dimostrativi non stavano nel mezzo che li portava — 3.660 kg su un furgone da 1.400                                                                                                                                                                                                                                                                                         |
| 2026-08-19 | D35           | Blocco 6 bis: sotto `desktop` il pianificatore mostra **un pannello per volta**; la soglia è una somma — 380 + 380 + 228 = 1.008                                                                                                                                                                                                                                                                                                |
| 2026-08-19 | D35           | Il riepilogo del viaggio è una riga che si apre: a 720 px di altezza occupava **411 px** e all'elenco delle tappe ne restavano **86**                                                                                                                                                                                                                                                                                           |
| 2026-08-19 | D35, D19      | **Difetto misurato e corretto, causa unica di tre sbordi**: `touch:min-w-11` sostituisce il `min-width: auto`, e il pulsante si stringe sotto la propria etichetta — 119, 26 e 6 px                                                                                                                                                                                                                                             |
| 2026-08-19 | D35, D22      | **Corrette due voci del censimento**: «Linea Adriatica» è un `truncate` che taglia, e la notifica non esce dallo schermo — casella rientrata con la misura scritta                                                                                                                                                                                                                                                              |
| 2026-08-19 | D35           | **Difetto trovato guardando**: il grafico dei costi mostrava «4k €» al posto di 14.000 €, per un margine sinistro negativo con asse a larghezza fissa                                                                                                                                                                                                                                                                           |
| 2026-08-19 | D35, D19      | Seconda eccezione dichiarata ai 44 px: i **segnaposti** restano a 26, perché a 44 si coprirebbero fra loro; i controlli di zoom crescono davvero                                                                                                                                                                                                                                                                                |
| 2026-08-19 | D35           | **Difetto nato nel blocco**: una `className` che varia su un contenitore di MapLibre cancella `maplibregl-map`, e il canvas esce dal proprio riquadro                                                                                                                                                                                                                                                                           |
| 2026-08-19 | D35           | Giro su tutte le schermate a 375 px: **la targa smette di sparire** sotto `tablet:`, e con lei i km di una voce di registro, il nome dell'autista e lo stato «archiviato»                                                                                                                                                                                                                                                       |
| 2026-08-19 | D35           | Le **tessere numeriche** passano al conteggio automatico con un pavimento: a colonne fisse il numero usciva dalla propria scheda — «66.306 km» in 140 px a 1024                                                                                                                                                                                                                                                                 |
| 2026-08-19 | D35           | **Limite dichiarato**: la mappa nasce dentro un `display: none` e in Chromium è misurato che funziona; su WebKit va provato su un dispositivo vero                                                                                                                                                                                                                                                                              |
| 2026-08-19 | D36           | Blocco 6 ter: il piano riletto per intero — **nove ribaltamenti proposti, quattro passati**, cinque respinti dalla controverifica                                                                                                                                                                                                                                                                                               |
| 2026-08-19 | D36           | **Difetto misurato e corretto**: la conferma di eliminazione di un'azienda nominava tre cose su dodici tabelle svuotate                                                                                                                                                                                                                                                                                                         |
| 2026-08-19 | D36           | Ogni cosa vive in un posto solo: **quattro numeri su sei divergevano** fra README e RIPRENDI-QUI. Le misure stanno solo nella tabella del README                                                                                                                                                                                                                                                                                |
| 2026-08-19 | D36           | La storia dei blocchi esce da `RIPRENDI-QUI.md`, che era a 666 righe, e va in **`storia.md`**                                                                                                                                                                                                                                                                                                                                   |
| 2026-08-19 | D36           | **Due stati e non tre**: una casella aperta o è in un blocco, o dichiara la condizione che ce la porterebbe. Il precedente è l'export CSV, che non fu di nessuno dei due                                                                                                                                                                                                                                                        |
| 2026-08-19 | D36, D14      | Le regole hanno **una implementazione sola**, `scripts/guardrails.mjs`: l'hook trattava H5 come avviso mentre CLAUDE.md lo dichiara HARD                                                                                                                                                                                                                                                                                        |
| 2026-08-19 | D36           | **H3 entra nell'hook**: è un conteggio di righe, non una regola ambigua, e l'hook gira dopo la scrittura. H2 resta fuori — 12 falsi positivi su 140 file, misurati                                                                                                                                                                                                                                                              |
| 2026-08-19 | D36           | **Un cancello sempre rosso non è un cancello**: le eccezioni si dichiarano nello script con il proprio ADR, e una violazione nuova lo fa comunque fallire                                                                                                                                                                                                                                                                       |
| 2026-08-19 | D36           | **Difetti misurati nel frammento di misura stesso**: 17 falsi positivi da `elementFromPoint` fuori schermo, e 5 dal sondare gli angoli di un controllo arrotondato                                                                                                                                                                                                                                                              |
| 2026-08-19 | D36, D14      | **Tre spostamenti valutati e scartati con la prova**: il blocco 7 non si spezza (45 riferimenti diventerebbero ambigui), il 9 non passa prima dell'8, lo Step 13 tiene le proprie caselle                                                                                                                                                                                                                                       |
| 2026-08-19 | D14           | **Due spostamenti reggono**: `npm run verify` passa al 6 ter perché ha tre dipendenti nati oggi; le due caselle dell'itinerario dello Step 06 vanno al blocco 7                                                                                                                                                                                                                                                                 |
| 2026-08-19 | D36           | `critic` e `supervisor` aggiornati: citavano H1–H5 e S1–S3 quando i guardrail sono **H1–H6 e S1–S6**                                                                                                                                                                                                                                                                                                                            |
| 2026-08-19 | D36           | **Il costo di una sessione, misurato**: l'85% è il fan-out multiagente, non la lettura dei documenti. Un fan-out si dimensiona sui file da aprire; la controverifica resta                                                                                                                                                                                                                                                      |
| 2026-08-19 | D36           | `CLAUDE.md` da 409 a 339 righe: la regola e il numero restano, il racconto va nell'ADR — **1.700 token in meno a ogni richiesta**. E questo file guadagna un indice                                                                                                                                                                                                                                                             |
| 2026-08-19 | D37           | Blocco 7 chiuso: 48 caselle su cinque step, nell'ordine dichiarato — sedi, aggregazione per mezzo unica, ambiente di test, schermate                                                                                                                                                                                                                                                                                            |
| 2026-08-19 | D37           | `LocationPicker` unico, riusato da sedi e luoghi: ricerca indirizzo, clic sulla mappa, trascinamento del marcatore via estensione additiva di `MapView`                                                                                                                                                                                                                                                                         |
| 2026-08-19 | D37           | `Company.logo`: data URL ridimensionata a 256×256, limite di 150 kB dopo la compressione — non entra intatto nel file di backup                                                                                                                                                                                                                                                                                                 |
| 2026-08-19 | D37           | `VehicleRoute.fallbackReason` distingue quattro cause del ripiego, con i codici ORS 2009/2010 verificati sulla documentazione ufficiale — non tutte portano alla stessa pastiglia                                                                                                                                                                                                                                               |
| 2026-08-19 | D37           | **Difetto misurato e corretto**: il filtro «disponibilità» confrontava un istante ISO con un giorno e non trovava mai un mezzo impegnato, in silenzio                                                                                                                                                                                                                                                                           |
| 2026-08-19 | D37           | **Stesso difetto in due file**: `new Date().toISOString()` al posto di `todayIso()`, che sbaglia «oggi» nelle ore serali italiane — trovato dal `critic` due volte nella stessa fase                                                                                                                                                                                                                                            |
| 2026-08-19 | D37, D19      | I collegamenti di attribuzione della mappa crescono a 44 px in `@variant touch`, non una quarta eccezione dichiarata: crescere non rompeva nulla, a differenza del segnaposto                                                                                                                                                                                                                                                   |
| 2026-08-19 | D37           | **Sesta trappola nel frammento di misura**: un `<tspan>` di un grafico Recharts non ha uno sbordo vero, e `scripts/measure-screen.js` ora esclude `instanceof SVGElement`                                                                                                                                                                                                                                                       |
| 2026-08-19 | D37, D36      | Il fan-out si divide anche senza controverifica di sequenza quando due fasi non condividono un file: Fase 2 e Fase 3 sono partite insieme, senza aspettare                                                                                                                                                                                                                                                                      |
| 2026-08-19 | D37, D15      | **Chiusa l'ultima eccezione H4**: `src/app/data.ts` passa ora dai repository in tutti i punti, due metodi `listByCompany` aggiunti dove mancavano                                                                                                                                                                                                                                                                               |
| 2026-08-19 | D38           | Blocco 8, deciso prima del codice: la spesa di manutenzione senza mezzo resta separata e non si ripartisce; il filtro mezzi include il viaggio invece di spaccarne il costo                                                                                                                                                                                                                                                     |
| 2026-08-19 | D38           | La cache dei report memorizza per identità del riferimento di `useLiveQuery`, non per hash di contenuto: `Stop` non porta `updatedAt`, e un hash costerebbe quanto il calcolo diretto                                                                                                                                                                                                                                           |
| 2026-08-20 | D39           | Blocco 9: `Company.kind` **obbligatorio** con `version(4)` e passo di backup `4→5`; l'alternativa dell'accessore unico è scartata con il motivo                                                                                                                                                                                                                                                                                 |
| 2026-08-20 | D39, D23      | **Misurato**: nessuna schermata somma su più aziende. La sola falla era il ripiego alfabetico di `useActiveCompanyId`, che poteva eleggere il garage a titolare attivo                                                                                                                                                                                                                                                          |
| 2026-08-20 | D39           | Decisa dal committente: le scadenze del garage **entrano** nel riquadro delle incombenze. Eccezione dichiarata: una scadenza non è una somma di denaro                                                                                                                                                                                                                                                                          |
| 2026-08-20 | D39, D33      | `CostInput.activeItems` spegne fisso e autista. Il predefinito è facoltativo e **non** contraddice l'obbligatorietà di `date`: là era sbagliato per quasi tutti, qui è giusto per tutti                                                                                                                                                                                                                                         |
| 2026-08-20 | D39           | **Difetto misurato**: uno zero su `driverCostPerHour` non azzera niente — `\|\|` ripiega sulla tariffa d'azienda. È il motivo per cui serve il parametro e non basta il campo                                                                                                                                                                                                                                                   |
| 2026-08-20 | D39           | **Difetto trovato leggendo**: il confronto consumo dichiarato/effettivo era **tautologico** su ogni mezzo termico. Il consumo misurato lo rende vero, anche sui mezzi aziendali                                                                                                                                                                                                                                                 |
| 2026-08-20 | D39           | Limite dichiarato: il consumo misurato **non è storicizzato**, quindi correggerlo rivalorizza all'indietro. Il form scrive accanto al campo quanti viaggi cambieranno                                                                                                                                                                                                                                                           |
| 2026-08-20 | D39, Step 15  | Decise dal committente: **i motocicli sono cancellati** (cade con loro la decisione sul profilo ORS) e il **registro dei pieni** esce dal blocco — un «pieno» non è un'unità sola                                                                                                                                                                                                                                               |
| 2026-08-20 | D39, D14      | **Step 18 nuovo** su richiesta del committente: primo avvio guidato, blocco 9 bis. Il suo primo passo chiede «azienda o garage», e quella scelta nasce nel blocco 9                                                                                                                                                                                                                                                             |
| 2026-08-20 | D40           | Blocco 9 bis: il percorso guidato vive su una rotta fuori da `AppLayout`, l'avanzamento si deduce dall'archivio, e il percorso modifica solo ciò che ha creato lui                                                                                                                                                                                                                                                              |
| 2026-11-09 | D41, D27, D14 | **Blocco 11 aperto in anticipo, solo Windows**, su richiesta del committente: scavalca il «non si anticipa Electron» di D27 e l'ordine di D14, ma **non** la domanda di D27, che resta aperta                                                                                                                                                                                                                                   |
| 2026-11-09 | D41           | **Misurato**: IndexedDB persiste fra gli avvii e `navigator.storage.persisted()` è `true` al primo avvio — lo sfratto del browser non esiste nel guscio. Zero righe di `src/db/` cambiate                                                                                                                                                                                                                                       |
| 2026-11-09 | D41           | **Origine `app://truck-track` e cartella dati `Truck Track` non si cambiano mai**: un cambio non dà errore, il programma riparte vuoto. Un test li fissa; in sviluppo i dati stanno altrove                                                                                                                                                                                                                                     |
| 2026-11-09 | D41           | **electron-vite forza `base: './'`** nel renderer di produzione e con un router a percorsi lo script non si carica: il renderer resta la build Vite di sempre, electron-vite costruisce solo processo principale e preload                                                                                                                                                                                                      |
| 2026-11-09 | D41           | Il preload non espone niente: osserva la classe `dark` e riferisce il tema, che colora la barra del titolo. `src/` non cambia una riga                                                                                                                                                                                                                                                                                          |
| 2026-11-09 | D41           | **Difetto misurato e chiuso alla radice**: la finestra cresceva a ogni avvio (6-7 px, poi 1-2 px) per l'arrotondamento fra pixel fisici e indipendenti dalla scala. Si ricorda solo ciò che l'utente ha cambiato                                                                                                                                                                                                                |
| 2026-11-09 | D41           | Trovato: `await app.whenReady()` al livello più alto di un entry ESM non finisce mai; il download apriva la finestra di salvataggio intitolata con l'indirizzo `blob:`, ora ha titolo e cartella Documenti                                                                                                                                                                                                                      |
| 2026-11-09 | D41           | Dichiarato: l'installatore non è costruito; la chiave ORS va reinserita nel desktop; il testo «browser» del primo avvio resta, decisione del committente; su questa macchina `verify` è rosso per CRLF e per i percorsi di `guardrails.mjs`, già su `main`                                                                                                                                                                      |
| 2026-11-09 | D41           | **Prima alpha dell'installatore, 0.0.1**: 122 MB (`app.asar` 2,6 MB, zero `node_modules`), per utente e senza amministratore, non firmata. Installazione silenziosa, avvio e disinstallazione provati: i dati restano intatti. Pagine visive della procedura e aggiornamento non provati                                                                                                                                        |
| 2026-11-09 | D41           | **La revisione del `critic` non ha trovato rischi per i dati**, ma otto difetti: avvio fallito a metà che lasciava il blocco di istanza singola preso, tema nativo che lampeggiava, deriva per lato della finestra, massimizzata su monitor scollegato, testo «Informazioni» sbagliato, nomi speciali di Windows, errori di `stat` mascherati, redirect e pagina morta. Tutti corretti                                          |
| 2026-11-09 | D41           | Non corretti, con condizione nello Step 11: permessi del browser e CSP (da misurare prima, per `persist()`), menu contestuale, guardrail su `electron/`                                                                                                                                                                                                                                                                         |
| 2026-11-09 | D41           | **Regola del committente**: l'installatore si costruisce solo quando lo chiede, non alla fine di ogni step; la prossima versione è la 1.0.0, salvo alpha esplicita. In `CLAUDE.md`                                                                                                                                                                                                                                              |
| 2026-11-09 | D42           | Export puro, senza interfaccia: **un solo modulo CSV** (`;`, BOM, CRLF, neutralizzazione delle formule), KMZ senza dipendenze (zip _stored_, CRC verificato contro il vettore `123456789`), Google Maps diviso in più collegamenti (**il tetto ufficiale non è verificato**), JSON del viaggio con versione propria che rifiuta un file di backup, download con revoca a 60 s. Nove caselle `[~]`, nessuna `[x]`                |
| 2026-11-09 | D43           | Modello del vettore: **Dexie 4→5, backup 5→6**, zone annidate nel listino, `null` = tariffa mancante / voce non nota, `rateCardAt` non ripiega sul listino più vecchio (divergenza voluta da D33). Le **cinque decisioni dello Step 19 prese come raccomandate**                                                                                                                                                                |
| 2026-11-09 | D43           | **Difetto misurato**: `resetDatabase` elencava le tabelle a mano e ne lasciava 2 su 15; la cache del geocoder conservava il risultato già trasformato e non avrebbe dato la regione per 90 giorni (`GEO_RESULT_SHAPE`). La regione dal geocoder è letta da documentazione e codice, non da risposte reali                                                                                                                       |
| 2026-11-09 | D44           | `.gitattributes` con `eol=lf` e percorsi normalizzati negli script: i guardrail escono **verdi su Windows** e misurano anche `electron/`. Indurimento della finestra scritto e **non provato in esecuzione**: manca la misura di `storage.persist()` e il dubbio su `blob:` nella CSP                                                                                                                                           |
| 2026-11-09 | D44           | **Difetto d'integrazione**: due test della CSP rossi dopo i merge, per un URL in un commento di `runtime.ts` e per cinque host di link e namespace XML della pista A. Visibili solo a merge fatto                                                                                                                                                                                                                               |
| 2026-11-09 | D45           | Il desktop si riconosce da **schermo e user agent** (`Electron/<n>`, misurato su 45.2.3), il lessico sta in `storageWords.ts`. **Debito 8 chiuso: i siti spenti erano dieci**, nessuno per mancanza di mezzi; `FleetPage` aveva un pulsante che non faceva niente. Debito 10 a metà: 8 messaggi ancora con «browser»                                                                                                            |
| 2026-11-09 | D41           | Ripensamento registrato da D45: il testo «browser» del primo avvio **cambia nel desktop**. Il committente deve confermare. E la domanda di D27 ha la sua risposta in D46                                                                                                                                                                                                                                                        |
| 2026-11-09 | D46           | **D27 risolta: i dati restano locali e separati**, il backup è il solo ponte. **Cloud (Step 12 e 13) in sospeso.** La 1.0.0 è locale, Windows non firmato; firma, macOS e aggiornamento automatico dopo, insieme al cloud                                                                                                                                                                                                       |
| 2026-11-09 | D46           | Prima della 1.0.0 si chiude tutto il resto, in sette blocchi (seconda ondata, tenuta dei dati, consuntivo, mappa, itinerario, ottimizzazione, chiusura). **Rientrano `[-]`**: Web Worker e avanzamento (8 ms), valuta e unità, interfaccia astratta dei repository. **Matrice distanze costruita ma spenta di default**                                                                                                         |
| 2026-11-09 | D46           | **Misurato**: quattro piste in parallelo consumano una finestra da 5 ore in 25–30 minuti; un agente Haiku su un lavoro meccanico circa 89.000 token e due punti. I commit `WIP` hanno salvato 32 file di due piste fermate                                                                                                                                                                                                      |
| 2026-11-10 | D47           | Menu «Esporta» e stampa: **il PDF è una stampa del browser** (`#print-root`, `src/print.css`, nessuna libreria). Le voci senza dati restano spente con il motivo. `downloadBackup` adotta l'helper (revoca a 60 s). **Step 10 a 5/15.** Stampa vera, Electron e file aperti in applicazioni reali **non verificati**                                                                                                            |
| 2026-11-10 | D47           | **Copia dichiarata**: `buildExportBase` ripete la composizione di `useTripPlanner`, perché quello non si può montare due volte. Il `critic` ha trovato due violazioni H2, corrette                                                                                                                                                                                                                                              |
| 2026-11-10 | D48           | Confronto con il vettore: **dialogo dalla tappa**, modulo puro sull'**imponibile**, pedaggio inserito fuori da `computeCost` (`tollSource`), portata condivisa (`exceedsCapacity`), `maxDayHours` opzionale: **nessuna migrazione**. **Step 19 a 16/21.** Debito 9 chiuso, `types.ts` spezzato con facciata                                                                                                                     |
| 2026-11-10 | D48           | **Ingressi del caso del foglio ricostruiti all'indietro** (il documento non li riporta): 224,08 / 266,65 / 403,83 € tornano, ma vanno rifatti con i dati veri. I report ora arrotondano come la fattura al limite del centesimo                                                                                                                                                                                                 |
| 2026-11-10 | D45, D41      | **Il committente ha confermato** «questo computer» nel primo avvio del desktop. Restano da portare nel lessico gli 8 messaggi del debito 10                                                                                                                                                                                                                                                                                     |
| 2026-11-10 | D49           | **Note delle tappe e autista fuori da tutti i file esportati**, dentro il foglio stampato. JSON del viaggio ancora in formato 1: i file già scritti si rileggono. Restano nel JSON `Trip.notes` e le note di mezzi e sedi: **decide il committente**                                                                                                                                                                            |
| 2026-11-10 | D49           | **Codice QR con `uqr` 0.1.3**: 3,9 kB gzip, zero dipendenze, niente `eval`, provato in Node. **Terza eccezione grafica** (nero su bianco in ogni tema), registrata in `CLAUDE.md`. Scanner reale **non provato**. Step 10 a 5/15 e 9 a metà                                                                                                                                                                                     |
| 2026-11-10 | D45           | **Debito 10 chiuso nel codice**: gli 11 punti restanti (7 errori d'archivio, `imageResize`, 3 schermate d'avvio) passano dal lessico `storageWords.ts`. Nel browser le **13 frasi uscite dai file d'origine** ricompaiono identiche: verificato dal coordinatore, non solo dalla pista. Il desktop dice «questo computer», «un'altra finestra», «riavvia». **Non letto nel programma vero**                                     |
| 2026-11-10 | D34           | **Debito 3 chiuso**: il pannello della ripartizione dice che l'obiettivo è il **costo totale in euro dei giri** (carburante, usura, pedaggio, ore dell'autista, costo fisso di ogni mezzo che parte), non i chilometri. Frase verificata contro `assignmentRun.ts`, vista a schermo e misurata a 375 px. **Nessun test automatico sul testo**                                                                                   |
| 2026-11-10 | D38           | **Debito 7 chiuso**: il pannello dei suggerimenti nomina i mezzi **senza consumo reale** (per cui lo scarto è zero per costruzione) invece di lasciare un elenco vuoto che si legge «va tutto bene». Funzione pura con test, nota sempre visibile; vista a schermo con i mezzi del seme. **Misurato**: tre tabelle scorrono dentro il proprio contenitore (già note), e il link «CARTO» della mappa misura 35×44 px — debito 14 |
| 2026-11-10 | D50           | **Ricerca indirizzi con preferenza di zona**: `geocode(…, near)` manda la sede come `focus.point` (ORS) o `viewbox` senza `bounded` (Nominatim), nella chiave di cache arrotondata a 0,1°. **Misurato su Nominatim**: «via roma 12» da Piacenza/Bergamo a Firenze/Pisa/Pistoia. `focus.point` di ORS **non verificato**; solo il pianificatore                                                                                  |
