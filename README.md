<div align="center">
  <img src="public/logo-mark.svg" width="72" alt="Truck Track" />
  <h1>Truck Track</h1>
  <p><strong>Route planner e gestione flotte per aziende di trasporto</strong></p>
</div>

---

Truck Track gestisce una o più aziende di trasporto, la loro flotta e i viaggi: si
aggiungono i mezzi con le rispettive caratteristiche tecniche, si pianificano i percorsi
scegliendo le tappe su mappa, e si ottiene l'itinerario calcolato tenendo conto dei vincoli
reali del veicolo — altezza, peso, lunghezza, divieti per i mezzi pesanti. Ogni viaggio
produce un rendiconto dei costi, e i dati storici alimentano una sezione di analisi.

Tutto funziona in locale: i dati vivono nel browser, non serve alcun account.

## Cosa c'è adesso

- **Aziende** — più aziende, ognuna con flotta, rubrica e viaggi separati
- **Flotta** — mezzi con icone per tipologia, dati tecnici, consumi, costi e scadenze
- **Cruscotto del mezzo** — indicatori, scheda tecnica e storico dei viaggi
- **Pianificazione** — mappa interattiva, ricerca indirizzi, tappe riordinabili, ottimizzazione dell'ordine
- **Costi** — carburante, usura, pedaggi, autista, con prezzi configurabili
- **Report** — andamento mensile dei costi, confronto tra mezzi, tappe più visitate
- **Backup** — esportazione e importazione completa in JSON

L'applicazione parte con dati dimostrativi: due aziende, otto mezzi e otto mesi di viaggi,
così le schermate hanno subito qualcosa da mostrare.

## Avvio

```bash
npm install
npm run dev
```

L'applicazione si apre su `http://localhost:5173`.

| Comando              | Cosa fa                                                             |
| -------------------- | ------------------------------------------------------------------- |
| `npm run dev`        | Avvia in sviluppo                                                   |
| `npm run build`      | Compila per la produzione                                           |
| `npm run preview`    | Serve la build compilata                                            |
| `npm run test`       | Esegue i test                                                       |
| `npm run lint`       | Linter (oxlint)                                                     |
| `npm run format`     | Formatta con Prettier                                               |
| `npm run guardrails` | Misura i guardrail del progetto su tutto `src/`                     |
| `npm run checkboxes` | Verifica che i contatori del piano di lavoro tornino con le caselle |
| **`npm run verify`** | **Il cancello unico**: tipi, test, linter, formattatore e guardrail |

## Programma desktop (Windows)

Lo stesso programma si apre in una finestra sua, con i dati in una cartella del computer invece che
in un browser: `%APPDATA%\Truck Track`. Il browser resta un modo valido di usarlo.

| Comando                  | Cosa fa                                                                       |
| ------------------------ | ----------------------------------------------------------------------------- |
| `npm run electron:dev`   | Sviluppo con ricaricamento a caldo; i dati stanno in «Truck Track (sviluppo)» |
| `npm run electron:start` | Costruisce e apre il programma come sarà installato, con i **dati veri**      |
| `npm run electron:build` | Costruisce soltanto                                                           |
| `npm run dist:win`       | Costruisce l'installatore in `release\` (prima alpha, 0.0.1, non firmata)     |
| `npm run brand:assets`   | Rigenera l'icona e le immagini dell'installer                                 |

- **I dati del browser non si spostano da soli.** Dal programma web: Impostazioni → Esporta backup;
  nel programma desktop, al primo avvio: «Importa un backup». **La chiave di OpenRouteService va
  reinserita**: non sta nel backup.
- Dopo `npm install` il binario di Electron può mancare: `node node_modules/electron/install.js`.
- **La cartella dei dati e il nome del programma non si cambiano**, o il programma riparte vuoto —
  [D41](docs/work-plan/00-decisioni-tecniche.md).

## Servizio di calcolo itinerari

L'applicazione **funziona anche senza configurazione**: senza chiave API le distanze sono
stimate in linea d'aria con un fattore di allungamento e la ricerca indirizzi usa Nominatim.

Per ottenere itinerari stradali reali, calcolati sul profilo del mezzo, serve una chiave
gratuita di [OpenRouteService](https://openrouteservice.org/dev/#/signup), da incollare in
**Impostazioni → Servizio di calcolo itinerari**. Resta salvata solo sul computer in uso.

Il free tier è limitato, quindi ogni chiamata passa da un livello di cache persistente che
deduplica le richieste in volo, riusa le risposte già ottenute e limita la frequenza. Il
consumo effettivo e le chiamate risparmiate sono visibili nelle impostazioni.

## Stack

| Ambito      | Scelta                                                  |
| ----------- | ------------------------------------------------------- |
| Interfaccia | React 19, TypeScript strict, Vite                       |
| Grafica     | Tailwind CSS v4, componenti propri, tema chiaro e scuro |
| Dati        | Dexie (IndexedDB) dietro un layer Repository            |
| Mappa       | MapLibre GL JS, basemap CARTO                           |
| Itinerari   | OpenRouteService, profilo mezzi pesanti                 |
| Grafici     | Recharts                                                |

## Struttura

```
src/
  app/          bootstrap, router, layout, hook di lettura dati
  entities/     tipi di dominio e catalogo delle tipologie di mezzo
  db/           Dexie, repository, dati dimostrativi
  features/     un dominio per cartella: aziende, mezzi, viaggi, luoghi, report, impostazioni
  services/     routing, geocoding, costi, ottimizzazione, cache, backup
  components/   componenti condivisi e libreria di interfaccia
  lib/          utility pure: formattazione, geometria, identificatori
```

## Documentazione

| Documento                                                                          | Contenuto                                           |
| ---------------------------------------------------------------------------------- | --------------------------------------------------- |
| [docs/work-plan/](docs/work-plan/)                                                 | Piano di lavoro completo, diviso in step spuntabili |
| [docs/work-plan/00-decisioni-tecniche.md](docs/work-plan/00-decisioni-tecniche.md) | Scelte architetturali e relative motivazioni        |
| [docs/work-plan/storia.md](docs/work-plan/storia.md)                               | Che cosa ha chiuso ogni blocco di lavoro            |
| [docs/regole-codice.md](docs/regole-codice.md)                                     | Regole operative di codice                          |
| [CLAUDE.md](CLAUDE.md)                                                             | Convenzioni vincolanti e guardrail                  |

## Dove sta andando

Il piano completo è in [docs/work-plan/README.md](docs/work-plan/README.md). In sintesi:
ripartizione automatica delle consegne tra i mezzi, esportazione dei percorsi verso i
navigatori, applicazione desktop per Mac e Windows, e infine una versione con account e
aziende condivise.
