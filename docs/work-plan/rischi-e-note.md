# Rischi aperti, limiti noti e decisioni rimandate

Registro vivo: si aggiorna man mano che i rischi si concretizzano o vengono chiusi.

---

## R01 — Tile server della mappa · Priorità alta

I tile server pubblici di OpenStreetMap hanno una politica d'uso che vieta esplicitamente
l'uso applicativo continuativo. Vanno bene in sviluppo, non in produzione.

**Mitigazione:** il provider dei tile è configurabile. Prima di qualsiasi distribuzione va
sostituito con MapTiler, Carto o Protomaps, tutti con free tier adeguato a una flotta.

**Da chiudere entro:** Step 11.

---

## R02 — Limiti del free tier OpenRouteService · Priorità media

Circa 2.000 richieste al giorno, con limiti specifici e più stretti per la matrice distanze
e per l'ottimizzazione. Un uso intenso dello Step 07 può esaurirli.

**Mitigazione:** cache aggressiva di geocoding, percorsi e matrici; ricalcolo solo quando i
dati cambiano davvero; indicatore del consumo di quota nelle impostazioni. In caso di
necessità, ORS è self-hostabile con Docker su un server proprio.

---

## R03 — Perdita dei dati locali · Priorità alta

IndexedDB risiede nel profilo del browser. Svuotare i dati del sito, cambiare browser o
riformattare il computer significa perdere tutto.

**Il rischio era descritto per difetto**, e la revisione del 19 agosto 2026 lo ha allargato: l'elenco
qui sopra contiene solo le perdite che l'utente provoca. Ne mancavano due, peggiori perché non
richiedono che nessuno faccia niente.

1. **Il browser può sfrattare l'archivio da solo.** L'origine è candidata allo sfratto sotto
   pressione di spazio o per inattività, e la richiesta di conservazione non è una garanzia.
2. **E l'applicazione copriva la perdita invece di segnalarla.** `ensureSeeded()` seminava i dati
   dimostrativi quando `companies.count()` valeva zero: un archivio sfrattato e un primo avvio erano
   **indistinguibili**. Chi riapriva dopo due settimane trovava due aziende inventate al posto delle
   proprie, e nessun avviso. Era la parte peggiore del rischio, perché toglieva l'allarme senza
   togliere il danno.

**Mitigazione: fatta il 19 agosto 2026, blocco 2 bis dello [Step 02](02-modello-dati.md).** Il
«promemoria periodico di backup» citato qui dal primo giorno non era mai esistito in nessuno step.
Ora esistono cinque cose, tutte verificate a schermo:

- la conservazione dell'archivio si chiede a `navigator.storage.persist()`, dentro un gesto
  dell'utente, e **l'esito si legge nelle impostazioni** in tutti e tre i casi possibili;
- il primo avvio è una **scelta esplicita**, e la sua traccia vive dentro l'archivio: uno sfratto la
  porta via con i dati, quindi la schermata ricompare ed è quello che rende la perdita visibile —
  con l'avviso di importare il backup invece di ricominciare;
- la **data dell'ultimo backup** con avviso oltre i 14 giorni, in una riga delle impostazioni e in
  una pastiglia nella barra superiore;
- lo **spazio occupato e concesso**, dichiarato come ordine di grandezza;
- un avvio che fallisce **non lascia più la pagina bianca**, eventi Dexie `blocked` e
  `versionchange` compresi, e le scritture che fallivano in silenzio hanno un messaggio.

**Che cosa la mitigazione non copre**, e va detto perché non si creda il rischio chiuso:

- **Lo sfratto resta possibile.** `persist()` è una richiesta: **misurato il 19 agosto, Chromium ha
  risposto no**, in silenzio, con 341 kB occupati su 4,9 GB concessi. La difesa che funziona su
  tutte le piattaforme resta il backup esplicito — ed è il motivo per cui la sua data è diventata
  una cosa che si vede.
- **Disco rotto, computer rubato, dati del sito svuotati a mano.** Per quelli serve una copia
  altrove, e la domanda che la sblocca è in [D27](00-decisioni-tecniche.md). Non si chiude allo
  Step 11 come diceva questa riga: il backup su cartella lì previsto vale per chi installa, e il
  browser resta un canale che il committente vuole tenere.
- **Su iPhone e iPad la finestra è di sette giorni** d'uso di Safari senza interazione col sito:
  l'installazione alla schermata Home è la condizione per tenere i dati, e va fatta **prima** di
  inserirne di veri, perché la Home app ha un archivio separato. È in [D27](00-decisioni-tecniche.md);
  la casella che la renderebbe possibile — manifest e icone — è ancora aperta nello
  [Step 01](01-fondamenta.md).

**Priorità: resta alta.** Non perché la mitigazione non abbia funzionato, ma perché ciò che resta
scoperto — nessuna copia fuori da questo browser — è esattamente la parte che il blocco 2 bis
non poteva chiudere da sola.

---

## R04 — Qualità dell'euristica di ottimizzazione · Priorità media

