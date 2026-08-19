# Step 13 — Account, inviti e condivisione delle aziende

> Stato: **[ ] Da valutare — 0/12** · Taglia: **L** · Dipende da: una decisione del committente. La dipendenza dal proprietario esplicito dello Step 15 **è caduta**: quel proprietario è stato cancellato, vedi [D23](00-decisioni-tecniche.md)
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 12, insieme allo
> [Step 12](12-cloud-login.md).
>
> **Cinque delle dodici caselle qui sotto sono la stessa cosa di cinque caselle dello Step 12**, e
> sono marcate. I due step sono **strade alternative** — servizio gestito qui, backend proprio là —
> quindi il giorno della decisione una delle due liste diventa `[-]` per intero e le cinque non si
> fanno due volte. Restano scritte in entrambi i posti perché descrivono la stessa cosa **su strade
> diverse**, e il contatore del blocco lo dichiara: 32 caselle scritte, 27 distinte —
> [D36](00-decisioni-tecniche.md).

## La richiesta

Account collegati a Google e Apple ID, possibilità di invitare un altro account tramite un
codice e condividere con lui una company. Un account può creare quante aziende e quanti
mezzi vuole.

## La valutazione, in breve

**Non è realizzabile restando in locale.** Non è un limite di implementazione ma della cosa
stessa: condividere una company tra due account significa, per definizione, che i dati
vivono in un posto raggiungibile da entrambi. Un database nel browser di una persona non è
raggiungibile dal browser di un'altra.

Anche l'autenticazione da sola richiede un server:

- **Google** si potrebbe integrare lato client con Google Identity Services e ottenere un
  token di identità. Ma senza un server che lo verifichi, quel token dimostra soltanto che
  qualcuno ha fatto login sul proprio computer: non protegge nulla e non abilita nessuna
  condivisione.
- **Apple Sign In su web** richiede obbligatoriamente un backend: serve un dominio
  verificato e un _client secret_ che è un JWT firmato con una chiave privata, la quale non
  può stare nel browser. Richiede inoltre l'iscrizione all'Apple Developer Program, circa
  99 $ l'anno.

Quindi la domanda vera non è "si può fare senza troppi casini", ma **quando** conviene
introdurre il server. La risposta pragmatica: appena la condivisione serve davvero, non
prima.

## Le tre strade possibili

### A. Supabase come backend gestito — _la più conveniente_

Un servizio gestito che fornisce Postgres, autenticazione e permessi a livello di riga.

- Google: configurazione di circa quindici minuti, nessun costo.
- Apple: funziona, ma richiede comunque l'Apple Developer Program a pagamento.
- Inviti e condivisione: tabella `memberships` che collega utenti e aziende, più un codice
  di invito a scadenza. Le regole di accesso si scrivono una volta nel database e valgono
  per qualsiasi client.
- Costo: zero sul piano gratuito, ampiamente sufficiente per una flotta.
- Il modello local-first non si perde: Supabase può restare la copia condivisa mentre Dexie
  continua a servire l'uso offline.

### B. Backend proprio

Massimo controllo e nessun vincolo di piattaforma, ma significa scrivere e mantenere
autenticazione, permessi, backup e aggiornamenti. Ha senso solo se emergono requisiti che un
servizio gestito non copre.

### C. Rimandare, tenendo la strada aperta

Non fare nulla ora e continuare in locale. Non è una rinuncia: il layer Repository già
scritto è esattamente ciò che rende questo passaggio un'aggiunta e non una riscrittura.
Nel frattempo l'export/import JSON copre il caso "passare i dati a un collega", in modo
manuale ma funzionante.

## Raccomandazione

**Strada A, ma non adesso.** Prima portare a termine gli step 3-8: senza percorsi, costi e
report l'applicazione non ha ancora niente che valga la pena condividere. Quando arriva il
momento, partire con il solo Google: copre la quasi totalità dei casi e non costa nulla.
Apple si aggiunge dopo, se e quando serve davvero, insieme alla spesa dell'account
sviluppatore.

## Task, se la strada A viene approvata

- [ ] Creare il progetto Supabase e definire lo schema relazionale rispecchiando le entità Dexie
- [ ] Configurare l'accesso con Google
- [ ] Tabella `profiles` e tabella `memberships` con ruolo per ogni coppia utente-azienda
- [ ] Regole di accesso a livello di riga: si vedono solo le aziende di cui si è membri
- [ ] Generazione di codici di invito con scadenza e numero massimo di utilizzi
- [ ] Schermata di accettazione invito tramite codice
- [ ] Gestione dei membri di un'azienda: elenco, ruolo, revoca
- [ ] Implementare `SupabaseRepository` con le stesse firme dei repository esistenti · _alternativa a «Implementazione `HttpRepository`» dello [Step 12](12-cloud-login.md): se ne fa una sola_
- [ ] Selettore della modalità: solo locale, solo remota, ibrida con cache offline · _la stessa casella dello [Step 12](12-cloud-login.md), su qualunque strada_
- [ ] Migrazione guidata dei dati locali verso il proprio account · _alternativa alla «Migrazione guidata dei dati locali verso il server» dello [Step 12](12-cloud-login.md)_
- [ ] Spostare la chiave API del servizio di routing lato server, così da non esporla · _alternativa alla casella gemella dello [Step 12](12-cloud-login.md)_
- [ ] Informativa privacy e cancellazione dell'account su richiesta · _la stessa casella dello [Step 12](12-cloud-login.md) («Adeguamento GDPR»), su qualunque strada_

## Nota di sicurezza

In una versione web con autenticazione, la chiave API del servizio di routing non può più
stare nel client: chiunque apra gli strumenti per sviluppatori la vedrebbe e potrebbe
consumarla. Va spostata dietro una funzione lato server. È un vincolo che nasce insieme al
login, non dopo.
