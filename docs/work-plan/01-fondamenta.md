# Step 01 — Impalcatura del progetto

> Stato: **[~] In corso — 15/26 fatti, 4 a metà, 2 rientrati** · Taglia: **M** · Dipende da: Step 00
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** Fase A · residuo distribuito nei blocchi 1 e 7.

## Obiettivo

Avere un'applicazione React che parte, con tema grafico, navigazione, traduzioni e
strumenti di qualità già a posto. Nessuna funzionalità di dominio: solo le fondamenta su
cui tutto il resto si appoggia.

## Task

### Progetto e build

- [x] Inizializzare Vite + React 19 + TypeScript in modalità `strict`
- [x] Configurare gli alias di import (`@/` verso `src/`) in `tsconfig` e `vite.config`
- [x] Creare la struttura di cartelle definita in [D09](00-decisioni-tecniche.md#d09--struttura-delle-cartelle)
- [x] Verificare che `npm run build` produca un bundle senza errori né warning TypeScript

### Grafica

- [x] Installare e configurare Tailwind CSS v4
- [x] Definire i design token come variabili CSS: superfici, testo, bordi, accento, stati semantici
- [x] Implementare tema chiaro e scuro con interruttore e memorizzazione della preferenza
- [~] Componenti base in `src/components/ui/`: Button, Card, Input, Select, Badge, Dialog, Tooltip, Table.
  Non in stile shadcn/ui ma su Radix dentro i wrapper esistenti — vedi [D11](00-decisioni-tecniche.md).
  Fatti tutti tranne **Tooltip** e **Table**, che non esistono
- [~] Logo e identità visiva (SVG scalabile, favicon, icona applicazione). Manca l'icona
  applicazione: `public/` contiene solo `logo-mark.svg`, non c'è manifest né apple-touch-icon

### Navigazione e layout

- [x] Configurare React Router con le rotte principali
- [x] Layout applicativo: barra laterale di navigazione, intestazione con selettore company, area contenuto
- [x] Selettore di company persistente nell'intestazione (tutta l'app è filtrata dalla company attiva)
- [~] Pagina 404 e schermata di errore per le eccezioni non gestite. C'è solo il 404: nessun
  `errorElement` sulle rotte, nessun error boundary, quindi un'eccezione lascia la pagina bianca
- [x] Stati vuoti e di caricamento riutilizzabili

### Internazionalizzazione

- [-] Configurare i18next con rilevamento lingua e fallback su italiano — **non si fa**
- [-] File di traduzione `it.json` con le chiavi di navigazione e dei componenti comuni — **non si fa**
- [x] Helper di formattazione localizzata: valuta, distanza, durata, data, numero

Le due caselle non sono lavoro arretrato: sono una decisione rovesciata. [D06](00-decisioni-tecniche.md)
ha sostituito i18next con un vocabolario di dominio centralizzato e ha rimosso la dipendenza. Lasciarle
come `[ ]` teneva il contatore permanentemente sotto il totale per un lavoro che nessuno intende fare.

### Qualità

- [x] Linter e formattatore con script `lint`, `lint:fix`, `format`, `format:check`. Il linter
      è **oxlint**, non ESLint: typescript-eslint rifiuta TypeScript 7 e non c'è modo pulito di
      affiancargli la 6 — la verifica completa è in [D17](00-decisioni-tecniche.md)
- [~] Vitest + Testing Library configurati, con un test di esempio che passa. Vitest gira (54 test
  verdi: 41 in `schemas.test.ts`, 13 in `backupSchema.test.ts`), ma Testing Library non è
  installata e non esiste un ambiente DOM: oggi un test di componente è fisicamente impossibile
- [x] `.gitignore`, `README.md`, `.env.example`
- [x] Primo commit e collegamento al repository remoto
- [ ] **Un cancello unico: `npm run verify`**, che incatena tipi, linter, formattatore e test in un
      comando solo. Oggi la verifica è quattro comandi che si ricordano a memoria, e
      `docs/regole-codice.md` lo dà già per regola attiva senza che lo script esista
- [ ] **`vitest` non deve raccogliere i file fuori da `src/`.** Per tutto il blocco 2 la tabella di
      stato ha riportato «108 test su 4 file»: erano i 54 di sempre contati due volte, perché un
      worktree Git sotto `.claude/worktrees/` ne conteneva una copia e nessun `exclude` la escludeva.
      Il numero sbagliato è stato creduto per un blocco intero. Serve un `exclude` esplicito, o il
      difetto si ripresenta al prossimo worktree

### Accessibilità · blocco 2 bis

Tre voci che ogni schermata nuova eredita gratis se stanno qui, e che vanno recuperate una per una se
arrivano dopo. Per questo precedono il blocco 4, che è fatto quasi per intero di pastiglie di stato e
introduce una rotta con i filtri scritti nell'indirizzo.

- [ ] **I token di stato raggiungono il contrasto minimo nel contesto in cui vengono usati.** Non
      basta che il token sia definito: va misurato il rapporto sul fondo su cui finisce davvero, in
      entrambi i temi. È il presupposto di [D12](00-decisioni-tecniche.md): se il colore è l'unico
      canale che comunica lo stato, quel canale deve essere leggibile
- [ ] **`prefers-reduced-motion` rispettato**, e durate dei grafici dentro la scala delle _Regole
      grafiche_. Chi ha chiesto al sistema operativo di ridurre il movimento lo ha chiesto sul serio,
      e oggi l'applicazione non glielo domanda
- [ ] **Salto al contenuto, e gestione del focus al cambio di pagina.** Con una barra laterale
      sempre presente, chi naviga da tastiera la riattraversa a ogni pagina. E un cambio di rotta che
      non sposta il focus lascia chi usa un lettore di schermo sulla pagina precedente

## Definizione di completato

L'applicazione parte con `npm run dev`, mostra il layout completo con navigazione
funzionante tra pagine ancora vuote, il tema si alterna tra chiaro e scuro, `npm run build`
e `npm run lint` passano puliti.

**Al 18 agosto 2026:** `npm run build` verde, `npm run lint` esce con 0 (16 avvisi, zero errori),
`npm run format:check` pulito, `npx vitest run` 54 test verdi. Restano fuori dalla DoD la schermata
per le eccezioni non gestite, l'icona applicazione, e Tooltip e Table.

## Note

La nota originale di questo step imponeva che nessun testo stesse dentro i componenti e che tutto
passasse dai file di traduzione. **La regola è decaduta con [D06](00-decisioni-tecniche.md)** e il
codice non la rispetta (per esempio `src/app/layout/navItems.ts`). Quello che resta valido è il
principio ridotto: il vocabolario ricorrente — etichette di tipologie, stati, carburanti,
formattazioni — sta in moduli condivisi, i testi di pagina no. È questa parte che rende meccanico un
eventuale ritorno a i18next.

La sezione **Qualità** era l'unica quasi interamente scoperta, ed era il motivo per cui la
Definizione di completato non era verificabile: `package.json` dichiarava lo script
`"lint": "eslint ."` ma ESLint non era installato, quindi `npm run lint` falliva. **Chiuso nel
blocco 1**, il 18 agosto 2026, con un linter diverso da quello previsto e per un motivo che vale
la pena conoscere prima di riprovarci — vedi [D17](00-decisioni-tecniche.md).

Resta scoperto il solo Testing Library: manca l'ambiente DOM, quindi un test di componente è ancora
fisicamente impossibile. È lavoro del blocco 7, insieme a `fake-indexeddb` per i test dei repository.
