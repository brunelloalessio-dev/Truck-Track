---
description: Lancia il subagent critic sul codice appena modificato
argument-hint: [percorsi opzionali]
allowed-tools: Bash(git status:*), Bash(git diff:*), Task
---

Contesto git precaricato (vuoto se il progetto non è ancora un repository):

- stato: !`git status --porcelain 2>/dev/null`
- modificati: !`git diff --name-only HEAD 2>/dev/null`

## Cosa fare

1. **Determina i file da revisionare**, in quest'ordine di precedenza:
   - i percorsi passati in `$ARGUMENTS`, se ci sono;
   - altrimenti i file del contesto git qui sopra (modificati + untracked);
   - altrimenti i file che hai toccato in questo turno di conversazione.
     Se non ne risulta nessuno, dillo e fermati.

2. **Lancia il subagent `critic` con il Task tool.** NON eseguire la review nel contesto
   principale: tutto il valore sta nel contesto isolato. Passagli:
   - l'elenco completo dei file, con percorsi assoluti;
   - due righe su cosa è stato implementato;
   - la richiesta originale dello sviluppatore.

3. **In parallelo al Task** esegui `npm run lint` e `npx tsc --noEmit`: al critic è vietato
   rifarlo, quindi tocca a te.

4. **Applica il verdetto**:
   - APPROVATO → riporta il riepilogo e chiudi.
   - DA CORREGGERE → correggi citando l'ID della regola (H1–H5 / S1–S3), poi rilancia il
     critic. Massimo 2 cicli, poi riporti allo sviluppatore quel che resta aperto.
   - RIFIUTATO → non correggere alla cieca: riporta il verdetto e chiedi come procedere.
   - Sezione «Dubbi da chiarire» → **chiedi sempre prima di modificare**, mai indovinare.

Il protocollo di review vive nell'agent `critic`: non duplicarlo e non anticiparlo qui.
