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

1. **Il browser può sfrattare l'archivio da solo.** `navigator.storage.persist()` non compare da
   nessuna parte in `src/`, quindi l'origine è dichiarata «best effort» ed è candidata allo sfratto
   sotto pressione di spazio o per inattività.
2. **E l'applicazione copre la perdita invece di segnalarla.** `ensureSeeded()` semina i dati
   dimostrativi quando `companies.count()` vale zero: un archivio sfrattato e un primo avvio sono
   **indistinguibili**. Chi riapre dopo due settimane trova due aziende inventate al posto delle
   proprie, e nessun avviso. È la parte peggiore del rischio, perché toglie l'allarme senza togliere
   il danno.

**Mitigazione, ora una casella e non una buona intenzione.** Il «promemoria periodico di backup»
citato qui dal primo giorno non è mai esistito in nessuno step. Ora è il **blocco 2 bis** dello
[Step 02](02-modello-dati.md): richiesta di conservazione dell'archivio, primo avvio come scelta
esplicita, data dell'ultimo backup con avviso, spazio occupato, e un avvio che fallisce senza pagina
bianca.

**Che cosa la mitigazione non copre**, e va detto perché non si creda il rischio chiuso: disco rotto,
computer rubato, o l'utente che svuota i dati del sito deliberatamente. Per quelli serve una copia
altrove. Non si chiude allo Step 11 come diceva questa riga — il backup su cartella lì previsto vale
per chi installa, e [D27](00-decisioni-tecniche.md) registra che il browser resta un canale che il
committente vuole tenere.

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
