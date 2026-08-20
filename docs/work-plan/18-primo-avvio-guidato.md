# Step 18 — Primo avvio guidato

> Stato: **[x] Completato — 14/14** · chiuso il 20 agosto 2026, blocco 9 bis · Taglia: **M** · Dipende da: 03 (anagrafiche), 05 (ricerca luoghi), 15 (la scelta di specie)
>
> **Posizione nella sequenza ([D14](00-decisioni-tecniche.md)):** blocco 9 bis, subito dopo il blocco 9.

## Il punto

Oggi chi apre Truck Track per la prima volta e sceglie «Parti da zero» viene lasciato **davanti a
un'applicazione vuota**, con dieci voci di menu e nessuna indicazione su quale aprire per prima. Il
minimo per arrivare a pianificare un viaggio sono tre cose in un ordine preciso — un titolare, un
punto di partenza, un mezzo — e nessuna schermata lo dice.

Il pezzo di valore non è l'accoglienza: è che **quell'ordine è obbligato e oggi è implicito**. Senza
sede il pianificatore non calcola nulla, e il pulsante «Crea e pianifica» si limita a restare
spento senza spiegare perché.

## Dove si innesta, e che cosa non tocca

**La schermata di primo avvio resta esattamente com'è, e non diventa un benvenuto.** Non dice
«benvenuto» per una ragione registrata in [D28](00-decisioni-tecniche.md): compare anche a chi i
dati li **aveva** e li ha persi per uno sfratto del browser, ed è l'ultimo momento in cui quella
perdita si rimedia importando un backup. Un cappello festoso davanti a quella scelta farebbe
esattamente il danno che D28 ha tolto — rendere un primo avvio e una perdita indistinguibili.

Il percorso guidato comincia **dopo** che si è scelto «Parti da zero». Le altre due strade — importa
un backup, carica i dati dimostrativi — arrivano già a un archivio popolato e non ci passano.

## Le decisioni prese dal committente, il 20 agosto 2026

1. **I passi sono cinque**, oltre alla schermata finale: titolare, punto di partenza, primo mezzo,
   prezzi del carburante, chiave OpenRouteService. Gli ultimi due sono **saltabili**; i primi tre no,
   perché sono il minimo che rende l'applicazione utilizzabile.
2. **Ogni passo salva alla conferma**, e non alla fine. Chi abbandona al secondo passo trova la
   propria azienda già creata: nessun lavoro buttato, nessuna schermata che tiene in ostaggio.
3. **Le illustrazioni grandi sono monocromatiche**, nella stessa famiglia delle icone dei mezzi.
   Nessuna eccezione a [D12](00-decisioni-tecniche.md) — un'illustrazione a colori qui insegnerebbe
   che il colore non vuol dire niente, e da domani non vorrebbe dire niente da nessuna parte.
4. **Lo stesso percorso si riapre** da «Nuova azienda» e «Nuovo garage», senza il cappello di
   benvenuto: chi crea il secondo titolare ha lo stesso problema del primo giorno, e il form secco
   di oggi non glielo dice.

## Perché il blocco 9 bis e non prima

Il passo 1 chiede **azienda o garage personale**, e quella scelta esiste solo dal blocco 9: il
contrassegno di specie su `Company` nasce lì. Anche il passo 3 ne dipende — le tipologie di mezzo
proposte cambiano con la specie del titolare.

Non dipende invece dall'esportazione (blocco 10), dal guscio desktop (11) né dal cloud (12), e per
questo non aspetta.

**Il rischio dichiarato:** se la risposta a [D27](00-decisioni-tecniche.md) portasse account e
aziende condivise, il primo avvio guadagnerebbe un passo di accesso **davanti** a questi. Sarebbe
un passo in più, non una riscrittura — il percorso resta lo stesso una volta entrati — e non è un
motivo per rimandare di quattro blocchi qualcosa che serve a ogni utente nuovo da domani.

## Task

### Il percorso

