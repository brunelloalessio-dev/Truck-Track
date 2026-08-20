import * as RadioGroup from '@radix-ui/react-radio-group'
import { Building2, House } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { CompanyKind } from '@/entities/company'

export interface CompanyKindPickerProps {
  value: CompanyKind
  onChange: (kind: CompanyKind) => void
}

const CHOICES: { kind: CompanyKind; label: string; hint: string; Icon: typeof Building2 }[] = [
  {
    kind: 'business',
    label: 'Azienda',
    hint: 'Flotta, autisti, costi di missione',
    Icon: Building2,
  },
  {
    kind: 'personal',
    label: 'Garage personale',
    hint: 'I tuoi mezzi, senza autisti né costi di missione',
    Icon: House,
  },
]

/**
 * Azienda o garage personale — [D23](../../../docs/work-plan/00-decisioni-tecniche.md).
 *
 * Gruppo a scelta singola vero e non due pulsanti affiancati, come `VehicleTypePicker`: da tastiera
 * le frecce scorrono le due specie e il gruppo è una sola fermata del tabulatore.
 *
 * **La scelta si fa una volta sola**, alla nascita: questo componente non compare in modifica. Un
 * mezzo, un viaggio e una scadenza non cambiano mai titolare — è l'invariante su cui poggiano tre
 * denormalizzazioni di `companyId` — quindi una specie che cambiasse dopo sposterebbe un intero
 * garage dentro il mondo aziendale senza spostarne una riga.
 */
export function CompanyKindPicker({ value, onChange }: CompanyKindPickerProps) {
  return (
    <RadioGroup.Root
      value={value}
      onValueChange={(next) => onChange(next as CompanyKind)}
      // L'etichetta visibile sta sul `FieldGroup` che avvolge questo componente: un gruppo annidato
      // non la eredita, e senza questo verrebbe annunciato senza nome.
      aria-label="Di che tipo di titolare si tratta"
      className="grid grid-cols-1 tablet:grid-cols-2 gap-2"
    >
      {CHOICES.map((choice) => (
        <RadioGroup.Item
          key={choice.kind}
          value={choice.kind}
          className={cn(
            'flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors',
            'touch:min-h-11 border-border bg-surface-2 text-muted',
            'hover:border-border-strong hover:text-fg',
            'data-[state=checked]:border-primary data-[state=checked]:bg-primary-soft data-[state=checked]:text-primary',
          )}
        >
          <choice.Icon size={20} className="shrink-0 mt-0.5" />
          <span className="min-w-0">
            <span className="block text-[15px] font-medium">{choice.label}</span>
            <span className="block text-[13px] leading-snug opacity-80">{choice.hint}</span>
          </span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}
