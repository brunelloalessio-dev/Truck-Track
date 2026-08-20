import * as RadioGroup from '@radix-ui/react-radio-group'
import { VEHICLE_TYPES } from '@/entities/vehicleTypes'
import { cn } from '@/lib/cn'
import type { VehicleTypeId } from '@/entities/types'

export interface VehicleTypePickerProps {
  value: VehicleTypeId
  onChange: (typeId: VehicleTypeId) => void
  /** Il titolare è un garage personale: vedi `personalTypes` qui sotto. */
  personal?: boolean
}

/**
 * In un garage si mettono solo mezzi da patente B, e il criterio esiste già nel catalogo.
 *
 * **Si filtra su `routingProfile` e non su un elenco scritto a mano** perché è la proprietà che
 * distingue davvero le due famiglie: `driving-car` è ciò che il servizio di itinerario tratta come
 * veicolo leggero — oggi autovettura, pick-up e furgone — e chi domani aggiungesse un quadriciclo
 * al catalogo lo vedrebbe comparire qui senza toccare questo file. Un elenco di identificativi
 * ripetuto qui sarebbe invece una seconda verità da tenere allineata a mano, e un autoarticolato
 * nel garage di casa non è un caso da modellare.
 *
 * **Il valore già scelto resta comunque nell'elenco**, come fa `selectableOptions` con le anagrafiche
 * archiviate — [D32]: un mezzo pesante finito in un garage da un backup più vecchio, aperto in
 * modifica, mostrerebbe altrimenti un gruppo con **nessuna** voce selezionata, e il primo clic ne
 * cambierebbe la tipologia senza che nessuno l'abbia chiesto.
 */
function personalTypes(value: VehicleTypeId) {
  return VEHICLE_TYPES.filter((type) => type.routingProfile === 'driving-car' || type.id === value)
}

/**
 * Scelta visuale della tipologia: l'icona comunica più in fretta di un menu a tendina.
 *
 * Sotto è un gruppo a scelta singola vero, non otto pulsanti affiancati. La differenza si sente da
 * tastiera — le frecce scorrono le tipologie e il gruppo è una sola fermata del tabulatore invece
 * di otto — e con un lettore di schermo, che prima non aveva modo di dire quale tipologia fosse
 * selezionata: lo stato viaggiava solo sul colore.
 */
export function VehicleTypePicker({ value, onChange, personal = false }: VehicleTypePickerProps) {
  const types = personal ? personalTypes(value) : VEHICLE_TYPES

  return (
    <RadioGroup.Root
      value={value}
      onValueChange={(next) => onChange(next as VehicleTypeId)}
      // L'etichetta visibile sta sul `FieldGroup` che avvolge questo componente, e un gruppo
      // annidato non la eredita: senza questo, il gruppo verrebbe annunciato senza nome.
      aria-label="Tipologia del mezzo"
      // Le tre tipologie di un garage stanno in una riga da tre e non in una riga da quattro con
      // una cella vuota in fondo: a 375 px ciascuna passa da ~80 a ~110 px di lato, ben oltre i
      // 44 px che `touch:` pretende, e l'altezza (~66 px) la danno già icona ed etichetta.
      className={cn('grid gap-2', types.length < 4 ? 'grid-cols-3' : 'grid-cols-4')}
    >
      {types.map((type) => (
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
