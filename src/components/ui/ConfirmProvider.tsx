import { useCallback, useRef, useState, type ReactNode } from 'react'
import { ConfirmContext, type ConfirmOptions } from './confirmContext'
import { ConfirmDialog } from './ConfirmDialog'

const DEFAULT_OPTIONS: ConfirmOptions = { title: '' }

/**
 * Tiene una sola finestra di conferma per tutta l'applicazione e la consegna a chi la chiede
 * attraverso una promessa.
 *
 * La promessa viene risolta una volta sola: il riferimento al risolutore viene azzerato subito
 * dopo l'uso, così una seconda chiusura — per esempio Escape che arriva mentre l'animazione è
 * ancora in corso — non risolve una promessa già chiusa.
 */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState<ConfirmOptions>(DEFAULT_OPTIONS)
  const resolver = useRef<((confirmed: boolean) => void) | null>(null)

  const confirm = useCallback((next: ConfirmOptions) => {
    setOptions(next)
    setOpen(true)
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve
    })
  }, [])

  const resolve = useCallback((confirmed: boolean) => {
    setOpen(false)
    const pending = resolver.current
    resolver.current = null
    pending?.(confirmed)
  }, [])

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <ConfirmDialog open={open} options={options} onResolve={resolve} />
    </ConfirmContext.Provider>
  )
}
