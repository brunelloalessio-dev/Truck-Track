/**
 * Dove gira il programma: dentro il guscio desktop, o in un browser.
 *
 * **Il lessico dell'interfaccia dipende da questa risposta**, e la risposta sta qui e in nessun altro
 * posto: «i dati vivono in questo browser» è vero nell'applicazione web e falso in quella installata,
 * dove stanno in una cartella dell'applicazione ([D41](../../docs/work-plan/00-decisioni-tecniche.md)).
 *
 * **Come lo si sa, e perché così.** Il preload non espone niente alla pagina — è una scelta di
 * sicurezza di D41, e un `window.isDesktop` la romperebbe — quindi il guscio si riconosce da due
 * segni che la pagina già vede:
 *
 * - lo schema `app:`, che è l'origine del programma installato (`app://truck-track`);
 * - il `Electron/<versione>` nello user agent, che Electron mette di suo e che nessun file di
 *   `electron/` cambia. Serve allo **sviluppo**: con `npm run electron:dev` la finestra mostra il
 *   server di Vite su `http://localhost`, e lo schema da solo direbbe «browser».
 *
 * **I due limiti, dichiarati.** Un altro programma costruito su Electron che ospitasse questa pagina
 * sarebbe preso per il desktop (falso positivo marginale: nessuno la distribuisce così). E se un
 * giorno `electron/` cambiasse lo user agent, lo sviluppo tornerebbe a dire «browser» mentre il
 * programma installato resterebbe giusto — per lo schema.
 */
export type Runtime = 'desktop' | 'browser'

/** Che cosa la pagina vede di sé: ciò che serve a decidere, e niente di più. */
export interface RuntimeEnvironment {
  protocol: string
  userAgent: string
}

/** Lo schema del programma installato: vedi `APP_ORIGIN` in `electron/identity.ts`. */
const DESKTOP_PROTOCOL = 'app:'

/** `Electron/45.2.3`: il numero di versione c'è sempre, e distingue la parola dal nome di un utente. */
const ELECTRON_TOKEN = /\bElectron\/\d/

/** La decisione, pura: la prende chi ha l'ambiente in mano, e si collauda senza una finestra. */
export function runtimeOf(environment: RuntimeEnvironment): Runtime {
  return environment.protocol === DESKTOP_PROTOCOL || ELECTRON_TOKEN.test(environment.userAgent)
    ? 'desktop'
    : 'browser'
}

/**
 * Dove gira **adesso**.
 *
 * Si legge a ogni chiamata e non una volta sola a livello di modulo: costa due proprietà, e un
 * valore calcolato al caricamento non si potrebbe sostituire in un test né, volendo, vedere
 * cambiare in una prova a schermo.
 */
export function currentRuntime(): Runtime {
  return runtimeOf({
    protocol: globalThis.location?.protocol ?? '',
    userAgent: globalThis.navigator?.userAgent ?? '',
  })
}
