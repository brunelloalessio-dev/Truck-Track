import { AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/cn'
import { euro, num } from '@/lib/format'
import { vehicleType } from '@/entities/vehicleTypes'
import type { VehicleLoadCheck } from '@/services/assignmentCheck'
import type { CostBreakdown } from '@/entities/pricing'
import type { Vehicle } from '@/entities/types'

export interface StopGroupHeaderProps {
  letter: string
  vehicle: Vehicle
  load: VehicleLoadCheck | undefined
  cost: CostBreakdown
  /** Il problema del mezzo in una riga, da `loadProblem`. */
  problem: string | null
  /** Vero quando una tappa di questo mezzo è selezionata: il suo giro è quello in evidenza. */
  active: boolean
  /** Il viaggio è di un garage personale: la saturazione del carico non ha niente da dire. */
  personal?: boolean
}

/**
 * L'intestazione del giro di un mezzo dentro l'elenco delle tappe.
 *
 * **La lettera è la stessa che si vede sulla mappa** — «A1», «A2» — ed è ciò che lega le due metà
 * della schermata senza usare un colore per mezzo. Il carico e il costo stanno qui perché è qui che
 * si guarda mentre si sposta una tappa: sono le due domande che uno si fa nell'istante in cui
 * decide se quel giro regge.
 */
export function StopGroupHeader({
  letter,
  vehicle,
  load,
  cost,
  problem,
  active,
  personal,
}: StopGroupHeaderProps) {
  return (
    <div className="pt-1">
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'h-6 w-6 shrink-0 rounded-md grid place-items-center text-[13px] font-semibold',
            active ? 'bg-primary text-primary-fg' : 'bg-surface-3 text-muted',
          )}
        >
          {letter}
        </span>
        <span className="min-w-0 flex-1 text-[15px] font-medium truncate">{vehicle.name}</span>
        <span className="text-[13px] text-muted tnum shrink-0">{euro(cost.total)}</span>
      </div>

      {/* La saturazione dice quanto del mezzo è pieno, e in un viaggio personale non si carica
          niente: «0 di 400 kg» sarebbe una barra vuota che invita a riempirla. Resta la tipologia,
          che dice comunque con che cosa si va. */}
      <p className="mt-0.5 pl-8 text-[13px] text-subtle tnum">
        {vehicleType(vehicle.typeId).short}
        {!personal && (
          <>
            {' '}
            · {num(load?.loadKg ?? 0)} di {num(vehicle.capacityKg)} kg · {num(load?.loadM3 ?? 0, 1)}{' '}
            di {num(vehicle.capacityM3, 1)} m³
          </>
        )}
      </p>

      {problem && (
        <p className="flex items-start gap-1.5 mt-1 pl-8 text-[13px] text-danger">
          <AlertTriangle size={13} className="shrink-0 mt-0.5" />
          {problem}
        </p>
      )}
    </div>
  )
}
