import { currentRuntime, type Runtime } from './runtime'

/**
 * Le parole che dipendono da **dove stanno i dati**, e le due versioni a fianco.
 *
 * Nel browser l'archivio è del browser: può rimuoverlo per fare spazio, si svuota con «cancella i
 * dati del sito», e il computer è solo il posto in cui il browser gira. Nel programma installato
 * l'archivio è una cartella dell'applicazione su questo computer, e niente di tutto questo è vero
 * ([D41](../../docs/work-plan/00-decisioni-tecniche.md)). Le due frasi non sono la stessa con una
 * parola cambiata: dicono cose diverse su che cosa si può perdere e come.
 *
 * **Stanno tutte qui, e non sparse nei sei componenti che le mostrano**, per due motivi. Chi cambia
 * una frase vede la sua gemella a un'occhiata, e non si dimentica di dire la stessa cosa nell'altro
 * luogo. E un test passa su **ogni** valore del lessico desktop e vieta le parole che lì sono false:
 * una frase nuova che dicesse «browser» al programma installato rompe il test invece di
 * raggiungere l'utente.
 *
 * **Che cosa non dicono, di proposito.** Il desktop non promette «al sicuro»: la cartella resta su
 * un disco che si può rompere o su un computer che si può perdere, e il backup resta consigliato —
 * è la stessa regola di [R03](../../docs/work-plan/rischi-e-note.md), e vale per chi installa.
 */
export interface StorageWords {
  /** Titolo del primo avvio: dice il fatto, non «benvenuto» — [D28]. */
  firstRunTitle: string
  /** Perché un archivio può essere vuoto, dopo la frase in grassetto che è uguale per tutti. */
  firstRunReason: string
  /** La nota in fondo al primo avvio. */
  firstRunFootnote: string
  /** Sottotitolo della scheda «Archivio locale» nelle impostazioni. */
  archiveSubtitle: string
  /** Sottotitolo della scheda «Dati e backup» nelle impostazioni. */
  dataSubtitle: string
  /** La frase in grassetto dell'avviso «nessun backup». */
  noBackupLead: string
  /** Che cosa si rischia, subito dopo. */
  noBackupRest: string
  /** Dove sta la chiave di OpenRouteService, accanto al campo. */
  keyHint: string
  /** La stessa cosa, nel passo della chiave del percorso guidato. */
  keyFootnote: string
  /**
   * La promessa di conservazione, per ciascuno dei tre esiti di `persistenceState()`.
   *
   * Le chiavi sono scritte per esteso e non importate da `PersistenceState`: `src/lib` non importa
   * dai servizi. Se l'unione dei tre esiti cambiasse, `ArchiveCard` smetterebbe di compilare
   * (indicherebbe una chiave che qui non c'è), e il test dei tipi lo dice per primo.
   */
  persistence: Record<'persisted' | 'best-effort' | 'unsupported', string>
  /** Dopo che la richiesta di conservazione è stata respinta. */
  persistenceRefused: string
  /** Quando l'ambiente non dichiara lo spazio occupato. */
  spaceUnknown: string
  /** Sotto i numeri dello spazio: sono ordini di grandezza, non misure. */
  spaceRounded: string
  /** Gli errori dell'archivio che nominano il luogo (`describeError`), per nome dell'errore. */
  errors: Record<
    | 'QuotaExceededError'
    | 'VersionError'
    | 'MissingAPIError'
    | 'InvalidStateError'
    | 'SecurityError'
    | 'UnknownError'
    | 'NotFoundError',
    string
  >
  /** Le schermate di avvio in cui l'archivio non si apre, con più finestre dello stesso programma. */
  startup: {
    slowDescription: string
    blockedTitle: string
    blockedDescription: string
    outdatedTitle: string
    outdatedDescription: string
  }
  /** Quando l'ambiente non sa elaborare un'immagine (`imageResize`). */
  imageUnsupported: string
}

