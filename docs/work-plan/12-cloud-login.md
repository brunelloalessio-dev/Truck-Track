# Step 12 — Versione centralizzata, multiutente e login

> Stato: **[ ] Da fare — 0/20** · Taglia: **XL** · Dipende da: Step 11
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 12.

## Obiettivo

Passare da applicazione locale a servizio accessibile da più utenti su un dominio proprio,
con dati condivisi.

## Task

### Server

- [ ] Scelta della tecnologia lato server e del database relazionale
- [ ] Traduzione dello schema Dexie in schema relazionale, con vincoli di integrità
- [ ] API REST rispecchiate sulle interfacce dei repository esistenti
- [ ] Isolamento dei dati per company, garantito a livello di query e non solo di interfaccia
- [ ] Validazione lato server con gli stessi schemi Zod già scritti

### Autenticazione e autorizzazioni

- [ ] Registrazione, accesso, recupero password
- [ ] Sessioni sicure con token di aggiornamento
- [ ] Ruoli: amministratore, gestore flotta, pianificatore, autista in sola lettura
- [ ] Appartenenza degli utenti a una o più company
- [ ] Registro delle modifiche: chi ha cambiato cosa e quando

### Sincronizzazione

- [ ] Implementazione `HttpRepository` conforme all'interfaccia esistente
- [ ] Selettore della modalità: locale, remota, ibrida con cache offline
- [ ] Coda delle modifiche effettuate offline, riprodotte alla riconnessione
- [ ] Risoluzione dei conflitti con criterio esplicito e comprensibile
- [ ] Migrazione guidata dei dati locali verso il server

### Infrastruttura

- [ ] Dominio, certificato HTTPS, ambienti di prova e produzione
- [ ] Backup automatici del database con verifica periodica del ripristino
- [ ] Registro eventi e monitoraggio degli errori
- [ ] Chiave API del servizio di routing spostata lato server, così da non esporla ai client
- [ ] Adeguamento GDPR: informativa, conservazione dei dati, cancellazione su richiesta

## Definizione di completato

Due utenti diversi accedono da postazioni diverse, vedono i dati della propria company e
solo quelli, e le modifiche di uno sono visibili all'altro. L'applicazione desktop può
funzionare sia in locale sia collegata al server.

## Note

Spostare la chiave API lato server non è un dettaglio: in una versione web pubblica, una
chiave nel client è visibile a chiunque apra gli strumenti per sviluppatori e può essere
consumata da terzi.

Questo step è l'unico che introduce costi ricorrenti di infrastruttura e responsabilità sui
dati altrui. Vale la pena affrontarlo solo quando gli step precedenti sono stabili e
l'applicazione è usata quotidianamente.
