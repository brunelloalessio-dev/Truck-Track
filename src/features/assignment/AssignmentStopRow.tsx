import { AlertTriangle, Lock } from 'lucide-react'
import { Select } from '@/components/ui'
import { cn } from '@/lib/cn'
import { num } from '@/lib/format'
import type { Stop, Vehicle } from '@/entities/types'

export interface AssignmentStopRowProps {
  stop: Stop
  /** Posizione dentro il giro del mezzo, a partire da 1. Assente per le tappe fuori da ogni giro. */
  position?: number
  /** Il mezzo su cui sta ora. Stringa vuota = nessuno. */
  vehicleId: string
  /** I mezzi fra cui si può scegliere: quelli inclusi nella ripartizione. */
  vehicles: Vehicle[]
  /** L'utente l'ha spostata a mano, quindi il prossimo calcolo la deve lasciare dov'è. */
  locked: boolean
  /** Perché nessun mezzo può prenderla, quando è così. */
  reason?: string
  onMove: (vehicleId: string) => void
}

/**
 * Una tappa dentro una ripartizione, con il mezzo che si può cambiare.
 *
 * **Spostarla a mano la blocca**, e i due gesti sono uno solo apposta: dire «questa va sul furgone»
 * e poi vedersela riportare altrove dal calcolo successivo sarebbe il modo più rapido di far perdere
 * fiducia allo strumento. Il lucchetto lo dichiara, così il blocco non è un effetto invisibile.
 */
export function AssignmentStopRow({
  stop,
  position,
  vehicleId,
  vehicles,
  locked,
  reason,
  onMove,
}: AssignmentStopRowProps) {
  return (
    <div className="rounded-xl border border-border bg-surface p-2.5">
      <div className="flex items-start gap-2">
        <span
          className={cn(
            'h-6 w-6 shrink-0 rounded-full grid place-items-center text-[13px] font-semibold',
            position === undefined ? 'bg-surface-3 text-subtle' : 'bg-primary text-primary-fg',
          )}
        >
          {position ?? '—'}
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium truncate">{stop.label}</p>
          <p className="text-[13px] text-muted tnum">
            {num(stop.demandKg)} kg · {num(stop.demandM3, 1)} m³
            {stop.demandPallets !== undefined && ` · ${num(stop.demandPallets)} bancali`}
          </p>
        </div>

        {locked && (
          <span className="text-subtle shrink-0" title="Spostata a mano: il calcolo la lascia qui">
            <Lock size={13} />
          </span>
        )}
      </div>

      {reason && (
        <p className="flex items-start gap-1.5 mt-1.5 text-[13px] text-warn">
          <AlertTriangle size={13} className="shrink-0 mt-0.5" />
          {reason}
        </p>
      )}

      <Select
        value={vehicleId}
        onChange={(event) => onMove(event.target.value)}
        className="mt-2"
        aria-label={`Mezzo assegnato alla tappa ${stop.label}`}
      >
        <option value="">Nessun mezzo</option>
        {vehicles.map((vehicle) => (
          <option key={vehicle.id} value={vehicle.id}>
            {vehicle.name}
          </option>
        ))}
      </Select>
    </div>
  )
}
