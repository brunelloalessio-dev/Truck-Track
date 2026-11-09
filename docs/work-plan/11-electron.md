# Step 11 — Packaging Electron per Mac e Windows

> Stato: **[~] In corso — 8/24 fatti, 5 a metà** · Taglia: **L** · Dipende da: nessuno step — anticipato dal committente prima del 10, solo per Windows ([D41](00-decisioni-tecniche.md))
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 11, **aperto in anticipo** il 9
> novembre 2026 su richiesta del committente: vuole un programma installabile su Windows per tenere
> i dati al sicuro finché non si fanno il 10 e il 12. [D27](00-decisioni-tecniche.md) giudicava
> questa forma «innocua ma compra poco»; il committente ha deciso comunque, e [D41](00-decisioni-tecniche.md)
> dice che cosa questo cambia e che cosa no. **Il guscio desktop non dipende dalla risposta a D27;
> due delle sue caselle sì**, e sono marcate qui sotto.

## Obiettivo

Distribuire l'applicazione come programma desktop installabile su macOS e Windows. **Oggi solo
Windows**: le caselle macOS restano aperte e dichiarano di esserlo.

## Task

### Impostazione

- [x] Introdurre `electron-vite`, riusando la configurazione Vite esistente · **il renderer di
      produzione non lo costruisce electron-vite**: forza `base: './'` e con un router a percorsi lo
      script non si carica su `/fleet/abc`. Resta la build Vite di sempre, servita da `app://` —
      [D41](00-decisioni-tecniche.md). In sviluppo il renderer riusa plugin e alias di `vite.config.ts`
- [x] Processo principale, processo di rendering e script di preload, con isolamento del contesto attivo ·
      `contextIsolation`, `sandbox` e niente `nodeIntegration`; il preload osserva il tema e non
      espone nulla alla pagina
- [~] Ponte IPC tipizzato tra rendering e processo principale · **esiste un solo canale**, a senso
  unico (il tema, `THEME_CHANNEL` in `electron/identity.ts`). Un ponte generale non serve a nessuno
  finché non arrivano i dialoghi su misura o il backup su cartella, e non si scrive prima
- [x] Modalità di sviluppo con ricaricamento a caldo · `npm run electron:dev`: provato modificando un
      file CSS con la finestra aperta, la modifica compare senza ricaricare. Usa una cartella dati a
      parte, così lavorare sul codice non scrive sull'archivio vero

### Funzioni desktop

- [x] Menu applicativo nativo, con scorciatoie da tastiera coerenti per Windows · in italiano, la
      barra compare con Alt
- [ ] Menu applicativo nativo, con scorciatoie da tastiera coerenti per Mac · quando esiste una
      distribuzione Mac
- [~] Dialoghi nativi di apertura e salvataggio file per export e backup · **il salvataggio** passa
  dalla finestra nativa di Windows, con titolo leggibile e cartella Documenti (`electron/downloads.ts`):
  verificato fino alla comparsa della finestra e al titolo, **non fino al file scritto**. **L'apertura**
  (importare un backup) non è stata provata dentro Electron
- [ ] Backup automatico su file system, in una cartella scelta dall'utente · **condizionata alla
      domanda di [D27](00-decisioni-tecniche.md)**. Se la risposta è «il desktop è un client del
      server», questa casella perde la propria motivazione — la copia remota è già altrove — e
      rientra. Non si rifà: cambia il motivo, non il codice, ed è il gemello dell'esportazione che
      già esiste. [R03](rischi-e-note.md) lo diceva già: vale per chi installa
- [x] Memorizzazione di posizione e dimensione della finestra · **ricorda solo ciò che l'utente ha
      cambiato, e solo i lati che ha cambiato**: riscriverla sempre la faceva crescere di 1-2 px a
      ogni avvio, per l'arrotondamento di Electron con lo schermo al 110%. Misurato su finestre vere,
      dopo la revisione del `critic`: due aperture senza toccare niente lasciano il file identico, e
      quattro sessioni con uno spostamento di 33 px lasciano larghezza e altezza a 1073×692. Una
      finestra salvata massimizzata su un monitor scollegato si apre comunque massimizzata
