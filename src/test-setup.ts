// Polyfill globale di `indexedDB`: senza, l'istanza Dexie di `src/db/db.ts` fallirebbe già
// all'apertura, perché l'ambiente `jsdom` non porta un motore IndexedDB proprio. Va importato
// **prima** di qualunque test che tocchi Dexie, ed è per questo che vive nei `setupFiles` di
// `vite.config.ts` invece che in un singolo file di test.
import 'fake-indexeddb/auto'

// I matcher estesi di Testing Library (`toBeInTheDocument`, `toHaveTextContent`, …), registrati
// sull'`expect` di Vitest. Il percorso `/vitest` è quello corretto dalla major 6 in poi di
// `@testing-library/jest-dom`: il pacchetto non porta più un adattatore implicito per Jest.
import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// `@testing-library/react` smonta da solo dopo ogni test **se** trova un `afterEach` globale, e
// qui non c'è: questo progetto non ha `test.globals: true`, ogni file importa `describe`/`it`
// da `'vitest'` come le convenzioni richiedono. Senza questa riga il DOM di un componente
// renderizzato resterebbe montato da un test al successivo dello stesso file, e due `it()` che
// cercano lo stesso testo troverebbero due elementi invece di uno.
afterEach(() => {
  cleanup()
})
