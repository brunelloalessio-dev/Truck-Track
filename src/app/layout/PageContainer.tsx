import type { ReactNode } from 'react'

/**
 * Contenitore standard delle pagine, esclusa la pianificazione che occupa tutto lo schermo.
 *
 * `min-h-full` più la colonna flessibile fanno sì che il contenuto arrivi sempre al fondo
 * della finestra anche quando i dati sono pochi: senza, la pagina resterebbe un blocco
 * sospeso a metà schermo.
 *
 * Il margine laterale si stringe sotto la soglia `tablet`: su 375 px ogni pixel speso ai lati è
 * pixel tolto al contenuto, ed è il contenuto ad essere già stretto.
 */
export function PageContainer({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-full flex flex-col max-w-[1400px] mx-auto px-4 py-5 tablet:px-5 tablet:py-6 animate-in">
      {children}
    </div>
  )
}