- [ ] Notifiche di sistema per le scadenze dei mezzi
- [ ] Stampa nativa del foglio di viaggio · dipende dal foglio di viaggio dello [Step 10](10-export.md)
- [~] Menu contestuale (tasto destro: taglia, copia, incolla) · Electron non ne mette uno, quindi
      niente «Incolla» col mouse, che è il modo normale di inserire la chiave di OpenRouteService;
      Ctrl+V funziona. È una funzione, non un difetto: **fatto nel codice, non provato in esecuzione**
- [~] Indurimento della finestra: negare i permessi del browser che l'applicazione non usa, una CSP,
      `will-frame-navigate` · difese in profondità, nessuna sfruttabile oggi senza già controllare uno
      script nella pagina. **Il rischio da misurare prima:** un gestore dei permessi che nega tutto
      potrebbe rompere `navigator.storage.persist()`, da cui dipende ciò che l'archivio dichiara.
      Condizione: **prima di consegnare l'installatore a chi non ha seguito il progetto** · **non provato in esecuzione**: permessi e CSP sono scritti e coperti da test, la prova nel programma resta
- [x] I guardrail coprono `electron/` · `scripts/guardrails.mjs` misura solo `src/` e l'hook solo
      `/src/`: venti file nuovi stanno fuori da H1, H3 e H5, controllati a mano (il più lungo ha
      meno di 150 righe). Va fatto **insieme** alla correzione dei percorsi con `/` di
      `guardrails.mjs` su Windows, che è un difetto preesistente; `net.fetch(` in `protocol.ts` farà
      scattare un falso positivo di H5 e va escluso e dichiarato
