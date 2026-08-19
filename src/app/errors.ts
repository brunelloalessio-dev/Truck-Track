import { toast } from 'sonner'
import { describeError, isAbortError, technicalDetail } from '@/lib/errorMessage'

/**
 * L'unico posto da cui un errore raggiunge l'utente.
 *
 * La regola 3 della sezione _Asincronia_ di [docs/regole-codice.md](../../docs/regole-codice.md)
 * lo pretende da prima che questo file esistesse: niente `catch` vuoti, niente `console.error`
 * come unica reazione, e i messaggi da un modulo solo. Fino al blocco 2 bis undici scritture
 * partivano come `void repo.update(...)` senza un solo `.catch`: a quota esaurita l'utente
 * digitava e non succedeva nulla, senza che niente glielo dicesse.
 *
 * Qui si mostra soltanto. *Che cosa* dire lo decide `src/lib/errorMessage.ts`, che è puro e
 * collaudato senza DOM.
 */
export function showError(error: unknown, fallback?: string): void {
  // Una richiesta superata da quella dopo non è un guasto: l'ha annullata l'applicazione.
  if (isAbortError(error)) return

  const message = describeError(error, fallback)
  // L'identificativo è il messaggio stesso: due guasti identici in fila aggiornano la stessa
  // notifica invece di impilarne dieci. Un'operazione ripetuta in un ciclo, altrimenti,
  // seppellisce lo schermo sotto le proprie notifiche.
  toast.error(message, { id: message, description: technicalDetail(error) })
}

/**
 * Aggancia il raccoglitore di ultima istanza: le promesse rifiutate che nessuno ha intercettato.
 *
 * Non copre le eccezioni sincrone di rendering, che vanno gestite da un error boundary — è la
 * casella dello [Step 01](../../docs/work-plan/01-fondamenta.md) che appartiene al blocco 7. Qui
 * si chiude il buco misurato: un fallimento asincrono che oggi non arriva a nessuno.
 *
 * `preventDefault()` non si chiama apposta: la notifica è per l'utente, la traccia in console
 * serve a chi deve capire, e le due cose non si escludono.
 */
export function installGlobalErrorHandlers(): void {
  globalThis.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
    showError(event.reason, 'Qualcosa non ha funzionato e non è stato completato.')
  })
}

/**
 * Il `catch` da appendere alle scritture che partono senza essere attese.
 *
 * Serve a renderle brevi quanto lo erano da silenziose: `void repo.update(...).catch(...)` non
 * deve costare tre righe, o si torna a non scriverlo. `fallback` è la frase che si dice quando
 * l'errore non si sa raccontare da solo — chi chiama sa almeno quale operazione stava facendo.
 */
export function reportFailure(fallback: string): (error: unknown) => void {
  return (error: unknown) => showError(error, fallback)
}
