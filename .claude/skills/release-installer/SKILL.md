---
name: release-installer
description: Costruisce l'installatore Windows di Truck Track (alpha numerata) — versione, verifica, build, avvio e che cosa far provare al committente. Da usare solo quando il committente chiede un installatore o una nuova versione.
---

# Costruire l'installatore

**Solo quando il committente lo chiede** (`CLAUDE.md`, _Installatore_). Non alla fine di ogni step e non
per verificare una modifica: per provare il programma si usa `npm run electron:start`. La 1.0.0 resta per
il rilascio vero; le prove sono **alpha** numerate 0.0.N.

## 1 · La versione, in tre punti

Si cambia la `version` di `package.json` **e le due occorrenze del pacchetto stesso in `package-lock.json`**
(la prima in testa e quella di `packages[""]`). Un `sed` globale sul lockfile cambierebbe anche una
dipendenza che ha per caso la stessa versione: sostituisci **le prime due** e controlla con `git diff` che
le righe cambiate siano esattamente tre in tutto. `electron-builder.config.cjs` ha già
`'Truck Track Setup ${version} alpha.${ext}'`: non si tocca. Un commit proprio, «Porta la versione a 0.0.N».

**Non si cambiano mai** l'origine `app://truck-track` e il nome della cartella dei dati «Truck Track»: un
cambio non dà errore, il programma riparte vuoto — [D41](../../../docs/work-plan/00-decisioni-tecniche.md).

## 2 · Prima di costruire

`npm run verify` verde su `main`, **senza pipe**: redirigi l'uscita su un file dello scratchpad e leggi
`exit` e i totali. Se un merge ha portato una dipendenza, `npm install` prima. L'albero deve essere pulito:
l'installatore contiene ciò che c'è su disco, non ciò che c'è nel commit.

## 3 · La build

```bash
npm run dist:win
```

Dura qualche minuto: lanciala in background con l'uscita su un file dello scratchpad. Esce 0 e scrive
`release/Truck Track Setup <versione> alpha.exe` (la cartella `release/` è ignorata da git). Nel log si
legge «signing is skipped»: **non è firmato**, e Windows mostrerà SmartScreen («Ulteriori informazioni», poi
«Esegui comunque»). La firma è uno step successivo, con il cloud ([D46](../../../docs/work-plan/00-decisioni-tecniche.md)).

## 4 · L'avvio

Si avvia solo se il committente lo chiede (`Start-Process` sul file). **La procedura guidata la percorre lui**:
le finestre di sistema non si automatizzano con i tasti (blocco 11). Si installa sopra la versione
precedente e i dati in `%APPDATA%\Truck Track` restano; se il programma è aperto va chiuso prima.

## 5 · Che cosa dice l'installatore, e che cosa no

- **Contiene solo ciò che era in `main` al momento della build.** Il debito 10 è stato chiuso dopo la 0.0.4,
  e i testi nuovi non ci sono: scrivilo nei documenti accanto alla versione, o chi prova cerca ciò che non c'è.
- Aggiorna in `RIPRENDI-QUI.md` (riga «Ultimo aggiornamento») e nel README («Prossima cosa da fare») il numero
  e lo stato: **costruito, non firmato, da provare**.

## 6 · Che cosa si fa provare al committente

Quello che dentro il programma desktop nessuno strumento vede — la lista è in
[D44](../../../docs/work-plan/00-decisioni-tecniche.md), più ciò che le ondate hanno aggiunto:

- tasto destro in un campo (taglia, copia, incolla); incollare la chiave di OpenRouteService col mouse;
- la mappa si carica (la CSP non ha `blob:` in `connect-src`: se si rompe, è lì);
- `navigator.storage.persisted()` resta `true` dopo un riavvio, e i dati ci sono ancora;
- un link esterno non naviga dentro la finestra;
- **il salvataggio del backup fino al file scritto**, e la sua importazione (se il file esce vuoto, il primo
  sospetto è la revoca dell'URL);
- la **stampa vera** del foglio di viaggio e del cruscotto («Salva come PDF»);
- i file esportati aperti in applicazioni reali: GPX in un navigatore, KML in Google Earth, CSV in Excel, il QR
  con uno scanner;
- i testi che dicono «questo computer» e non «browser».
