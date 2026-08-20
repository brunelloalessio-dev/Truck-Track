import { useEffect } from 'react'
import { useSettings } from '@/app/data'

/**
 * Applica il tema scelto all'elemento radice.
 *
 * Viveva dentro `AppLayout`, ed è uscita di qui con il blocco 9 bis: il percorso di primo avvio è
 * una rotta **sorella** di `AppLayout` — deve poter esistere senza barra laterale e senza selettore
 * del titolare — quindi non eredita più questo effetto. Senza, chi apre il percorso da «Nuova
 * azienda» con il tema chiaro non lo vedrebbe cambiare tornando indietro dalle impostazioni.
 *
 * Non c'è pulizia allo smontaggio, e non è una dimenticanza: la classe descrive lo stato del
 * documento, non di questo componente. Toglierla uscendo farebbe lampeggiare il tema a ogni
 * ingresso nel percorso guidato.
 */
export function useThemeClass(): void {
  const settings = useSettings()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark')
  }, [settings.theme])
}
