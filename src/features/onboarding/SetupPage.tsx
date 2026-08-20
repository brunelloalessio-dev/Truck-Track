import { Link, useSearchParams } from 'react-router-dom'
import { Spinner } from '@/components/ui'
import { Logo } from '@/components/Logo'
import { useSetupProgress } from '@/app/data'
import { useThemeClass } from '@/app/layout/useThemeClass'
import { SetupFlow } from './SetupFlow'
import { firstOpenStep } from './setupSteps'
import { requestedKind } from './setupPath'

/**
 * Il percorso guidato, a tutta pagina.
 *
 * **È una rotta sorella di `AppLayout`, non una sua figlia**, e non è una scelta di gusto: il
 * percorso esiste perché chi apre l'applicazione per la prima volta non sappia quale delle dieci
 * voci di menu aprire, e mostrargliele intorno mentre glielo si spiega sarebbe la contraddizione
 * più diretta possibile. Il costo dichiarato è che qui non c'è `ConfirmProvider` — nessun passo
 * può chiamare `useConfirm` — né l'effetto del tema, che si chiede a `useThemeClass`.
 *
 * **Si aspetta che l'archivio abbia risposto prima di decidere il passo.** Gli hook di lettura
 * ripiegano su `[]`, indistinguibile da «non ce n'è nessuno»: decidere sul primo disegno
 * significherebbe mandare al primo passo chi ha già un'azienda, e creargliene una seconda.
 * `useSetupProgress` risponde `undefined` finché non sa, e questo è il posto in cui quell'attesa
 * si vede.
 */
export function SetupPage() {
  useThemeClass()
  const [params] = useSearchParams()
  const progress = useSetupProgress()

  const wanted = requestedKind(params)

  return (
    <div className="min-h-full grid place-items-center px-4 py-8 tablet:px-6">
      <div className="w-full max-w-xl">
        <div className="flex items-center justify-between gap-3 mb-6">
          <Logo />
          {/* Si abbandona da ogni passo, e ciò che è già stato confermato resta scritto: il
              cruscotto dirà che cosa manca ancora. */}
          <Link
            to="/"
            className="inline-flex items-center min-h-6 touch:min-h-11 text-[14px] text-muted hover:text-fg transition-colors"
          >
            Lo faccio dopo
          </Link>
        </div>

        {progress === undefined ? (
          <div className="grid place-items-center py-16 text-subtle">
            <Spinner size={20} />
          </div>
        ) : wanted ? (
          /*
           * Ingresso da «Nuova azienda» o «Nuovo garage»: si riparte dal primo passo con la specie
           * già scelta, e **senza** il cappello di benvenuto. Il titolare attivo non c'entra — se
           * ne sta creando un altro.
           */
          <SetupFlow initialStep="owner" initialKind={wanted} />
        ) : (
          <>
            {progress.hasCompany ? null : (
              <div className="mb-6 text-center">
                <h1 className="text-[24px] font-semibold tracking-tight">Cominciamo</h1>
                <p className="mt-1.5 text-[15px] text-muted leading-relaxed">
                  Tre cose e puoi pianificare il primo viaggio: chi sei, da dove parti, con che
                  mezzo. Ogni passo si salva appena lo confermi — se esci, ritrovi quello che hai
                  già fatto.
                </p>
              </div>
            )}
            <SetupFlow
              initialStep={firstOpenStep(progress)}
              initialCompanyId={progress.companyId}
              initialKind="business"
            />
          </>
        )}
      </div>
    </div>
  )
}
