# Step 01 — Impalcatura del progetto

> Stato: **[~] In corso — 16/21 punti completati** · Taglia: **M** · Dipende da: Step 00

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
- [ ] Creare i componenti base in stile shadcn/ui: Button, Card, Input, Select, Badge, Dialog, Tooltip, Table
- [x] Logo e identità visiva (SVG scalabile, favicon, icona applicazione)

### Navigazione e layout
- [x] Configurare React Router con le rotte principali
- [x] Layout applicativo: barra laterale di navigazione, intestazione con selettore company, area contenuto
- [x] Selettore di company persistente nell'intestazione (tutta l'app è filtrata dalla company attiva)
- [x] Pagina 404 e schermata di errore per le eccezioni non gestite
- [x] Stati vuoti e di caricamento riutilizzabili

### Internazionalizzazione
- [ ] Configurare i18next con rilevamento lingua e fallback su italiano
- [ ] File di traduzione `it.json` con le chiavi di navigazione e dei componenti comuni
- [x] Helper di formattazione localizzata: valuta, distanza, durata, data, numero

### Qualità
- [ ] ESLint + Prettier con regole condivise e script `lint` / `format`
- [ ] Vitest + Testing Library configurati, con un test di esempio che passa
- [x] `.gitignore`, `README.md`, `.env.example`
- [x] Primo commit e collegamento al repository remoto

## Definizione di completato
L'applicazione parte con `npm run dev`, mostra il layout completo con navigazione
funzionante tra pagine ancora vuote, il tema si alterna tra chiaro e scuro, `npm run build`
e `npm run lint` passano puliti.

## Note
Nessun testo va scritto direttamente nei componenti: tutto passa dai file di traduzione fin
dal primo giorno. Recuperare questa regola dopo costa dieci volte tanto.
