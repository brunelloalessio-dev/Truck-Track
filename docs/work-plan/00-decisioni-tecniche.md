# Step 00 — Decisioni tecniche

> Stato: **[x] Completato** — decisioni prese e confermate.

Questo documento è l'ADR (Architecture Decision Record) del progetto: registra *cosa* è
stato scelto e soprattutto *perché*, così tra sei mesi non si rimette in discussione tutto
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

**Attenzione:** i tile server pubblici di OSM hanno una *tile usage policy* che vieta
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
il database *è* la fonte di verità e Dexie la espone già in modo reattivo. Zustand copre il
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
In fase di realizzazione produceva l'errore interno *"There is no tile manager with ID..."*
anche su uno stile raster minimo creato fuori dall'applicazione. La 5.24 è la linea stabile
con anni di utilizzo sul campo. Si valuterà il passaggio alla 6 quando sarà assestata; le
API che usiamo sono le stesse.

**Nota di metodo, utile in futuro:** durante la diagnosi il browser di anteprima automatico
riportava `document.hidden = true` e non eseguiva alcun frame di `requestAnimationFrame`.
MapLibre disegna e richiede le tile solo dentro quel ciclo, quindi il canvas restava nero
per un motivo che non c'entrava nulla con il codice. Quando la mappa sembra non funzionare,
il primo controllo è che il ciclo di animazione stia effettivamente girando.

---

## Changelog delle decisioni

| Data | Decisione | Modifica |
|---|---|---|
| 2026-08-18 | D01-D09 | Versione iniziale, confermata con il committente |
| 2026-08-18 | D06 | i18next sostituito da vocabolario centralizzato, dipendenza rimossa |
| 2026-08-18 | D10 | MapLibre bloccato alla 5.24 dopo problemi con la 6 |
