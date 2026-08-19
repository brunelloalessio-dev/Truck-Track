# Step 03 — Company e gestione flotta

> Stato: **[x] Chiuso — 25/26 fatti, 1 rientrata** · Taglia: **L** · Dipende da: Step 02
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 7, **chiuso il 19 agosto 2026** insieme al resto del blocco; la capacità in bancali era già **chiusa dal blocco 3** insieme al campo gemello sulla tappa. La sola rientrata resta la gestione sedi, spostata allo [Step 05](05-mappa-geocoding.md).

## Obiettivo

Poter creare aziende e popolarle di mezzi, con una griglia della flotta immediatamente
leggibile grazie alle icone per tipologia.

## Task

### Company

- [x] Elenco company con indicatori sintetici: numero mezzi, viaggi del mese, costo del mese.
      **Chiuso dal blocco 7**: `useCompanyStats` aggrega viaggi e costo del mese su tutti i mezzi
      dell'azienda, sul modello di `useVehicleStats`
- [x] Creazione e modifica: ragione sociale, partita IVA, sede, contatti, logo. **Chiuso dal blocco
      7**: `Company.logo` è una data URL ridimensionata lato client a 256×256 e limitata a 150 kB
      prima del salvataggio, per non gonfiare il file di backup
- [x] Selettore di company attiva nell'intestazione, con persistenza della scelta
- [-] ~~Gestione sedi e magazzini, con posizione scelta sulla mappa~~ → **[Step 05](05-mappa-geocoding.md)**.
  Lo stesso lavoro era scritto in due documenti dello **stesso blocco**: qui una casella, là due.
  Non era lavoro doppio — nessuno l'avrebbe fatto due volte — era un **conteggio** doppio, e
  gonfiava il denominatore di entrambi gli step. Vive nello Step 05 perché la parte difficile è
  la scelta del punto sulla mappa, che vuole MapLibre, la ricerca e il geocoding inverso: sono
  tutte caselle di lì, e la pagina gemella esiste già (`PlacesPage`, stesso CRUD di un punto con
  nome, indirizzo e coordinate) — [D36](00-decisioni-tecniche.md)
- [x] Eliminazione con conferma esplicita e riepilogo di cosa verrà eliminato a cascata.
      **La rilettura del blocco 6 ter l'aveva riportata a metà, e una riga l'ha richiusa:** la
      conferma nominava «N mezzi, la rubrica e tutti i viaggi» mentre `companyRepo.remove` svuota
      **dodici** tabelle — il blocco 4 le aveva aggiunto autisti, registro e scadenze, il blocco 5
      prezzi e tariffe, e questa riga non se n'era accorta. Una conferma che dichiara meno di quello
      che succede è [D26](00-decisioni-tecniche.md) vista dall'altro lato: lì i numeri cambiavano da
      soli, qui spariva roba che nessuno aveva nominato

### Tipi di mezzo

- [x] Set di icone SVG coerenti per ogni tipologia standard
- [x] Valori predefiniti per tipologia: capacità, dimensioni, consumo medio, profilo di routing
- [x] Selettore visuale della tipologia in fase di creazione mezzo

### Mezzi

- [x] Griglia della flotta a schede, con icona, targa, nome e stato
- [x] Filtri per tipologia, stato e disponibilità; ricerca testuale. **Chiuso dal blocco 7**:
      "disponibile" significa stato `active` **e** nessun viaggio con stato `running` che lo
      impegna oggi — uno switch, non una terza voce nel filtro Stato, che sarebbe stata ridondante
- [x] Creazione mezzo con form a sezioni:
  - [x] Identità: nome, targa, marca, modello, anno, telaio, tipologia. **Chiuso dal blocco 7**:
        `Vehicle.chassisNumber`, opzionale
  - [x] Tecnica: dimensioni, peso a vuoto, massa complessiva, assi, merci pericolose. **Chiuso dal
        blocco 7**: `Vehicle.emptyWeightKg`, opzionale e **in chilogrammi** — `grossWeightT` resta
        l'unica eccezione alle unità di base, per un dato che si legge da un documento (S1)
  - [x] Capacità: portata in kg e volume in m³
  - [x] Capacità in **bancali** (`capacityPallets`), **opzionale** — [D24](00-decisioni-tecniche.md).
        _Fatta nel blocco 3_, insieme al campo gemello, perché aprire `Stop` e `Vehicle` in due
        momenti diversi avrebbe voluto dire due migrazioni invece di una.
        È il campo gemello di `Stop.demandPallets` dello [Step 06](06-pianificazione-percorso.md), e
        i due si confrontano solo quando entrambi ci sono. Va con gli altri campi numerici brevi,
        quindi resta nella griglia a due colonne che le _Regole grafiche_ ammettono per eccezione —
        «Pesi e capacità» è passata da tre colonne a quattro da `tablet:` in su, e resta a due sotto.
        **Vuoto e zero restano distinti**: il campo tiene `null` finché nessuno lo dichiara, e la
        scheda del mezzo mostra la riga «Bancali» **solo** se c'è — un «—» direbbe «zero posti» a
        chi legge in fretta. Nessun valore predefinito nel catalogo delle tipologie, o il campo
        sarebbe sempre presente, cioè il contrario di opzionale
  - [x] Consumi: km/l, tipo di carburante, capacità serbatoio
  - [x] Costi: costo extra al km, costo fisso per viaggio, costo orario autista
  - [x] Operatività: autista assegnato, sede base, stato, note. **L'autista è chiuso dal blocco 4**
        — [D25](00-decisioni-tecniche.md) — e **la sede base dal blocco 7**: `Vehicle.depotId`,
        opzionale, con lo stesso trattamento di `driverId` — un mezzo archiviato o senza sede resta
        scelto in scheda tramite `selectableOptions()` anche se la sede nel frattempo è archiviata (D32)
