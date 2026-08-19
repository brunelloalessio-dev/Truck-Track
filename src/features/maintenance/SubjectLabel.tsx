import { Link } from 'react-router-dom'
import { Building2, Truck, User } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { MaintenanceSubjectKind } from '@/entities/maintenance'
import type { SubjectInfo } from './subjects'

const ICONS: Record<MaintenanceSubjectKind, typeof Truck> = {
  vehicle: Truck,
  driver: User,
  company: Building2,
}

/**
 * L'intestatario di una riga: icona, nome e — per un mezzo — la targa.
 *
 * **La specie si distingue per forma, non per colore**, come la mappa distingue deposito e tappa:
 * il colore in questa applicazione dice uno stato, e «è un mezzo invece che una persona» non è uno
 * stato. Le tre icone bastano, e sono le stesse che la navigazione già usa per le stesse cose.
 */
export function SubjectLabel({ info, className }: { info: SubjectInfo; className?: string }) {
  const Icon = ICONS[info.kind]
  const body = (
    <>
      <Icon size={13} className="shrink-0 text-subtle" />
      <span className={cn('truncate', info.archived && 'text-muted')}>{info.name}</span>
      {info.detail && (
        <span className="text-[13px] font-mono text-subtle tracking-wider shrink-0 hidden tablet:inline">
          {info.detail}
        </span>
      )}
    </>
  )

  if (!info.href) {
    return <span className={cn('inline-flex items-center gap-1.5 min-w-0', className)}>{body}</span>
  }

  return (
    <Link
      to={info.href}
      onClick={(event) => event.stopPropagation()}
      className={cn(
        'inline-flex items-center gap-1.5 min-w-0 hover:text-primary hover:underline transition-colors',
        /*
         * **Con un dito il collegamento cresce davvero**, e non con uno pseudo-elemento: due aree
         * allargate adiacenti si sovrappongono, e nella sovrapposizione vince l'ultima disegnata —
         * il bersaglio accanto tornerebbe sotto misura senza che nulla lo segnali. Misurato a
         * 375 px: 20 px di altezza, cioè metà del minimo. La riga cresce con lui, ed è la cosa
         * giusta: un elenco che si tocca è più alto di uno che si punta col mouse.
         */
        'touch:min-h-11',
        className,
      )}
    >
      {body}
    </Link>
  )
}
