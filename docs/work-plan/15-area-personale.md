# Step 15 — Area personale e comparatore di mezzi

> Stato: **[x] Completato — 16/17, 1 rientrata** · Taglia: **L** · Dipende da: 06 (percorso), 08 (costi e modello a due fonti di energia)
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 9.

## Il punto

Un'area separata dal lavoro, dove tenere i mezzi propri — automobili e motocicli — con i loro
consumi, e pianificare un viaggio scegliendo **quale mezzo conviene davvero**. Il pezzo di valore
non è l'anagrafica: è il confronto. Dato un itinerario, l'applicazione ha già tutto per rispondere
alla domanda "con quale ci vado", e oggi non la fa.

## Le decisioni da prendere prima di scrivere codice

Sono le uniche parti non meccaniche. Vanno registrate in
[00-decisioni-tecniche.md](00-decisioni-tecniche.md) prima di iniziare. **La prima è stata presa
dal committente il 18 agosto 2026** ed è qui sotto con il suo esito; le altre due restano aperte.

### 1. Dove vivono i mezzi personali

Oggi il modello è `Company → Vehicle`: ogni mezzo appartiene a un'azienda. Un'automobile personale
non appartiene a nessuna azienda. Le strade sono tre e non si equivalgono:

| Strada                                                                      | Costo       | Prezzo nascosto                                                                                                                          |
| --------------------------------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Un'azienda speciale "Personale"                                             | quasi nullo | l'area personale comparirebbe nel selettore aziende, nei report aziendali e nei backup come se fosse un cliente. Il trucco si vede       |
| Un campo `scope: 'business' \| 'personal'` su `Vehicle`                     | basso       | ogni query esistente per azienda va rivista, e chi ne dimentica una mescola i mezzi personali alla flotta                                |
| Un proprietario esplicito, con l'azienda come uno dei possibili proprietari | medio       | ~~è il modello corretto~~ — **cancellata**: descrive due specie di titolare dove ce n'è una sola, e costa una migrazione Dexie per dirlo |

**Decisa dal committente il 18 agosto 2026: la prima strada, e la terza è cancellata.** Registrata
in [D23](00-decisioni-tecniche.md). Le parole erano «una cosa unica, alla fine hanno la stessa
logica», e chiudono la questione più di quanto sembri: un proprietario polimorfo è per definizione
di **due specie**, quindi «una cosa sola» lo esclude. Il garage personale non è un'altra specie di
titolare: **è un titolare, come lo è un'azienda**, e possiede mezzi, manutenzioni, scadenze e costi
esattamente con la stessa struttura.

Il «prezzo nascosto» che questa tabella attribuiva alla prima strada va quindi riletto: non è un
prezzo, è il modello. Che il garage compaia nel selettore accanto alle aziende è corretto — è lì
che si passa dal lavoro al proprio — e non un trucco che si vede. Resta una cosa vera e diventa una
regola di interfaccia invece che un problema di modello: **il garage personale non entra nelle
somme aziendali.** I report di un'azienda sono di quell'azienda, e il confronto fra i due mondi, se
mai servirà, è una funzione dichiarata e non un effetto collaterale.

`Company` prende quindi un contrassegno che dice di che specie è. **Non viene aggiunto adesso**:
un campo scritto e mai letto è esattamente l'errore che [D16](00-decisioni-tecniche.md) ha appena
finito di togliere con `Company.color`. Nasce qui, dove qualcuno lo legge.

### 2. I costi personali non sono i costi aziendali

`src/services/costs.ts` calcola oggi carburante, pedaggi, usura al km, **costo fisso per viaggio** e
**costo orario dell'autista**. Le ultime due voci su un viaggio personale non hanno senso: nessuno
paga se stesso per guidare, e non esiste un costo fisso di missione.

Il modulo di calcolo va parametrizzato sulle **voci attive**, non duplicato. Un comparatore che
sommasse il costo dell'autista direbbe che conviene sempre il mezzo più veloce, che è esattamente la
risposta sbagliata.

