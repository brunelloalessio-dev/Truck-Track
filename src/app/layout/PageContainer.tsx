import type { ReactNode } from 'react'

/**
 * Contenitore standard delle pagine, esclusa la pianificazione che occupa tutto lo schermo.
 *
 * `min-h-full` più la colonna flessibile fanno sì che il contenuto arrivi sempre al fondo
 * della finestra anche quando i dati sono pochi: senza, la pagina resterebbe un blocco
 * sospeso a metà schermo.
 */
export function PageContainer({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-full flex flex-col max-w-[1400px] mx-auto px-5 py-6 animate-in">
      {children}
    </div>
  )
}