Un'euristica non garantisce l'ottimo. Su istanze difficili può produrre soluzioni che un
pianificatore esperto migliorerebbe a occhio, minando la fiducia nello strumento.

**Mitigazione:** l'utente può sempre modificare a mano il risultato e bloccare le proprie
assegnazioni; l'applicazione mostra il confronto di costo tra soluzione manuale e
automatica, senza imporre la seconda. Casi di prova con ottimo noto nella suite di test.

---

## R05 — Precisione dei dati sulle restrizioni per mezzi pesanti · Priorità media

I dati OpenStreetMap sulle restrizioni di peso, altezza e ZTL sono buoni ma non completi né
uniformi sul territorio. Un itinerario potrebbe risultare non percorribile nella realtà.

**Mitigazione:** avviso esplicito che il percorso è indicativo e va verificato dall'autista.
Se il problema si dimostra concreto sul campo, HERE Maps resta l'alternativa con dati
commerciali verificati, e l'interfaccia astratta del provider rende il passaggio contenuto.

---

## R06 — Costi di firma per la distribuzione desktop · Priorità bassa

Firma e notarizzazione richiedono un account sviluppatore Apple (circa 99 $ l'anno) e un
certificato Windows.

**Da decidere:** se l'applicazione resta a uso interno, si può distribuire senza firma
accettando gli avvisi di sicurezza all'installazione. Decisione da prendere allo Step 11.

---

## R07 — Basemap CARTO in produzione · Priorità bassa

Gli stili vettoriali `basemaps.cartocdn.com` sono gratuiti e non richiedono chiave, ma sono
soggetti alle condizioni d'uso di CARTO. Vanno verificate prima di una distribuzione a
clienti terzi. Le alternative con free tier adeguato restano MapTiler e Protomaps, e il
provider dello stile è già isolato in un unico punto di `MapView`.

---

## R08 — Le condizioni d'uso dei servizi gratuiti sono vincoli di prodotto · Priorità media

Il progetto usa oggi due servizi gratuiti senza contratto: **Nominatim** per la ricerca indirizzi
quando manca la chiave, e **OpenRouteService** per itinerari e geocoding quando la chiave c'è.
Entrambi hanno condizioni d'uso che limitano la frequenza delle richieste e l'uso applicativo, e
`src/services/cache.ts` esiste esattamente per rispettarle — ma **le condizioni non sono scritte da
nessuna parte in questi documenti**, quindi nessuno può verificare se il limitatore di frequenza sia
tarato sul valore giusto o su un numero scelto a occhio.

È lo stesso genere di rischio di [R01](#r01--tile-server-della-mappa--priorità-alta) e
[R07](#r07--basemap-carto-in-produzione--priorità-bassa), e va trattato insieme a loro: sono tutti e
tre casi in cui il prodotto dipende dalla cortesia di qualcun altro.

**Mitigazione:** annotare qui i limiti veri, con la fonte e la data di verifica, e confrontarli con i
valori del limitatore. Da rifare prima di ogni distribuzione, perché sono condizioni che cambiano.

**Nota separata, ma della stessa famiglia:** il repository non dichiara una licenza propria. Finché
resta privato non produce effetti; il giorno in cui viene condiviso, l'assenza di licenza è essa
stessa una scelta, e conviene che sia deliberata.

**Stato: nessuna casella, e la condizione è scritta** — si apre prima di una distribuzione a terzi,
insieme a [R01](#r01--tile-server-della-mappa--priorità-alta) e
[R07](#r07--basemap-carto-in-produzione--priorità-bassa), che sono la stessa famiglia. Il criterio
delle caselle senza blocco sta in [D36](00-decisioni-tecniche.md).

---

## Domande ancora aperte

- [ ] Le finestre orarie di consegna sono un requisito reale o basta l'ordine delle tappe?
- [x] ~~Serve la gestione degli autisti come entità separata, con turni e ore di guida?~~
      **Risposta del 19 agosto 2026: l'entità sì, i turni no.** Nasce una rubrica minima degli
      autisti, perché le scadenze delle persone hanno bisogno di un intestatario; turni e ore di
      guida restano fuori, perché non condizionano la circolazione del mezzo. Il criterio e la
      decisione in [D25](00-decisioni-tecniche.md)
- [x] ~~Vanno gestiti ritiri oltre alle consegne (percorsi misti carico/scarico)?~~
      **Risposta del 19 agosto 2026: no.** «Una tappa generalmente non è un ritiro, parte dal punto
      di ritiro, scarica in altri posti, ritorna al punto di partenza.» La conseguenza — il controllo
      di capacità cumulativo è corretto e va commentato — sta in [D24](00-decisioni-tecniche.md)
- [ ] Serve tracciare l'esecuzione reale del viaggio (tappa completata, orario effettivo)?
- [ ] I costi di pedaggio vanno stimati o inseriti a consuntivo dall'autista?
- [ ] Quanti mezzi e quante tappe per viaggio nel caso d'uso reale? Determina quanto
      spingere sull'ottimizzazione allo Step 07.