/** Le parole di sempre, **invariate**: sono ciò che l'applicazione web ha detto fin dal blocco 2 bis. */
const BROWSER: StorageWords = {
  firstRunTitle: "L'archivio di questo browser è vuoto",
  firstRunReason:
    'Un archivio vuoto può voler dire che è la prima volta che apri Truck Track su questo browser, oppure che i dati sono stati rimossi — dal browser per fare spazio, o svuotando i dati del sito.',
  firstRunFootnote:
    "I dati restano su questo computer, dentro questo browser: nessun server, nessun account. Alla conferma chiediamo al browser di conservarli — l'esito è nelle impostazioni, insieme allo spazio occupato e alla data dell'ultimo backup.",
  archiveSubtitle:
    "I dati vivono in questo browser: qui c'è quanto il browser promette e quanto spazio occupano",
  dataSubtitle:
    'I dati vivono in questo browser: senza backup si perdono svuotando i dati del sito',
  noBackupLead: 'Nessun backup su questo browser.',
  noBackupRest:
    "Se l'archivio si perde — il browser fa pulizia, o qualcuno svuota i dati del sito — non c'è nulla da cui tornare indietro.",
  keyHint: 'Resta su questo browser e non viene mai inviata altrove.',
  keyFootnote:
    'La chiave resta su questo browser e non entra nel file di backup: dopo un ripristino, o su un altro computer, va reinserita. Puoi saltare adesso e inserirla dalle impostazioni.',
  persistence: {
    persisted:
      "Il browser ha accettato di conservare l'archivio: non lo rimuoverà per fare spazio. Restano fuori dalla sua promessa il disco rotto, il computer perso e chi svuota i dati del sito a mano — per quelli serve il backup.",
    'best-effort':
      "L'archivio è dichiarato «al meglio possibile»: il browser può rimuoverlo quando lo spazio scarseggia, senza chiedere niente a nessuno. Chiederlo non costa nulla, ma la risposta non dipende da noi.",
    unsupported:
      "Questo browser non dice se conserva l'archivio o no. Non vuol dire che lo cancellerà: vuol dire che non lo promette, e che il backup resta l'unica difesa verificabile.",
  },
  persistenceRefused: 'Il browser ha deciso di no. Non è un errore e si può riprovare più avanti.',
  spaceUnknown: 'Questo browser non dichiara lo spazio occupato.',
  spaceRounded:
    'Sono numeri arrotondati apposta dal browser: si leggono come ordine di grandezza, non come misura.',
  errors: {
    QuotaExceededError:
      "Lo spazio che il browser concede a questa applicazione è esaurito: l'ultima modifica non è stata salvata. Esporta un backup e libera spazio prima di continuare.",
    VersionError:
      "L'archivio è stato aggiornato da una versione più recente dell'applicazione, aperta in un'altra scheda. Ricarica la pagina.",
    MissingAPIError:
      'Questo browser non mette a disposizione un archivio locale. Alcuni browser lo disattivano nelle finestre in navigazione privata, e senza archivio non è possibile conservare nulla.',
    InvalidStateError:
      "L'archivio non è utilizzabile in questa finestra. Alcuni browser lo disattivano in navigazione privata.",
    SecurityError: "Il browser ha negato a questa pagina l'accesso all'archivio locale.",
    UnknownError:
      'Il browser non è riuscito a scrivere sul disco. Può succedere quando lo spazio è quasi esaurito o il disco è protetto in scrittura.',
    NotFoundError: "L'elemento non esiste più: può essere stato eliminato da un'altra scheda.",
  },
  startup: {
    slowDescription:
      "L'apertura dei dati locali è ancora in corso. Se hai un'altra scheda aperta su Truck Track, chiuderla di solito sblocca la situazione.",
    blockedTitle: "Un'altra scheda tiene aperto l'archivio",
    blockedDescription:
      "Per aggiornare la struttura dei dati questa deve essere l'unica scheda aperta su Truck Track. Chiudi le altre, poi ricarica: nessun dato è stato toccato.",
    outdatedTitle: 'Questa scheda non è più aggiornata',
    outdatedDescription:
      "Un'altra scheda ha aggiornato l'archivio a una versione più recente. Questa è stata scollegata per non scriverci dentro dati in un formato che non esiste più.",
  },
  imageUnsupported: "Il browser non supporta l'elaborazione di questa immagine.",
}

/**
 * Le parole del programma installato.
 *
 * Il primo avvio dice una cosa che nel browser non serve: **chi finora usava la versione web ha i
 * dati altrove**. L'archivio del programma è proprio, non condiviso con quello del browser, e un
 * backup è l'unico modo di portare i dati dall'uno all'altro — [D41]. Senza questa riga, aprire
 * il programma per la prima volta somiglia a una perdita.
 */
