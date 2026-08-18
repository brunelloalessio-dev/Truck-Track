# Step 03 — Company e gestione flotta

> Stato: **[~] In corso — 20/22 punti completati** · Taglia: **L** · Dipende da: Step 02

## Obiettivo
Poter creare aziende e popolarle di mezzi, con una griglia della flotta immediatamente
leggibile grazie alle icone per tipologia.

## Task

### Company
- [x] Elenco company con indicatori sintetici: numero mezzi, viaggi del mese, costo del mese
- [x] Creazione e modifica: ragione sociale, partita IVA, sede, contatti, logo
- [x] Selettore di company attiva nell'intestazione, con persistenza della scelta
- [ ] Gestione sedi e magazzini, con posizione scelta sulla mappa
- [x] Eliminazione con conferma esplicita e riepilogo di cosa verrà eliminato a cascata

### Tipi di mezzo
- [x] Set di icone SVG coerenti per ogni tipologia standard
- [x] Valori predefiniti per tipologia: capacità, dimensioni, consumo medio, profilo di routing
- [x] Selettore visuale della tipologia in fase di creazione mezzo

### Mezzi
- [x] Griglia della flotta a schede, con icona, targa, nome e stato
- [x] Filtri per tipologia, stato e disponibilità; ricerca testuale
- [x] Creazione mezzo con form a sezioni:
  - [x] Identità: nome, targa, marca, modello, anno, telaio, tipologia
  - [x] Tecnica: dimensioni, peso a vuoto, massa complessiva, assi, merci pericolose
  - [x] Capacità: portata in kg e volume in m³
  - [x] Consumi: km/l, tipo di carburante, capacità serbatoio
  - [x] Costi: costo extra al km, costo fisso per viaggio, costo orario autista
  - [x] Operatività: autista assegnato, sede base, stato, note
- [x] Precompilazione intelligente dei campi dai default della tipologia scelta
- [x] Duplicazione di un mezzo esistente (una flotta ha spesso mezzi gemelli)
- [x] Validazione con messaggi chiari e in italiano

### Motorizzazione
- [ ] Estendere le motorizzazioni con **ibrido** e **ibrido plug-in** (oggi ci sono gasolio,
      benzina, GPL, metano ed elettrico). Vedi la nota sul plug-in in
      [08-costi-carburante.md](08-costi-carburante.md): non è un valore in più nell'elenco
- [ ] **Contrassegno di motorizzazione** su ogni mezzo, leggibile a colpo d'occhio nella griglia
      flotta, nella scheda del mezzo e ovunque compaia un mezzo scelto (pianificatore, report)
- [ ] Il contrassegno deve funzionare **senza colore**, perché l'interfaccia è monocromatica
      ([D12](00-decisioni-tecniche.md)): serve un segno grafico distinguibile per forma, non per
      tinta, e leggibile a 16 px
- [ ] Filtro della flotta per motorizzazione, accanto a quelli per tipologia e stato

### Manutenzione
- [ ] Registro scadenze per mezzo: revisione, assicurazione, bollo, tagliando
- [x] Segnalazione visiva delle scadenze imminenti o superate nella griglia flotta

## Definizione di completato
Si creano due company con mezzi diversi, la griglia li mostra correttamente con le icone
giuste, i filtri funzionano, e cambiando company attiva l'elenco cambia di conseguenza.

## Note
I campi tecnici (altezza, peso, assi) non sono decorativi: alimentano direttamente il
profilo `driving-hgv` di OpenRouteService allo Step 06. Un camion alto 4 metri deve
ricevere un itinerario che eviti i sottopassi bassi.
