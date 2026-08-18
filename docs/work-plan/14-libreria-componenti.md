# Step 14 — Libreria di componenti

> Stato: **[ ] Da decidere** · Taglia: **M** · Dipende da: una decisione del committente

## Il punto

I componenti di interfaccia sono attualmente scritti a mano in `src/components/ui/`.
Funzionano e sono leggeri, ma sono anche il pezzo di lavoro meno originale del progetto: il
valore di Truck Track sta nell'ottimizzazione dei percorsi e nel calcolo dei costi, non
nell'ennesima implementazione di una finestra di dialogo.

C'è però un aspetto meno ovvio del semplice risparmio di tempo: **l'accessibilità**. Il
`Dialog` scritto a mano non intrappola il focus, non lo restituisce all'elemento di
partenza alla chiusura e non gestisce la navigazione da tastiera in modo completo. Sono
dettagli invisibili finché qualcuno non usa l'applicazione solo con la tastiera. Le
librerie serie li risolvono da anni.

## Valutazione delle opzioni proposte

### Base dell'interfaccia

| Libreria | Modello | Giudizio |
|---|---|---|
| **shadcn/ui** | I componenti si copiano dentro il progetto; sotto usa Radix UI + Tailwind | **Consigliata.** È esattamente l'architettura già adottata, ma fatta bene: si ottiene l'accessibilità di Radix mantenendo il controllo totale sul codice. I token colore già definiti si riusano senza modifiche. Nessuna dipendenza da cui dipendere per sempre. |
| **HeroUI** | Libreria chiusa con sistema di temi proprio | Bella e completa, ma porta con sé il proprio sistema di temi che entrerebbe in conflitto con i token già scritti, pesa di più nel bundle e vincola alle scelte di chi la mantiene. Per un gestionale denso di tabelle e form il controllo vale più della comodità. |

### Componenti d'effetto

| Libreria | Giudizio |
|---|---|
| **Magic UI** | Da usare con il contagocce. Due o tre pezzi hanno senso: il contatore numerico animato sui riquadri KPI, e poco altro. Il resto è pensato per pagine di presentazione. |
| **React Bits** | Stessa logica: qualche effetto isolato può servire, ma niente che cambi la sostanza. |
| **Aceternity UI** | Da evitare in questo progetto. È materiale da sito vetrina: animazioni pesanti, dipendenze da Framer Motion, effetti che in un gestionale usato otto ore al giorno diventano rumore. |

**Il criterio è questo:** in uno strumento di lavoro l'animazione è un costo cognitivo,
non un valore. Un'animazione si giustifica solo quando comunica qualcosa — un cambio di
stato, un caricamento, un valore che sale. Tutto il resto stanca.

## Altre proposte, non nell'elenco iniziale

Queste risolvono problemi che il progetto ha già o avrà a breve:

| Libreria | Problema che risolve | Priorità |
|---|---|---|
| **dnd-kit** | Riordino delle tappe con il trascinamento. Oggi si usano le frecce su/giù, che funzionano ma sono scomode con dieci tappe | alta |
| **TanStack Table** | Tabelle con ordinamento, filtri e paginazione per la flotta e i report, senza riscrivere la logica ogni volta | alta |
| **react-hook-form + zod** | Il form del mezzo ha già una trentina di campi e cresce. Insieme a Zod, la validazione si scrive una volta e serve sia il form sia l'importazione dei backup | alta |
| **Sonner** | Notifiche di conferma ed errore. Oggi si usa `window.confirm`, che blocca ed è brutto | media |
| **cmdk** | Palette comandi da tastiera: su un gestionale usato quotidianamente fa risparmiare molto tempo | bassa |
| **Radix Primitives** | Arrivano già con shadcn/ui; da usare direttamente solo per i casi non coperti | — |

## Raccomandazione operativa

1. Adottare **shadcn/ui** e sostituire i componenti scritti a mano uno alla volta, partendo
   da quelli in cui l'accessibilità conta di più: Dialog, Select, Tooltip, Dropdown.
2. Aggiungere **react-hook-form + zod** contestualmente al form del mezzo, che è già al
   limite della gestibilità.
3. Aggiungere **dnd-kit** quando si mette mano all'editor delle tappe.
4. Prendere da **Magic UI** solo il contatore numerico per i riquadri KPI.
5. Non introdurre Aceternity.

## Task

- [ ] Inizializzare shadcn/ui riusando i token colore esistenti
- [ ] Sostituire Dialog, Select, Tooltip e Dropdown con le versioni accessibili
- [ ] Verificare che la navigazione da tastiera funzioni su tutti i flussi principali
- [ ] Migrare il form del mezzo a react-hook-form con validazione Zod
- [ ] Riordino delle tappe con dnd-kit
- [ ] Sostituire `window.confirm` con dialoghi di conferma propri e notifiche Sonner
- [ ] Contatore animato sui riquadri KPI
- [ ] Verificare che il peso del bundle non peggiori
