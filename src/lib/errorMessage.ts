/**
 * Traduzione degli errori in una frase che una persona può leggere.
 *
 * È la metà pura del modulo unico degli errori preteso dalla regola 3 della sezione
 * _Asincronia_ di [docs/regole-codice.md](../../docs/regole-codice.md): qui non si mostra
 * niente e non si importa niente: si decide soltanto **che cosa dire**. Chi lo mostra è
 * `src/app/errors.ts`, ed è uno solo. La separazione serve a poter collaudare le frasi senza
 * un DOM, che oggi nei test non c'è.
 *
 * La regola che tiene insieme il tutto: **un `Error` semplice, in questo progetto, ha già un
 * messaggio in italiano rivolto all'utente** — `routing.ts` e `geocoding.ts` lo fanno da sempre.
 * Gli errori con un nome proprio (`QuotaExceededError`, gli errori di Dexie, le `DOMException`)
 * hanno invece messaggi da programmatore, in inglese, e vanno tradotti. È il motivo per cui la
 * distinzione qui sotto passa dal *nome* dell'errore e non dal suo testo.
 */

const FALLBACK = 'Operazione non riuscita.'

/**
 * Errori con un nome proprio, e la frase con cui li si racconta.
 *
 * I nomi vengono da tre famiglie che per fortuna non si sovrappongono: le `DOMException` di
 * IndexedDB, gli errori di Dexie (che quei nomi li conserva), e `TypeError` della rete.
 */
const BY_NAME: Record<string, string> = {
  QuotaExceededError:
    "Lo spazio che il browser concede a questa applicazione è esaurito: l'ultima modifica non è stata salvata. Esporta un backup e libera spazio prima di continuare.",
  VersionError:
    "L'archivio è stato aggiornato da una versione più recente dell'applicazione, aperta in un'altra scheda. Ricarica la pagina.",
  DatabaseClosedError: "L'archivio è stato chiuso. Ricarica la pagina per riaprirlo.",
  MissingAPIError:
    'Questo browser non mette a disposizione un archivio locale. Alcuni browser lo disattivano nelle finestre in navigazione privata, e senza archivio non è possibile conservare nulla.',
  InvalidStateError:
    "L'archivio non è utilizzabile in questa finestra. Alcuni browser lo disattivano in navigazione privata.",
  SecurityError: "Il browser ha negato a questa pagina l'accesso all'archivio locale.",
  UnknownError:
    'Il browser non è riuscito a scrivere sul disco. Può succedere quando lo spazio è quasi esaurito o il disco è protetto in scrittura.',
  ConstraintError: 'Esiste già un elemento con lo stesso identificativo.',
  NotFoundError: "L'elemento non esiste più: può essere stato eliminato da un'altra scheda.",
  DataError: 'Un valore non ha la forma attesa e non è stato salvato.',
  DataCloneError: 'Un valore non è conservabile in questa forma e non è stato salvato.',
  BulkError: 'Alcune righe non sono state scritte.',
  UpgradeError: "Aggiornamento dell'archivio non riuscito.",
  SchemaError: "La struttura dell'archivio non corrisponde a quella attesa.",
  TimeoutError: "L'operazione ha impiegato troppo tempo ed è stata interrotta.",
  AbortError: 'Operazione annullata.',
}

/** Legge una proprietà stringa senza dare per scontato che l'errore sia un `Error`. */
function stringProperty(value: unknown, key: string): string | undefined {
  if (typeof value !== 'object' || value === null || !(key in value)) return undefined
  const property: unknown = Reflect.get(value, key)
  return typeof property === 'string' ? property : undefined
}

function errorName(error: unknown): string | undefined {
  if (error instanceof Error) return error.name
  return stringProperty(error, 'name')
}

function errorMessage(error: unknown): string | undefined {
  if (error instanceof Error) return error.message
  return stringProperty(error, 'message')
}

/**
 * L'errore che Dexie ha incartato, se c'è.
 *
 * Dexie riporta l'originale in `inner`: senza guardarci dentro, una quota esaurita arriva qui
 * come un generico errore di transazione e l'utente si sente dire «operazione non riuscita»
 * invece di «lo spazio è finito», che è l'unica frase che gli fa fare la cosa giusta.
 */
function inner(error: unknown): unknown {
  if (typeof error !== 'object' || error === null || !('inner' in error)) return undefined
  return Reflect.get(error, 'inner')
}

/** Vero per la cancellazione volontaria di una richiesta: non è un guasto e non si mostra. */
export function isAbortError(error: unknown): boolean {
  return errorName(error) === 'AbortError'
}

/**
 * La frase da mostrare. `fallback` è ciò che si dice quando l'errore non si sa raccontare:
 * chi chiama conosce l'operazione in corso e sa dire almeno quella.
 */
export function describeError(error: unknown, fallback: string = FALLBACK): string {
  for (let current = error, depth = 0; current !== undefined && depth < 4; depth++) {
    const name = errorName(current)
    if (name !== undefined && name in BY_NAME) return BY_NAME[name]

    const message = errorMessage(current)
    if (name === 'TypeError' && message !== undefined && /fetch|network/i.test(message)) {
      return 'Nessuna risposta dalla rete: controlla la connessione e riprova.'
    }
    // Un `Error` senza nome proprio è nostro, e il suo messaggio è già la frase giusta.
    if (name === 'Error' && message !== undefined && message.length > 0) return message

    current = inner(current)
  }
  return fallback
}

/**
 * Il testo tecnico da affiancare alla frase, quando aggiunge qualcosa.
 *
 * Serve a chi deve segnalare il problema: senza, un guasto raro diventa irriferibile. Si tace
 * quando il messaggio tecnico *è* già la frase mostrata, per non scriverla due volte.
 */
export function technicalDetail(error: unknown): string | undefined {
  const message = errorMessage(error)
  if (message === undefined || message.length === 0) return undefined
  if (describeError(error) === message) return undefined
  const name = errorName(error)
  return name !== undefined && name !== 'Error' ? `${name}: ${message}` : message
}