### 3. I motocicli e il profilo di percorso

OpenRouteService non ha un profilo per i motocicli. Le opzioni sono usare `driving-car`, che sulla
rete stradale è quasi sempre corretto, oppure non offrire il calcolo per i motocicli. Va scelto e
scritto, perché il risultato cambia: un motociclo che segue un itinerario da automobile ignora le
corsie riservate e le zone a traffico limitato dove è ammesso. **Il consumo invece cambia molto**, e
quello lo modelliamo noi.

## Task

### Anagrafica personale

- [x] Contrassegno di specie su `Company` — azienda o garage personale — con la sua migrazione. È
      un campo solo, additivo: la migrazione costosa del proprietario polimorfo è stata **cancellata**
      dal committente, vedi [D23](00-decisioni-tecniche.md)
- [x] Il garage personale **non entra nelle somme aziendali**: report, KPI e confronti fra mezzi
      restano dentro il proprio titolare. È la sola conseguenza vera della scelta, ed è una regola
      di interfaccia da verificare una per una, non una proprietà che il modello garantisce da sé
- [-] Tipologie nuove: motociclo e scooter — **rientrata il 20 agosto 2026 su decisione del
  committente**: «rimuovi direttamente i motocicli». Cade con essa la decisione 3 di questo step,
  quella sul profilo di percorso, perché non ha più un soggetto. Al suo posto il garage accoglie
  **le tipologie da patente B**, cioè quelle che il calcolo del percorso tratta già come automobili
  — un criterio che i mezzi hanno di loro e non un elenco da tenere allineato — [D39](00-decisioni-tecniche.md)
- [x] Scheda del mezzo personale: targa, marca, modello, anno, motorizzazione, consumo reale,
      capacità del serbatoio o della batteria
- [x] Consumo reale invece di quello dichiarato: chi tiene i pieni sa che sono due numeri diversi
- [x] Sezione separata nella navigazione, che non si mescola alla flotta aziendale

### Comparatore

- [x] Dato un itinerario, calcolare il costo con **ogni** mezzo personale disponibile
- [x] L'itinerario si calcola **una volta sola**: cambia il mezzo, non il percorso. La distanza e la
      durata si riusano, e la chiamata esterna resta una — vedi H5 e `src/services/cache.ts`
- [x] Eccezione: se i mezzi hanno vincoli di sagoma diversi il percorso cambia davvero, e allora le
      chiamate sono più di una. Per automobili e motocicli non succede
- [x] Prospetto affiancato: costo totale, costo al km, carburante consumato, durata, CO₂
- [x] Evidenziare il più conveniente **e di quanto**: "12,40 € in meno" dice più di un primo posto
- [x] Il confronto deve reggere fra motorizzazioni diverse: un elettrico e un diesel si confrontano
      in euro, non in litri
- [x] Caso limite del plug-in: sotto l'autonomia elettrica vince quasi sempre, sopra dipende. È il
      caso in cui il comparatore serve di più, ed è anche l'unico che richiede il modello a due tratti

### Pianificazione personale

- [x] Viaggio personale con tappe, come quello aziendale ma senza carico, finestre orarie e autista
- [x] Andata e ritorno, che nell'uso personale è la norma e non l'eccezione
- [x] Storico dei viaggi personali, separato da quello aziendale
- [x] Costo per persona quando si viaggia in più di uno: è la domanda vera di chi divide le spese

## Definizione di completato

Si inseriscono due mezzi personali con motorizzazioni diverse, si pianifica un viaggio
Milano–Roma, e l'applicazione dice quale conviene e di quanto, con i numeri che lo giustificano.

## Note

Il comparatore è anche il modo più onesto di verificare il motore di calcolo dei costi: se dà una
risposta che contraddice l'intuizione di chi possiede quei mezzi, o l'intuizione è sbagliata o lo è
il calcolo — e in entrambi i casi si impara qualcosa. È un test di realtà che la parte aziendale,
dove nessuno conosce a memoria il costo di un giro di consegne, non offre.
