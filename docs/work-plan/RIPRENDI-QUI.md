# Riprendi qui

Punto di ripartenza per una nuova sessione. Va aggiornato alla fine di ogni sessione di
lavoro, così la successiva non deve ricostruire il contesto.

**Ultimo aggiornamento:** 18 agosto 2026 · commit `b4957bb`

---

## Dove siamo

Esiste una demo funzionante e verificata nel browser. Il progetto è su
`https://github.com/brunelloalessio-dev/Truck-Track`, ramo `main`.

Funziona: aziende, flotta, cruscotto del mezzo, pianificazione percorsi su mappa con
ricerca indirizzi, ottimizzazione dell'ordine delle tappe, calcolo costi, report su otto
mesi di dati dimostrativi, backup JSON.

L'avanzamento puntuale è in [README.md](README.md), con i contatori accanto a ogni step.

## La prossima cosa da fare, in ordine

1. **Step 14 — [Libreria di componenti](14-libreria-componenti.md).** Decidere la base
   grafica prima di aggiungere altre schermate. La raccomandazione già scritta nel
   documento è shadcn/ui, ma la decisione è del committente.
2. **Scrivere le regole grafiche in `CLAUDE.md`.** Oggi il file contiene solo regole
   funzionali. Vanno aggiunte le regole visive: scala tipografica, spaziature, densità,
   uso del colore d'accento, quando è ammessa un'animazione. Senza, ogni nuova schermata
   riparte da capo.
3. **Rifare le schermate esistenti sulla nuova base**, prima di costruirne altre.
4. Solo dopo, riprendere gli step funzionali: 07 (ripartizione automatica tra i mezzi) è
   quello con più valore rimasto.

## Cose da sapere prima di toccare il codice

- **Regole vincolanti:** `CLAUDE.md` alla radice. Un componente per file, massimo 350
  righe, niente `any`, la UI non importa mai Dexie direttamente, ogni chiamata esterna
  passa da `src/services/cache.ts`. L'hook `.claude/hooks/guardrails.mjs` blocca le
  violazioni più gravi mentre scrivi.
- **Niente memoria dell'agente su questo progetto.** Tutto ciò che deve sopravvivere alla
  sessione va scritto in un file Markdown nel repository.
- **MapLibre è bloccato alla 5.24**, non aggiornare alla 6: vedi D10 in
  [00-decisioni-tecniche.md](00-decisioni-tecniche.md).
- **Se la mappa appare nera**, prima di sospettare il codice verifica che
  `requestAnimationFrame` stia girando: MapLibre disegna solo dentro quel ciclo, e in un
  browser automatico con la scheda considerata nascosta non parte mai.
- **La chiave OpenRouteService è opzionale.** Senza, l'applicazione stima le distanze in
  linea d'aria e usa Nominatim per gli indirizzi. Con la chiave si ottengono percorsi reali
  con i vincoli del mezzo.

## Debiti tecnici aperti, in ordine di urgenza

1. ESLint, Prettier e Vitest non sono configurati e non esiste alcun test.
2. Zod è installato ma non usato: i form validano a mano e l'import dei backup non è
   validato affatto.
3. I campi della tappa (carico, tempo di sosta, finestra oraria, tipologia di mezzo
   richiesta) esistono nel modello dati ma non sono modificabili dall'interfaccia.
4. Il riordino delle tappe usa le frecce invece del trascinamento.
5. Le funzioni di ripartizione tra mezzi in `src/services/optimizer.ts` non hanno ancora
   interfaccia.
6. La gestione delle sedi esiste solo nei dati dimostrativi.

## Decisioni che aspettano il committente

- **Step 14:** quale libreria di componenti adottare.
- **Step 13:** se e quando introdurre account e aziende condivise. La valutazione è già
  scritta: non è realizzabile restando in locale, e la strada consigliata è Supabase, ma
  solo dopo aver chiuso gli step 3-8.