- [x] Precompilazione intelligente dei campi dai default della tipologia scelta
- [x] Duplicazione di un mezzo esistente (una flotta ha spesso mezzi gemelli)
- [x] Validazione con messaggi chiari e in italiano

### Motorizzazione

L'estensione delle motorizzazioni (**ibrido** e **ibrido plug-in**) **è stata spostata allo
[Step 08](08-costi-carburante.md)**, dove vive il modello a due fonti di energia. Era scritta in
entrambi i documenti, e lo stesso lavoro veniva contato due volte: il motivo dello spostamento è in
[D14](00-decisioni-tecniche.md).

Qui resta solo la parte che **non dipende dal modello dei costi** e che si può fare già oggi sui
cinque valori esistenti:

- [x] **Contrassegno di motorizzazione** su ogni mezzo, leggibile a colpo d'occhio nella griglia
      flotta, nella scheda del mezzo e ovunque compaia un mezzo scelto (pianificatore, report).
      **Chiuso dal blocco 7** su griglia flotta e scheda del mezzo (`PowertrainBadge`, su
      `VehicleCard` e `VehicleDetailHeader`); pianificatore e report restano fuori dal perimetro
      del blocco — nessun `<Badge>` di motorizzazione lì ancora
- [x] Il contrassegno deve funzionare **senza colore**, perché l'interfaccia è monocromatica
      ([D12](00-decisioni-tecniche.md)): serve un segno grafico distinguibile per forma, non per
      tinta, e leggibile a 16 px. **Chiuso dal blocco 7**: un'icona diversa per motorizzazione
      (`Fuel`/`Leaf`/`PlugZap`/`BatteryCharging`), tono neutro su tutte e quattro — nessuna
      differenza di colore fra motorizzazioni
- [x] Filtro della flotta per motorizzazione, accanto a quelli per tipologia e stato. **Chiuso dal
      blocco 7**, in `FleetFilters.tsx`

### Manutenzione

- [x] Registro scadenze per mezzo: revisione, assicurazione, bollo, tagliando. _Chiusa dal blocco 4._
      Non sono più due date sul mezzo: sono righe di `MaintenanceSchedule`, con storia, importo e
      cadenza — [D23](00-decisioni-tecniche.md). La scheda del mezzo ha una scheda «Manutenzione» che
      le mostra insieme al registro, e il tagliando è la specie **a chilometri**, non a data
- [x] Segnalazione visiva delle scadenze imminenti o superate nella griglia flotta. _Rifatta dal
      blocco 4:_ la pastiglia non legge più due campi del mezzo ma la scadenza peggiore fra le sue,
      calcolata una volta sola per tutta la griglia e passata alla scheda — una ricerca per scheda
      sarebbe stata un lavoro quadratico a ogni render

## Definizione di completato

Si creano due company con mezzi diversi, la griglia li mostra correttamente con le icone
giuste, i filtri funzionano, e cambiando company attiva l'elenco cambia di conseguenza.

## Rilievi della verifica del 18 agosto 2026

> **Chiusi dal blocco 7, il 19 agosto 2026.** I sei campi che questa sezione elencava come mancanti
> — logo, telaio, peso a vuoto, sede base, indicatori mensili di azienda, filtro disponibilità —
> sono tutti nel modello e nell'interfaccia. Nessuno ha richiesto una `version()` di Dexie o un
> passo di `backupSchema.ts`: sono tutti campi opzionali e non indicizzati, stesso precedente di
> `VehicleRoute.legs` (D32). Il testo originale resta qui perché racconta da dove si partiva.

Il contatore diceva 20/22, ma le caselle in questo documento sono 26 e le spuntate meritate sono 14.
Sei caselle segnate come fatte sono in realtà a metà, e **sono tutte assenze di campo nel modello,
non solo di interfaccia**: mancano il logo dell'azienda, il numero di telaio, il peso a vuoto, la
sede base del mezzo, gli indicatori "viaggi del mese" e "costo del mese" sulla scheda azienda, e il
filtro per disponibilità. Aggiungerle tocca `types.ts`, `schemas.ts`, lo schema Dexie e
`backupSchema.ts`, quindi impone il passaggio dal `critic`.

Una casella lasciata vuota era invece **sottostimata**: il registro scadenze ha già revisione e
assicurazione modificabili dal form; mancano bollo e tagliando e la vista di registro.
**Chiusa dal blocco 4**, e non nel modo che questa riga prevedeva: le due date non sono state
affiancate da altre due, sono **uscite dal mezzo** per diventare righe di una tabella con storia e
importo. Il form del mezzo oggi non ha più nessuna scadenza dentro.

**I depositi erano già completi nel modello e mai scritti dall'interfaccia** — `Depot`, `depotSchema`
e `depotRepo` con create/update/remove esistevano, ma nessun componente li chiamava in scrittura.
**Chiuso dal blocco 7**, nello [Step 05](05-mappa-geocoding.md): la pagina `/depots` ha sbloccato la
"sede base" del mezzo, come previsto.

## Note

I campi tecnici (altezza, peso, assi) non sono decorativi: alimentano direttamente il
profilo `driving-hgv` di OpenRouteService allo Step 06. Un camion alto 4 metri deve
ricevere un itinerario che eviti i sottopassi bassi.
