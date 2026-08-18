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

**Mitigazione:** export/import JSON obbligatorio già allo Step 02, con promemoria periodico
di backup. Il rischio si chiude definitivamente allo Step 11 (backup su file system) e allo
Step 12 (dati sul server).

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

## Domande ancora aperte

- [ ] Le finestre orarie di consegna sono un requisito reale o basta l'ordine delle tappe?
- [ ] Serve la gestione degli autisti come entità separata, con turni e ore di guida?
- [ ] Vanno gestiti ritiri oltre alle consegne (percorsi misti carico/scarico)?
- [ ] Serve tracciare l'esecuzione reale del viaggio (tappa completata, orario effettivo)?
- [ ] I costi di pedaggio vanno stimati o inseriti a consuntivo dall'autista?
- [ ] Quanti mezzi e quante tappe per viaggio nel caso d'uso reale? Determina quanto
      spingere sull'ottimizzazione allo Step 07.
