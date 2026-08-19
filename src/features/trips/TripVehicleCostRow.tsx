import { Badge } from '@/components/ui'
import { euro, km } from '@/lib/format'
import type { TripVehicle } from './useTripPlanner'

export interface TripVehicleCostRowProps {
  letter: string
  part: TripVehicle
}

/**
 * Il costo di **un** mezzo dentro un viaggio che ne ha più d'uno.
 *
 * È la casella che lo [Step 08](../../../docs/work-plan/08-costi-carburante.md) aveva lasciato
 * aperta con il motivo scritto: prima del blocco 6 un viaggio aveva un mezzo solo, quindi «per
 * singolo mezzo» e «totale» erano lo stesso numero. Adesso non lo sono più, e la differenza conta —
 * due mezzi che fanno la stessa strada costano diverso, ed è tutto il senso dell'ottimizzazione in
 * euro.
 *
 * Non è il totale spartito fra i mezzi: è `computeCost` sul percorso di quel mezzo, con il suo
 * consumo, la sua motorizzazione e il suo costo orario.
 */
export function TripVehicleCostRow({ letter, part }: TripVehicleCostRowProps) {
  return (
    <div className="flex items-center gap-2 text-[14px]">
      <span className="h-5 w-5 shrink-0 rounded grid place-items-center bg-surface-3 text-muted text-[12px] font-semibold">
        {letter}
      </span>
      <span className="min-w-0 flex-1 truncate text-muted">{part.vehicle.name}</span>
      {part.isStale ? (
        <Badge tone="primary">Da ricalcolare</Badge>
      ) : (
        <span className="text-[13px] text-subtle tnum shrink-0">{km(part.cost.distanceM, 0)}</span>
      )}
      <span className="tnum text-fg shrink-0">{euro(part.cost.total)}</span>
    </div>
  )
}