const DESKTOP: StorageWords = {
  firstRunTitle: "L'archivio di questo computer è vuoto",
  firstRunReason:
    'Un archivio vuoto può voler dire che è la prima volta su questo computer, oppure che la cartella dei dati è stata cancellata. Se usavi la versione web, i dati sono rimasti lì: esporta un backup da lì e importalo qui.',
  firstRunFootnote:
    "I dati restano su questo computer, in una cartella dell'applicazione: nessun server, nessun account. Alla conferma chiediamo di conservarli — l'esito è nelle impostazioni, insieme allo spazio occupato e alla data dell'ultimo backup.",
  archiveSubtitle:
    "I dati vivono in questo computer, in una cartella dell'applicazione: qui si vede se vengono conservati e quanto spazio occupano",
  dataSubtitle:
    "I dati vivono in questo computer: senza backup si perdono se la cartella dell'applicazione viene cancellata o il disco si guasta",
  noBackupLead: 'Nessun backup fatto da questo computer.',
  noBackupRest:
    "Se l'archivio si perde — la cartella dei dati viene cancellata, o il disco si guasta — non c'è nulla da cui tornare indietro.",
  keyHint: 'Resta su questo computer e non viene mai inviata altrove.',
  keyFootnote:
    'La chiave resta su questo computer e non entra nel file di backup: dopo un ripristino, o su un altro computer, va reinserita. Puoi saltare adesso e inserirla dalle impostazioni.',
  persistence: {
    persisted:
      "L'archivio è segnato come da conservare: il programma non lo rimuove per fare spazio. Restano fuori dalla sua promessa il disco rotto, il computer perso e chi cancella a mano la cartella dei dati — per quelli serve il backup.",
    'best-effort':
      "L'archivio è dichiarato «al meglio possibile»: il programma può rimuoverlo quando lo spazio scarseggia, senza chiedere niente a nessuno. Chiederlo non costa nulla, ma la risposta non dipende da noi.",
    unsupported:
      "Il programma non dice se conserva l'archivio o no. Non vuol dire che lo cancellerà: vuol dire che non lo promette, e che il backup resta l'unica difesa verificabile.",
  },
  persistenceRefused:
    'La richiesta non è stata accolta. Non è un errore e si può riprovare più avanti.',
  spaceUnknown: 'Lo spazio occupato non è disponibile.',
  spaceRounded:
    'Sono numeri arrotondati apposta: si leggono come ordine di grandezza, non come misura.',
  errors: {
    QuotaExceededError:
      "Lo spazio disponibile su questo computer per l'applicazione è esaurito: l'ultima modifica non è stata salvata. Esporta un backup e libera spazio prima di continuare.",
    VersionError:
      "L'archivio è stato aggiornato da una versione più recente dell'applicazione, aperta in un'altra finestra. Riavvia il programma.",
    MissingAPIError:
      "Su questo computer l'archivio locale non è disponibile, e senza archivio non è possibile conservare nulla. Riavvia il programma o reinstallalo.",
    InvalidStateError: "L'archivio non è utilizzabile in questa finestra. Riavvia il programma.",
    SecurityError: "Al programma è stato negato l'accesso all'archivio locale di questo computer.",
    UnknownError:
      'Il programma non è riuscito a scrivere sul disco. Può succedere quando lo spazio è quasi esaurito o il disco è protetto in scrittura.',
    NotFoundError: "L'elemento non esiste più: può essere stato eliminato da un'altra finestra.",
  },
  startup: {
    slowDescription:
      "L'apertura dei dati locali è ancora in corso. Se hai un'altra finestra aperta su Truck Track, chiuderla di solito sblocca la situazione.",
    blockedTitle: "Un'altra finestra tiene aperto l'archivio",
    blockedDescription:
      "Per aggiornare la struttura dei dati questa deve essere l'unica finestra aperta su Truck Track. Chiudi le altre, poi riavvia: nessun dato è stato toccato.",
    outdatedTitle: 'Questa finestra non è più aggiornata',
    outdatedDescription:
      "Un'altra finestra ha aggiornato l'archivio a una versione più recente. Questa è stata scollegata per non scriverci dentro dati in un formato che non esiste più.",
  },
  imageUnsupported: "Questo computer non supporta l'elaborazione di questa immagine.",
}

const WORDS: Record<Runtime, StorageWords> = { browser: BROWSER, desktop: DESKTOP }

/** Il lessico di un luogo: per chi sa già dove si trova, e per i test. */
export function storageWords(runtime: Runtime): StorageWords {
  return WORDS[runtime]
}

/**
 * Il lessico di **dove gira adesso il programma**: è ciò che i componenti chiamano nel render.
 * Non si tiene in una costante di modulo, per la stessa ragione di `currentRuntime()`.
 */
export function currentStorageWords(): StorageWords {
  return WORDS[currentRuntime()]
}
