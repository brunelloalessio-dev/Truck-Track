import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'icon' | 'icon-sm'

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-primary-fg hover:bg-primary-hover shadow-[var(--shadow-sm)] font-medium',
  secondary: 'bg-surface-3 text-fg hover:bg-border-strong/60 font-medium',
  ghost: 'text-muted hover:text-fg hover:bg-surface-3',
  outline: 'border border-border bg-surface text-fg hover:bg-surface-2 hover:border-border-strong',
  danger: 'bg-danger/12 text-danger hover:bg-danger/20 border border-danger/25 font-medium',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 px-2.5 text-[15px] gap-1.5',
  md: 'h-9.5 px-3.5 text-[16px] gap-2',
  icon: 'h-9.5 w-9.5',
  'icon-sm': 'h-8 w-8',
}

/**
 * Il tipo include `ref` perché in React 19 è una prop normale, e serve a chi deve agganciarsi al
 * pulsante dall'esterno — `SidebarPanel` guarda il proprio trigger per sapere quando la soglia è
 * stata superata. Stessa scelta già fatta in `Input`.
 */
export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({ className, variant = 'secondary', size = 'md', ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-lg whitespace-nowrap',
        'transition-colors duration-150 select-none',
        // Bersaglio toccabile: il disegno resta quello, cambia solo la misura minima.
        'touch:min-h-11 touch:min-w-11',
        // `shrink-0` non è una rifinitura, ed è il rovescio della riga qui sopra:
        // `touch:min-w-11` **sostituisce** il `min-width: auto` che un elemento flessibile ha di
        // suo, cioè proprio la regola che gli impedisce di scendere sotto la larghezza del
        // proprio contenuto. Dentro una riga piena il pulsante si stringeva fino a 44 px e la sua
        // etichetta — che è `whitespace-nowrap` — finiva dipinta sopra i vicini. Misurato: 119 px
        // sul pulsante dei mezzi del pianificatore, 6 su «Svuota cache», 26 sul promemoria di
        // backup. Un pulsante che si stringe non guadagna niente: perde solo il proprio bordo.
        'shrink-0',
        'disabled:opacity-45 disabled:pointer-events-none',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  )
}
