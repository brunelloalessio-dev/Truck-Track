import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

/**
 * `min-w-0` non è decorativo ed è la ragione per cui questo commento esiste.
 *
 * Dentro una griglia o un contenitore flessibile un elemento non scende, per impostazione
 * predefinita, sotto la larghezza minima del proprio contenuto. Basta che dentro la scheda ci sia
 * qualcosa che non sa stringersi — un grafico Recharts è l'esempio esatto — perché la scheda
 * sfondi la propria colonna e si porti dietro la pagina. Sul cruscotto a 375 px erano 71 px di
 * scorrimento orizzontale, invisibili sul documento perché ad andare fuori misura era il
 * contenuto di `main`, che scorre per conto proprio.
 */
export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bg-surface border border-border rounded-[14px] shadow-[var(--shadow-sm)] min-w-0',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
