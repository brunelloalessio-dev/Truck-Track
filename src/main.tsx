import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AppRoot } from './app/startup/AppRoot'
import { getStartupPhase, setStartupPhase } from './app/startup/startupState'
import { installGlobalErrorHandlers, showError } from './app/errors'
import { isArchiveEmpty, openArchive } from './db/startup'
import { settingsRepo } from './db/repositories'
import { adoptLegacyKeyFromSettings } from './services/apiKey'
import { pruneCache } from './services/cache'
import './index.css'
import './print.css'

/**
 * Oltre questa attesa non si resta più zitti.
 *
 * Non è un timeout: l'apertura continua, e se arriva l'applicazione parte. È solo il momento in
 * cui una pagina bianca smette di essere «sta caricando» e diventa «è rotto e nessuno lo dice».
 */
const SLOW_START_MS = 8000

async function bootstrap() {
  installGlobalErrorHandlers()

  const watchdog = setTimeout(() => {
    if (getStartupPhase().kind === 'opening') setStartupPhase({ kind: 'slow' })
  }, SLOW_START_MS)

  try {
    await openArchive({
      onBlocked: () => setStartupPhase({ kind: 'blocked' }),
      onVersionChange: () => setStartupPhase({ kind: 'outdated' }),
    })

    const empty = await isArchiveEmpty()
    if (!empty) {
      // Il tema va applicato prima del primo disegno, per evitare il lampo di tema sbagliato.
      const settings = await settingsRepo.get()
      document.documentElement.classList.toggle('dark', settings.theme === 'dark')
    }
    setStartupPhase({ kind: empty ? 'first-run' : 'ready' })

    // Le due manutenzioni non sono presupposti per usare l'applicazione: partono dopo che la
    // schermata è decisa, e se falliscono lo dicono senza lasciare nessuno fuori dalla porta.
    void houseKeeping().catch((error: unknown) => showError(error))
  } catch (error) {
    // Senza questo ramo un'apertura fallita non renderizzava nulla: pagina bianca e nessuna
    // spiegazione. L'`errorElement` del router non poteva coprirlo — il router non arrivava a
    // montarsi.
    setStartupPhase({ kind: 'failed', error })
  } finally {
    clearTimeout(watchdog)
  }
}

/** Recupero della vecchia chiave e potatura della cache: utili, mai bloccanti. */
async function houseKeeping() {
  await adoptLegacyKeyFromSettings()
  await pruneCache()
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppRoot />
  </StrictMode>,
)

void bootstrap()
