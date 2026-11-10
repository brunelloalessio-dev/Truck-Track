import { Info } from 'lucide-react'
import type { Vehicle } from '@/entities/types'

export interface ConsumptionUncheckedNoteProps {
  /** I mezzi senza consumo reale — `vehiclesWithoutMeasuredConsumption`. */
  vehicles: Vehicle[]
}

const NAMES_SHOWN = 3

/**
 * Dice per quali mezzi «nessun consumo fuori soglia» **non** vuol dire «va tutto bene»: senza un
 * consumo reale non c'è niente da confrontare con quello dichiarato. Sempre visibile, anche quando
 * il pannello è vuoto — è proprio lì che il silenzio si leggerebbe come un esito.
 */
export function ConsumptionUncheckedNote({ vehicles }: ConsumptionUncheckedNoteProps) {
  if (vehicles.length === 0) return null
  const shown = vehicles.slice(0, NAMES_SHOWN).map((vehicle) => vehicle.name)
  const rest = vehicles.length - shown.length
  const names = rest > 0 ? `${shown.join(', ')} e altri ${rest}` : shown.join(', ')
  return (
    <p className="mt-4 flex items-start gap-2 text-[14px] text-muted">
      <Info size={14} className="shrink-0 mt-0.5" />
      <span>
        Consumo fuori soglia non verificabile per {names}: manca il consumo reale, quindi non
        c&apos;è niente da confrontare con quello dichiarato.
      </span>
    </p>
  )
}
