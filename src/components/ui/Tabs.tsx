import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { TabsContext } from './tabsContext'

export interface TabsProps {
  defaultValue: string
  /** Passando `value` le schede diventano controllate dall'esterno. */
  value?: string
  onValueChange?: (value: string) => void
  children: ReactNode
  className?: string
}

/**
 * Le schede funzionano da sole, ma accettano anche di essere pilotate dall'esterno: serve a
 * chi deve spostare l'utente su una scheda diversa da quella che sta guardando, per esempio
 * per mostrargli un errore di validazione che vive altrove.
 */
export function Tabs({
  defaultValue,
  value: controlledValue,
  onValueChange,
  children,
  className,
}: TabsProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const isControlled = controlledValue !== undefined
  const value = isControlled ? controlledValue : uncontrolledValue

  const setValue = useCallback(
    (next: string) => {
      // Lo stato interno si aggiorna anche quando le schede sono controllate: così, se un giorno
      // smettessero di esserlo, non riemergerebbe la scheda ferma a prima del passaggio.
      setUncontrolledValue(next)
      onValueChange?.(next)
    },
    [onValueChange],
  )

  const context = useMemo(() => ({ value, setValue }), [value, setValue])

  return (
    <TabsContext.Provider value={context}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  )
}