- [~] I testi che parlano di «browser», nel programma desktop · **fatti i sei posti elencati**: il primo
  avvio, le schede «Archivio locale» e «Dati e backup», l'avviso «nessun backup», la chiave di
  OpenRouteService in Impostazioni e nel percorso guidato. Un lessico che dipende da dove gira il
  programma, **in un posto solo** (`src/lib/storageWords.ts`), deciso da `src/lib/runtime.ts`: schema
  `app:` oppure `Electron/` nello user agent, perché il preload non espone niente a `src/`
  ([D41](00-decisioni-tecniche.md)). Nel desktop i dati stanno «in questo computer, in una cartella
  dell'applicazione», e il primo avvio dice a chi usava la versione web che i suoi dati sono rimasti
  lì. [D28](00-decisioni-tecniche.md) chiede che il titolo «dica il fatto»: lo dice ancora, in
  entrambi i luoghi. **Resta:** i messaggi d'errore che nominano ancora «il browser» — cinque in
  `src/lib/errorMessage.ts` (righe 27, 32, 34, 35, 37: quota esaurita, archivio non disponibile,
  navigazione privata…), uno in `src/lib/imageResize.ts:52` e due in `src/app/startup/AppRoot.tsx`
  (righe 33 e 42: parlano di «un'altra scheda», che nel desktop non esiste) — perché non erano fra i
  file di questa casella. Condizione che li porta in un blocco: **si riapre `errorMessage.ts` per altro, oppure si
  consegna l'installatore a qualcuno che non ha seguito il progetto**. **Non provato nel programma
  desktop vero**: il lessico desktop è visto nel browser con lo user agent sostituito, e i testi
  sono da leggere dal committente dentro `npm run electron:start`

### Distribuzione

- [x] Configurare `electron-builder` per Windows (NSIS) · **l'installatore si costruisce solo quando
      il committente lo chiede, e la prossima versione è la 1.0.0** (regola in `CLAUDE.md`). **Prima
      alpha, 0.0.1**, costruita il 9 novembre 2026:
      `npm run dist:win` produce `release\Truck Track Setup 0.0.1 alpha.exe` (122 MB; il programma
      vero, `app.asar`, ne pesa 2,6 — il resto è Electron). Procedura guidata in italiano, per
      utente, **senza amministratore**, con marchio e barra laterale. **Provato fino in fondo con
      un'installazione silenziosa** in una cartella di prova: installa, crea collegamenti sul desktop
      e nel menu Start e la voce in «App installate» (editore «Truck Track», versione 0.0.1); il
      programma installato parte con titolo, icona e versione giusti e tiene i dati; disinstallarlo
      toglie collegamenti, voce e file e **lascia i dati dov'erano** (74 file prima, 74 dopo).
      **Le pagine visive della procedura le ha provate il committente il 9 novembre 2026**, installando
      l'alpha sul proprio computer: «sembra essere ok». **Non provato:** l'aggiornamento sopra una
      versione già installata, e un'installazione su un computer che non sia questo. Non è firmato:
      Windows mostrerà «Editore sconosciuto»
- [ ] Configurare `electron-builder` per macOS (DMG, universale Intel e Apple Silicon)
- [x] Icone applicazione per Windows · `resources/icon.ico` (sette misure da 16 a 256 px) e
      `icon.png`, generate da `npm run brand:assets` con lo stesso marchio di `LogoMark.tsx`
- [ ] Icone applicazione per macOS (`.icns`)
- [ ] Firma del codice e notarizzazione macOS (richiede account sviluppatore Apple)
- [ ] Firma del codice Windows (richiede certificato) · senza, Windows mostra «Editore sconosciuto» alla
      prima installazione
- [ ] Aggiornamento automatico tramite `electron-updater`
- [ ] Compilazione automatica su GitHub Actions per entrambe le piattaforme

### Migrazione dati

- [ ] Percorso di importazione dai dati della versione web verso l'applicazione desktop ·
      **condizionata alla domanda di [D27](00-decisioni-tecniche.md)**. Se il desktop è un client del
      server, questa casella e «Migrazione guidata dei dati locali verso il server» dello
      [Step 12](12-cloud-login.md) sono **la stessa**, e se ne fa una sola. Ed è già in gran parte
      fatta: la lettura validata di un backup e la sua importazione sono raggiungibili dal primo
      avvio, e dentro Electron gira lo stesso Chromium. **Vale per le tabelle, non per tutto:** la
      chiave di OpenRouteService sta in `localStorage`, fuori dal backup per [D28](00-decisioni-tecniche.md),
      e il programma desktop ha un'origine nuova — la chiave va reinserita

## Comandi

```bash
npm run electron:dev     # sviluppo: ricarica a caldo, dati in «Truck Track (sviluppo)»
npm run electron:start   # costruisce e apre come l'app installata, dati veri in %APPDATA%\Truck Track
npm run electron:build   # costruisce soltanto
npm run dist:win         # l'installatore in release\ (non firmato), solo quando lo chiede il committente
npm run brand:assets     # rigenera icona e immagini dell'installer
```

**Dopo `npm install` il binario di Electron può mancare** (su questa macchina è successo): se
`electron:dev` non parte, `node node_modules/electron/install.js` lo scarica.

## Definizione di completato

Esistono un DMG installabile su Mac e un installatore Windows funzionante; l'applicazione
mantiene i dati tra un avvio e l'altro e i menu nativi funzionano su entrambe le
piattaforme.

**Per la parte Windows, che è quella aperta oggi:** l'installatore esiste, si esegue senza
amministratore, l'applicazione installata mostra marchio e nome corretti, crea dati, si chiude e li
ritrova alla riapertura, e disinstallarla non cancella i dati.

## Note

Firma e notarizzazione hanno costi ricorrenti: circa 99 $ all'anno per Apple, e un
certificato Windows con costi variabili. Senza firma l'applicazione si distribuisce
comunque, ma i sistemi operativi mostrano avvisi di sicurezza all'installazione. Da valutare
se il programma resterà interno o verrà distribuito a clienti terzi.
