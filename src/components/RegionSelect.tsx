import { Select } from '@/components/ui'
import { ITALIAN_REGIONS, canonicalRegion } from '@/entities/carrierRegions'

export interface RegionSelectProps {
  /** La regione corrente, anche non canonica: si normalizza qui, `undefined` = non nota. */
  value: string | undefined
  /** `undefined` quando si sceglie «non nota»: si passa esplicito, per cancellare il campo. */
  onChange: (region: string | undefined) => void
  /** Il testo dell'opzione vuota: dice cosa succede se non si sceglie niente. */
  emptyLabel?: string
  disabled?: boolean
}

/**
 * Scelta a mano della regione fra le sole regioni canoniche — Step 19. Va dentro un `Field`, che
 * le dà etichetta e identificativo. **Non esiste un campo libero**: un refuso darebbe una zona
 * che non trova tariffa, e il menu lo rende impossibile per costruzione.
 */
export function RegionSelect({
  value,
  onChange,
  emptyLabel = 'Non nota',
  disabled,
}: RegionSelectProps) {
  return (
    <Select
      value={canonicalRegion(value) ?? ''}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value === '' ? undefined : event.target.value)}
    >
      <option value="">{emptyLabel}</option>
      {ITALIAN_REGIONS.map((region) => (
        <option key={region} value={region}>
          {region}
        </option>
      ))}
    </Select>
  )
}
