import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Check } from 'lucide-react'
import { CompanyMark } from '@/features/companies/CompanyMark'
import type { Company } from '@/entities/company'

export interface CompanySwitcherGroupProps {
  label: string
  companies: Company[]
  /** L'identificativo del titolare attivo, lo stesso per tutti i gruppi. */
  value: string
  onValueChange: (id: string) => void
}

/**
 * Un gruppo di titolari nel selettore, con la sua intestazione.
 *
 * **Un gruppo vuoto non si disegna affatto**, intestazione compresa: chi non ha garage non deve
 * leggere «Personale» sopra il nulla, e chi ne ha solo uno vede lo stesso elenco di prima più una
 * riga di titolo.
 *
 * **Due `RadioGroup` non rompono le frecce**, ed è stato verificato nel codice di Radix e non a
 * intuito: il `RovingFocusGroup.Root` sta su `Menu.Content` (react-menu, `Menu.Content`), e ogni
 * `RadioItem` vi si registra come `RovingFocusGroup.Item` a qualunque profondità sia annidato. La
 * tastiera vede quindi una lista sola, mentre un lettore di schermo sente due gruppi con il proprio
 * nome — che è esattamente la divisione che serve.
 */
export function CompanySwitcherGroup({
  label,
  companies,
  value,
  onValueChange,
}: CompanySwitcherGroupProps) {
  if (companies.length === 0) return null

  return (
    <>
      <DropdownMenu.Label className="px-2 py-1.5 text-[13px] uppercase tracking-wide text-subtle font-medium">
        {label}
      </DropdownMenu.Label>
      <DropdownMenu.RadioGroup value={value} onValueChange={onValueChange}>
        {companies.map((company) => (
          <DropdownMenu.RadioItem
            key={company.id}
            value={company.id}
            className="w-full h-9 touch:min-h-11 px-2 rounded-lg flex items-center gap-2.5 outline-none data-[highlighted]:bg-surface-3 transition-colors cursor-pointer"
          >
            <CompanyMark company={company} size="sm" />
            <span className="text-[15px] truncate flex-1 text-left">{company.name}</span>
            <DropdownMenu.ItemIndicator>
              <Check size={14} className="text-primary shrink-0" />
            </DropdownMenu.ItemIndicator>
          </DropdownMenu.RadioItem>
        ))}
      </DropdownMenu.RadioGroup>
    </>
  )
}
