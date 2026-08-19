import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface CardHeaderProps {
  title: ReactNode
  subtitle?: ReactNode
  action?: ReactNode
  className?: string
}

/**
 * L'azione sta dentro un contenitore `shrink-0`, e il motivo si è visto solo misurando.
 *
 * Titolo e azione stanno su una riga sola che non va a capo: quando lo spazio manca, a stringersi
 * dev'essere il titolo — che va a capo per conto suo — e mai l'azione, che di norma è un pulsante
 * con l'etichetta su una riga. A 375 px «Svuota cache» dipingeva 6 px di testo fuori dal proprio
 * pulsante proprio perché a cedere era l'azione. `Button` porta ora `shrink-0` di suo; qui la
 * garanzia vale anche per un'azione che pulsante non è — un collegamento, una pastiglia.
 */
export function CardHeader({ title, subtitle, action, className }: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-3 px-4 pt-3.5 pb-3', className)}>
      <div className="min-w-0">
        <h3 className="text-[15px] font-semibold text-fg tracking-tight">{title}</h3>
        {subtitle && <p className="text-[14px] text-muted mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
