# Nota di coordinamento in corso (9 novembre 2026)

**File provvisorio.** Raccoglie le decisioni del committente prese durante la sessione di
coordinamento del blocco 10, prima che entrino negli ADR (D42–D46), in `RIPRENDI-QUI.md` e nel
README del piano. **Chi chiude la sessione la assorbe nei documenti veri e cancella questo file.**

## Decisioni del committente

1. **Cloud in sospeso.** Step 12 e 13 restano nel piano, ma non sono più sulla strada della 1.0.0.
   I dati restano **locali**, esportabili e importabili (il backup JSON che già c'è): chi installa il
   programma e chi apre il link vedono dati **separati** — è la risposta a D27.
2. **La 1.0.0 è locale: Windows, non firmato, come ora** (desktop e/o browser). Firma di Windows,
   macOS e aggiornamento automatico vanno in uno step successivo, **insieme al cloud**. L'installatore
   si costruisce solo se il committente lo chiede (`npm run dist:win`).
3. **Prima della 1.0.0 si chiude tutto il resto**, residui a metà compresi. Ordine approvato:
   1. seconda ondata di export (A2: menu «Esporta», foglio di viaggio, stampa) e vettore (B2:
      schermata del confronto, debito 9);
   2. tenuta dei dati locale: import con anteprima e conferma, tipi/Zod/enum, error boundary (Step 02, 01);
   3. consuntivo (Step 08) più registrazione del confronto (Step 19);
   4. mappa (Step 05);
   5. itinerario e viaggi (Step 06, con Tooltip e Table dello Step 01);
   6. ottimizzazione (Step 07 più parametri dello Step 08);
   7. chiusura del desktop Windows, icona web, 1.0.0.
4. **Tre caselle rientrate `[-]`, con il motivo scritto:** Web Worker e barra di avanzamento (il
   calcolo dura 8 ms misurati; si riaprono oltre i mille punti), valuta e unità configurabili (una sola
   valuta), interfaccia astratta dei repository (serve solo al cloud sospeso).
5. **Matrice distanze con cache e suddivisione: si costruisce, spenta di default**, attivabile solo
   con la chiave inserita e con un avviso di quota.
6. **Step 19:** le cinque decisioni sono **quelle raccomandate** (zona = insieme di regioni con la
   regione come predefinita; più vettori nel modello, uno in schermata; listino datato a righe che si
   aggiungono come `FuelPrice`; un solo ingresso, dalla tappa del pianificatore; voce assente per i
   garage personali). Va scritto l'ADR D43; il paragrafo «Decisioni da prendere» di
   `19-confronto-vettore.md` dice ancora «non sono ancora prese».
7. **PDF:** si parte dalla stampa del browser, senza libreria. **QR:** una libreria piccola da
   proporre al committente con peso, licenza e manutenzione, e da aggiungere solo se conferma.
8. **Testi «browser» nel desktop:** la pista D li ha cambiati (lessico per luogo di esecuzione).
   Contraddice la riga di changelog di D41 («il testo «browser» del primo avvio resta»): va
   registrato come ripensamento, e il committente conferma.

## Stato delle piste al momento della nota

- **B (vettore, modello)** — in `main`, merge `22b5ce6`. Nota ADR D43 nel rapporto della pista.
- **D (testi e pulsanti)** — in `main`, merge `6d7d108`. Debito 8 chiuso (i siti spenti erano dieci,
  non nove); debito 10 a metà (restano 5 messaggi in `errorMessage.ts`, 1 in `imageResize.ts`, 2 in
  `AppRoot.tsx`).
- **A (export, parte pura)** e **C (desktop e strumenti)** — sui loro branch
  (`blocco10/export-puro`, `desktop/rifiniture`), da verificare e integrare.

## Rischi da non perdere

- `src/entities/types.ts` è a **348 righe su 350**: va spezzato prima di aggiungere altro.
- L'arrotondamento al centesimo è privato in `carrierCost.ts`: la regola vuole un modulo unico
  (`src/lib/money.ts`); `analytics.ts:339` ha un suo `round` senza l'addendo 1e-7.
- I testi di conferma di cancellazione dell'azienda e «Sostituisci tutto» non nominano ancora vettori
  e listini (B2).
- La regione del geocoder è letta dalla documentazione e dal codice, **non da risposte reali**.
- L'indurimento della finestra Electron è scritto ma non provato in esecuzione: la misura su
  `navigator.storage.persist()` con i permessi negati è ancora da fare.
