import { useSyncExternalStore } from 'react'
import { RouterProvider } from 'react-router-dom'
import { DatabaseZap, Hourglass, Layers } from 'lucide-react'
import { appRouter } from '@/app/routes'
import { AppToaster } from '@/app/layout/AppToaster'
import { describeError, technicalDetail } from '@/lib/errorMessage'
import { FirstRunScreen } from './FirstRunScreen'
import { StartupNotice } from './StartupNotice'
import { getStartupPhase, subscribeStartupPhase } from './startupState'

/**
 * La radice: decide che cosa si vede, a seconda di come è andata l'apertura dell'archivio.
 *
 * Sta dentro React ma legge uno stato che nasce fuori — l'avvio comincia prima del primo render.
 * `AppToaster` vive qui e non più dentro il layout: le notifiche servono anche alla schermata del
 * primo avvio, che il layout non lo monta. Non compare invece nelle schermate di guasto, dove
 * l'archivio è chiuso e leggere le impostazioni fallirebbe.
 */
export function AppRoot() {
  const phase = useSyncExternalStore(subscribeStartupPhase, getStartupPhase, getStartupPhase)

  switch (phase.kind) {
    case 'opening':
      // Dura millesimi di secondo: disegnare qualcosa vorrebbe dire farlo lampeggiare.
      return null

    case 'slow':
      return (
        <StartupNotice
          busy
          icon={<Hourglass size={18} />}
          title="L'archivio ci sta mettendo più del previsto"
          description="L'apertura dei dati locali è ancora in corso. Se hai un'altra scheda aperta su Truck Track, chiuderla di solito sblocca la situazione."
        />
      )

    case 'blocked':
      return (
        <StartupNotice
          icon={<Layers size={18} />}
          title="Un'altra scheda tiene aperto l'archivio"
          description="Per aggiornare la struttura dei dati questa deve essere l'unica scheda aperta su Truck Track. Chiudi le altre, poi ricarica: nessun dato è stato toccato."
        />
      )

    case 'outdated':
      return (
        <StartupNotice
          icon={<Layers size={18} />}
          title="Questa scheda non è più aggiornata"
          description="Un'altra scheda ha aggiornato l'archivio a una versione più recente. Questa è stata scollegata per non scriverci dentro dati in un formato che non esiste più."
        />
      )

    case 'failed':
      return (
        <StartupNotice
          icon={<DatabaseZap size={18} />}
          title="L'archivio non si è aperto"
          description={
            <>
              <p>{describeError(phase.error, "L'archivio locale non è raggiungibile.")}</p>
              <p className="mt-2">
                Nessun dato è stato toccato: l'applicazione non è arrivata nemmeno ad aprirlo.
              </p>
            </>
          }
          detail={technicalDetail(phase.error)}
        />
      )

    case 'first-run':
      return (
        <>
          <FirstRunScreen />
          <AppToaster />
        </>
      )

    case 'ready':
      return (
        <>
          <RouterProvider router={appRouter()} />
          <AppToaster />
        </>
      )
  }
}
