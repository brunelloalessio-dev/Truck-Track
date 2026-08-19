import { Suspense, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ConfirmProvider } from '@/components/ui'
import { useSettings } from '@/app/data'
import { Sidebar } from './Sidebar'
import { RouteFallback } from './RouteFallback'
import { Topbar } from './Topbar'

export function AppLayout() {
  const settings = useSettings()
  const location = useLocation()
  const content = useRef<HTMLElement>(null)
  const lastPath = useRef(location.pathname)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark')
  }, [settings.theme])

  /*
   * Al cambio di pagina il focus si sposta sul contenuto.
   *
   * Senza, chi usa un lettore di schermo resta ad ascoltare la pagina precedente — il documento
   * non si ricarica, quindi niente annuncia che è cambiato qualcosa — e chi naviga da tastiera
   * riparte da dove si trovava, cioè da un collegamento della barra laterale, e deve riattraversare
   * tutta la navigazione per arrivare a ciò che ha appena aperto.
   *
   * Il contorno non si nasconde: `:focus-visible` lo disegna solo quando l'ultimo gesto è stato da
   * tastiera, che è esattamente il caso in cui serve vederlo.
   *
   * Al **primo** disegno il focus non si tocca, e non è un dettaglio: spostarlo sul contenuto
   * appena aperta l'applicazione lascerebbe fuori dal percorso di tabulazione proprio il
   * collegamento «Vai al contenuto», che di quel percorso deve essere il primo anello.
   */
  useEffect(() => {
    if (lastPath.current === location.pathname) return
    lastPath.current = location.pathname
    content.current?.focus()
  }, [location.pathname])

  return (
    <ConfirmProvider>
      <div className="relative flex h-full">
        {/* Primo elemento raggiungibile da tastiera, fuori dallo schermo finché non lo si
            raggiunge: con una barra laterale sempre presente, senza questo la si riattraversa a
            ogni pagina.

            Le due classi che lo tengono fuori e lo riportano dentro stanno in `src/index.css`,
            sotto `.skip-link`, insieme al motivo per cui non sono utility. */}
        <a
          href="#main-content"
          className="skip-link inline-flex h-9.5 items-center rounded-lg bg-primary px-3.5 text-[15px] font-medium text-primary-fg"
        >
          Vai al contenuto
        </a>
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Topbar />
          <main id="main-content" ref={content} tabIndex={-1} className="flex-1 overflow-y-auto">
            <Suspense fallback={<RouteFallback />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
      </div>
    </ConfirmProvider>
  )
}
