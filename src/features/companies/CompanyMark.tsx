import { House } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { Company } from '@/entities/company'

export type CompanyMarkSize = 'sm' | 'md' | 'lg'

/** Le tre misure in cui il contrassegno compare: righe del menu, barra superiore, scheda. */
const SIZES: Record<CompanyMarkSize, { box: string; square: string; text: string; icon: number }> =
  {
    sm: { box: 'h-5 w-5', square: 'rounded', text: 'text-[12px]', icon: 12 },
    md: { box: 'h-6 w-6', square: 'rounded-md', text: 'text-[13px]', icon: 14 },
    lg: { box: 'h-11 w-11', square: 'rounded-xl', text: 'text-[17px]', icon: 22 },
  }

export interface CompanyMarkProps {
  company: Pick<Company, 'name' | 'kind' | 'logo'>
  size?: CompanyMarkSize
  className?: string
}

/**
 * Il contrassegno di un titolare: quadrato per un'azienda, **cerchio** per un garage.
 *
 * **La specie si vede dalla forma perché non è uno stato** (S4): un colore direbbe «attenzione,
 * qualcosa è successo» a proposito di una scelta fatta una volta e mai più. Il cerchio invece si
 * riconosce di lato, senza leggere, e sopravvive al tema scuro come al daltonismo.
 *
 * **Il segno sta dentro i 24 px che c'erano già, e non accanto al nome.** `CompanySwitcher` porta
 * un commento con la misura: a 375 px la barra superiore sborda di **4 px** appena le si aggiunge
 * una pastiglia. Una forma diversa costa zero pixel.
 *
 * **Vale anche con un logo:** cambia il contenitore, l'immagine resta. Un garage con il logo di
 * famiglia deve restare distinguibile da un'azienda con il proprio, ed è il caso in cui l'iniziale
 * non c'è per fare da segno.
 *
 * L'iniziale in `font-bold` è l'unica eccezione di peso dichiarata del progetto ([D30]) e riguarda
 * il quadrato pieno. **Il cerchio non ne apre una seconda**: porta un'icona, non una lettera, e le
 * icone non hanno peso tipografico.
 */
export function CompanyMark({ company, size = 'md', className }: CompanyMarkProps) {
  const spec = SIZES[size]
  const personal = company.kind === 'personal'
  const shape = personal ? 'rounded-full' : spec.square

  if (company.logo) {
    return (
      <img
        src={company.logo}
        alt=""
        className={cn(
          spec.box,
          shape,
          'object-contain bg-surface-2 border border-border shrink-0',
          className,
        )}
      />
    )
  }

  return (
    <span
      className={cn(
        spec.box,
        shape,
        'grid place-items-center bg-primary text-primary-fg shrink-0',
        !personal && cn(spec.text, 'font-bold'),
        className,
      )}
    >
      {personal ? <House size={spec.icon} /> : company.name.slice(0, 1).toUpperCase()}
    </span>
  )
}
