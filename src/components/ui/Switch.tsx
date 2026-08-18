import { useId, type ReactNode } from 'react'
import * as RadixSwitch from '@radix-ui/react-switch'
import { Label } from '@radix-ui/react-label'
import { cn } from '@/lib/cn'

export interface SwitchProps {
  checked: boolean
  onChange: (value: boolean) => void
  label: ReactNode
  disabled?: boolean
}

/**
 * Interruttore su Radix.
 *
 * La versione scritta a mano era già corretta nei ruoli: quello che mancava era la possibilità di
 * disabilitarlo e la partecipazione a un form. Il bersaglio è stato portato oltre i 24 px per lato
 * allargando l'area cliccabile senza ingrandire il disegno, che resta quello di prima.
 */
export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  const id = useId()

  return (
    <div className="flex items-center gap-2.5 touch:min-h-11">
      <RadixSwitch.Root
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-full transition-colors',
          // L'area cliccabile si allarga senza toccare il disegno: 32 px per lato con il mouse,
          // 44 con un dito. Qui lo pseudo-elemento è la soluzione giusta e non un ripiego —
          // ingrandire l'interruttore lo renderebbe un altro interruttore.
          'before:absolute before:-inset-y-1.5 before:-inset-x-1 before:content-[""]',
          'touch:before:-inset-y-3',
          'data-[state=checked]:bg-primary data-[state=unchecked]:bg-border-strong',
          'disabled:opacity-45 disabled:pointer-events-none',
        )}
      >
        <RadixSwitch.Thumb
          className={cn(
            'block h-4 w-4 rounded-full bg-surface shadow-[var(--shadow-sm)] transition-transform',
            'translate-x-0.5 data-[state=checked]:translate-x-4.5',
          )}
        />
      </RadixSwitch.Root>
      {/* L'etichetta occupa tutta l'altezza della riga: con un dito è il bersaglio più grande dei
          due, ed è quello che si centra senza guardare. */}
      <Label
        htmlFor={id}
        className="text-[16px] text-fg cursor-pointer select-none self-stretch flex items-center"
      >
        {label}
      </Label>
    </div>
  )
}
