import { markArchiveInitialized } from '@/db/startup'
import { SETUP_PATH } from '@/features/onboarding/setupPath'

/**
 * Che cosa succede dopo «Parti da zero»: l'archivio si marca come affrontato, e si atterra sul
 * percorso guidato invece che su un cruscotto vuoto.
 *
 * **La schermata di primo avvio non cambia di una parola**, ed è il vincolo più stretto del blocco:
 * le sue tre strade e il suo avviso sulla perdita dei dati sono il rimedio a un danno misurato
 * ([D28](../../../docs/work-plan/00-decisioni-tecniche.md)), non un'introduzione. Cambia solo che
 * cosa si fa **dopo** la scelta, e la forma è la stessa che `FirstRunScreen` già richiede:
 * `() => Promise<void>`.
 *
 * **Perché `history.replaceState` e non `router.navigate`.** In fase `'first-run'` il
 * `RouterProvider` non è montato — `AppRoot` disegna la sola schermata di primo avvio — quindi il
 * router non è nemmeno inizializzato, e navigare su un router fermo non porta da nessuna parte.
 * `createBrowserRouter` legge `window.location` quando si inizializza, cioè quando `FirstRunScreen`
 * porta la fase a `'ready'`: riscrivere l'indirizzo **prima** è l'unico gesto che il router poi
 * osserva. `replace` e non `push` perché tornare indietro riporterebbe a una schermata di primo
 * avvio che non ha più ragione di esistere: l'archivio ormai è inizializzato.
 *
 * **Nessun redirect automatico su `/`**, che sarebbe l'alternativa apparente: farebbe anello con
 * «Lo faccio dopo», che dal percorso porta proprio al cruscotto.
 */
export async function beginGuidedSetup(): Promise<void> {
  await markArchiveInitialized()
  globalThis.history.replaceState(null, '', SETUP_PATH)
}
