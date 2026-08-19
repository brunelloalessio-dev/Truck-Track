import { AssignmentStopRow } from './AssignmentStopRow'
import type { Stop, Vehicle } from '@/entities/types'

export interface UnassignedStopListProps {
  items: { stop: Stop; reason?: string }[]
  vehicles: Vehicle[]
  lockedIds: Set<string>
  onMove: (stopId: string, vehicleId: string) => void
}

/**
 * Le tappe che nessun mezzo può prendere — **con il perché, e ancora spostabili a mano**.
 *
 * È la parte che il piano di lavoro chiedeva esplicitamente: una tappa che sparisce dalla
 * ripartizione senza dire niente è una consegna che non verrà fatta e che nessuno saprà di dover
 * rimediare. Restano in fondo alla schermata, con il motivo scritto e il menu con cui forzarne una
 * su un mezzo comunque: il vincolo è dell'algoritmo, la decisione è di chi guida l'azienda.
 */
export function UnassignedStopList({
  items,
  vehicles,
  lockedIds,
  onMove,
}: UnassignedStopListProps) {
  if (items.length === 0) return null

  return (
    <section>
      <h3 className="text-[15px] font-semibold mb-2">
        Senza mezzo <span className="text-subtle font-normal tnum">({items.length})</span>
      </h3>
      <div className="grid grid-cols-1 tablet:grid-cols-2 gap-2">
        {items.map((item) => (
          <AssignmentStopRow
            key={item.stop.id}
            stop={item.stop}
            vehicleId=""
            vehicles={vehicles}
            locked={lockedIds.has(item.stop.id)}
            /*
             * **Due assenze diverse, due frasi diverse.** Una tappa può essere qui perché l'utente
             * l'ha tolta — e allora ha il lucchetto — oppure perché il mezzo che la portava non è
             * più fra quelli inclusi. Dire «tolta a mano» nel secondo caso racconterebbe un gesto
             * che nessuno ha fatto.
             */
            reason={
              item.reason ??
              (lockedIds.has(item.stop.id)
                ? 'Tolta a mano dalla ripartizione'
                : 'Nessuno dei mezzi inclusi la porta')
            }
            onMove={(vehicleId) => onMove(item.stop.id, vehicleId)}
          />
        ))}
      </div>
    </section>
  )
}
