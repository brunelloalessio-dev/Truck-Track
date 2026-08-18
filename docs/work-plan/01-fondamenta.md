# Step 01 — Impalcatura del progetto

> Stato: **[~] In corso — 14/21 fatti, 4 a metà, 2 rientrati** · Taglia: **M** · Dipende da: Step 00
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** Fase A · residuo distribuito nei blocchi 1 e 6.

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
- [ ] ESLint + Prettier con regole condivise e script `lint` / `format`
- [~] Vitest + Testing Library configurati, con un test di esempio che passa. Vitest gira (54 test
      verdi: 41 in `schemas.test.ts`, 13 in `backupSchema.test.ts`), ma Testing Library non è
      installata e non esiste un ambiente DOM: oggi un test di componente è fisicamente impossibile
- [x] `.gitignore`, `README.md`, `.env.example`
- [x] Primo commit e collegamento al repository remoto

## Definizione di completato
L'applicazione parte con `npm run dev`, mostra il layout completo con navigazione
funzionante tra pagine ancora vuote, il tema si alterna tra chiaro e scuro, `npm run build`
e `npm run lint` passano puliti.

## Note

La nota originale di questo step imponeva che nessun testo stesse dentro i componenti e che tutto
passasse dai file di traduzione. **La regola è decaduta con [D06](00-decisioni-tecniche.md)** e il
codice non la rispetta (per esempio `src/app/layout/navItems.ts`). Quello che resta valido è il
principio ridotto: il vocabolario ricorrente — etichette di tipologie, stati, carburanti,
formattazioni — sta in moduli condivisi, i testi di pagina no. È questa parte che rende meccanico un
eventuale ritorno a i18next.

La sezione **Qualità** è l'unica quasi interamente scoperta, ed è il motivo per cui la Definizione di
completato non è verificabile: `package.json` dichiara lo script `"lint": "eslint ."` ma ESLint non è
installato, quindi `npm run lint` fallisce. Chiuso nel blocco 1 della sequenza di [D14](00-decisioni-tecniche.md).