- [x] Stepper riusabile: passi dichiarati, avanzamento visibile, ritorno al passo precedente
- [x] Ogni passo scrive in archivio **alla conferma**, non alla fine: chi esce ritrova ciò che ha già creato
- [x] Si innesta dopo «Parti da zero», e la schermata di primo avvio resta invariata ([D28](00-decisioni-tecniche.md))
- [x] Si abbandona da ogni passo, e il cruscotto dice che cosa manca ancora per poter pianificare
- [x] Lo stesso percorso si riapre da «Nuova azienda» e «Nuovo garage», senza il cappello di benvenuto

### I passi

- [x] **Chi sei** — azienda o garage personale, con il nome. È la scelta di specie del blocco 9
- [x] **Il punto di partenza** — indirizzo con ricerca e posizione sulla mappa, riusando il selettore esistente
- [x] **Il primo mezzo** — tipologia, nome, targa, alimentazione, consumo; le tipologie proposte dipendono dalla specie del titolare. **Cinque campi e non tre**, e il motivo è lo schema: `vehicleDraftSchema` rende obbligatorio anche il nome, e l'alimentazione decide quale prezzo chiede il passo dopo — [D40](00-decisioni-tecniche.md)
- [x] **I prezzi alla pompa** — uno per carburante usato. Saltabile: un titolare nasce già con i predefiniti, che però sono numeri nostri e non suoi
- [x] **La chiave OpenRouteService** — con il perché in una riga: senza, le distanze sono stimate in linea d'aria per 1,32 e ogni costo poggia su quella stima. Saltabile
- [x] Schermata finale: che cosa si può fare adesso, con il collegamento diretto al primo viaggio

### La grafica

- [x] Illustrazioni grandi monocromatiche, in famiglia con le icone dei mezzi: tratto 1,6 px, `currentColor`, nessun riempimento, nessun esadecimale
- [x] Nessuna eccezione a [D12](00-decisioni-tecniche.md): il colore resta riservato allo stato, anche qui
- [x] Si usa sul telefono: un passo per schermata, bersagli a 44 px sotto `touch:`, nessuno sbordo a 375, 768 e 1024 px

## Definizione di completato

Chi apre Truck Track su un browser pulito, sceglie «Parti da zero» e segue il percorso arriva a
pianificare un viaggio **senza aprire un form da solo**. E chi lo abbandona al secondo passo,
riaprendo l'applicazione, ritrova la propria azienda già creata e un cruscotto che gli dice che cosa
manca.

## Che cosa NON comprende, ed è deliberato

- **La schermata di primo avvio non si tocca.** Le sue tre strade e il suo avviso sulla perdita dei
  dati restano parola per parola: sono il rimedio a un danno misurato, non un'introduzione.
- **Nessun dato inventato.** Il percorso non semina niente «per far vedere come funziona»: chi vuole
  provare ha già la terza strada del primo avvio, e mescolare le due era esattamente il difetto che
  D28 ha tolto.
- **Nessun passo per gli autisti.** Vale solo per il titolare azienda, quindi comparirebbe a metà
  degli utenti, e la rubrica non serve a pianificare il primo viaggio. Si aggiunge se l'uso lo chiede.

## Che cosa il blocco NON ha chiuso, e va saputo

Sta per esteso in [D40](00-decisioni-tecniche.md); qui i titoli.

- **Il percorso non chiede logo, partita IVA e contatti.** Un titolare nato da qui ha quei campi
  vuoti finché non li compila dal form del titolare, che resta al suo posto **per la modifica**.
- **Ibrido e plug-in non si scelgono al passo 3**: il percorso copre i due casi puri, termico ed
  elettrico. Sono i due casi con due fonti di energia da dichiarare, e stanno nel form completo.
- **La «sede base» del mezzo resta vuota**, ed è deliberato: con una sola sede non distingue niente.
- **I nove pulsanti spenti senza spiegazione restano.** Il rimedio di questo blocco è il riquadro
  del cruscotto, non un giro su nove schermate — è il debito 7 di [RIPRENDI-QUI.md](RIPRENDI-QUI.md).

## Note

Il percorso è anche il modo più onesto di misurare quanto l'applicazione è difficile da cominciare:
ogni passo che serve a renderla utilizzabile è un passo che oggi l'utente deve indovinare. Se in
fase di scrittura i passi obbligatori risultassero più di tre, il problema non è il percorso — è
che l'applicazione chiede troppo prima di dare qualcosa.
