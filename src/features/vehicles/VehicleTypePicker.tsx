import * as RadioGroup from '@radix-ui/react-radio-group'
import { VEHICLE_TYPES } from '@/entities/vehicleTypes'
import { cn } from '@/lib/cn'
import type { VehicleTypeId } from '@/entities/types'

export interface VehicleTypePickerProps {
  value: VehicleTypeId
  onChange: (typeId: VehicleTypeId) => void
}

/**
 * Scelta visuale della tipologia: l'icona comunica più in fretta di un menu a tendina.
 *
 * Sotto è un gruppo a scelta singola vero, non otto pulsanti affiancati. La differenza si sente da
 * tastiera — le frecce scorrono le tipologie e il gruppo è una sola fermata del tabulatore invece
 * di otto — e con un lettore di schermo, che prima non aveva modo di dire quale tipologia fosse
 * selezionata: lo stato viaggiava solo sul colore.
 */
export function VehicleTypePicker({ value, onChange }: VehicleTypePickerProps) {
  return (
    <RadioGroup.Root
      value={value}
      onValueChange={(next) => onChange(next as VehicleTypeId)}
      // L'etichetta visibile sta sul `FieldGroup` che avvolge questo componente, e un gruppo
      // annidato non la eredita: senza questo, il gruppo verrebbe annunciato senza nome.
      aria-label="Tipologia del mezzo"
      className="grid grid-cols-4 gap-2"
    >
      {VEHICLE_TYPES.map((type) => (
        <RadioGroup.Item
          key={type.id}
          value={type.id}
          className={cn(
            'flex flex-col items-center gap-1.5 rounded-xl border p-2.5 transition-colors',
            'border-border bg-surface-2 text-muted hover:border-border-strong hover:text-fg',
            'data-[state=checked]:border-primary data-[state=checked]:bg-primary-soft data-[state=checked]:text-primary',
          )}
        >
          <type.Icon size={26} />
          <span className="text-[12px] font-medium leading-tight text-center">{type.short}</span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}
