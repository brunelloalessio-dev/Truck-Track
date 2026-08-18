import type { ReactNode } from 'react'
import * as RadixTabs from '@radix-ui/react-tabs'

export interface TabsProps {
  defaultValue: string
  /** Passando `value` le schede diventano controllate dall'esterno. */
  value?: string
  onValueChange?: (value: string) => void
  children: ReactNode
  className?: string
}

/**
 * Schede costruite su Radix.
 *
 * Rispetto alla versione scritta a mano cambia ciò che non si vede: le frecce sinistra e destra
 * spostano fra le schede, la sola scheda attiva è una fermata del tabulatore, e un lettore di
 * schermo annuncia "scheda 2 di 3, selezionata" invece di tre bottoni scollegati.
 *
 * Le schede restano pilotabili dall'esterno, perché serve a portare l'utente su un errore di
 * validazione che vive in un pannello chiuso: i pannelli non attivi non sono montati.
 */
export function Tabs({ defaultValue, value, onValueChange, children, className }: TabsProps) {
  return (
    <RadixTabs.Root
      defaultValue={defaultValue}
      value={value}
      onValueChange={onValueChange}
      className={className}
    >
      {children}
    </RadixTabs.Root>
  )
}
