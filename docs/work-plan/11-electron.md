# Step 11 — Packaging Electron per Mac e Windows

> Stato: **[ ] Da fare — 0/17** · Taglia: **L** · Dipende da: Step 10
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 11. **Il guscio desktop non
> dipende dalla risposta a [D27](00-decisioni-tecniche.md); due delle sue caselle sì**, e sono
> marcate qui sotto. Il blocco 6 ter ha considerato di rendere condizionale l'ordine fra 11 e 12 e
> ha lasciato perdere: l'ordine non è la leva, la risposta arriverà quattro blocchi prima che uno
> dei due si apra, e nel frattempo bastano le due marcature — [D36](00-decisioni-tecniche.md).

## Obiettivo

Distribuire l'applicazione come programma desktop installabile su macOS e Windows.

## Task

### Impostazione

- [ ] Introdurre `electron-vite`, riusando la configurazione Vite esistente
- [ ] Processo principale, processo di rendering e script di preload, con isolamento del contesto attivo
- [ ] Ponte IPC tipizzato tra rendering e processo principale
- [ ] Modalità di sviluppo con ricaricamento a caldo

### Funzioni desktop

- [ ] Menu applicativo nativo, con scorciatoie da tastiera coerenti per Mac e Windows
- [ ] Dialoghi nativi di apertura e salvataggio file per export e backup
- [ ] Backup automatico su file system, in una cartella scelta dall'utente · **condizionata alla
      domanda di [D27](00-decisioni-tecniche.md)**. Se la risposta è «il desktop è un client del
      server», questa casella perde la propria motivazione — la copia remota è già altrove — e
      rientra. Non si rifà: cambia il motivo, non il codice, ed è il gemello dell'esportazione che
      già esiste. [R03](rischi-e-note.md) lo diceva già: vale per chi installa
- [ ] Memorizzazione di posizione e dimensione della finestra
- [ ] Notifiche di sistema per le scadenze dei mezzi
- [ ] Stampa nativa del foglio di viaggio

### Distribuzione

- [ ] Configurare `electron-builder` per macOS (DMG, universale Intel e Apple Silicon) e Windows (NSIS)
- [ ] Icone applicazione in tutte le risoluzioni richieste dai due sistemi
- [ ] Firma del codice e notarizzazione macOS (richiede account sviluppatore Apple)
- [ ] Firma del codice Windows (richiede certificato)
- [ ] Aggiornamento automatico tramite `electron-updater`
- [ ] Compilazione automatica su GitHub Actions per entrambe le piattaforme

### Migrazione dati

- [ ] Percorso di importazione dai dati della versione web verso l'applicazione desktop ·
      **condizionata alla domanda di [D27](00-decisioni-tecniche.md)**. Se il desktop è un client del
      server, questa casella e «Migrazione guidata dei dati locali verso il server» dello
      [Step 12](12-cloud-login.md) sono **la stessa**, e se ne fa una sola. Ed è già in gran parte
      fatta: la lettura validata di un backup e la sua importazione sono raggiungibili dal primo
      avvio, e dentro Electron gira lo stesso Chromium

## Definizione di completato

Esistono un DMG installabile su Mac e un installatore Windows funzionante; l'applicazione
mantiene i dati tra un avvio e l'altro e i menu nativi funzionano su entrambe le
piattaforme.

## Note

Firma e notarizzazione hanno costi ricorrenti: circa 99 $ all'anno per Apple, e un
certificato Windows con costi variabili. Senza firma l'applicazione si distribuisce
comunque, ma i sistemi operativi mostrano avvisi di sicurezza all'installazione. Da valutare
se il programma resterà interno o verrà distribuito a clienti terzi.
