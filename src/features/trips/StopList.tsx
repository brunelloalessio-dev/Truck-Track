import { useState } from 'react'
import { MapPin } from 'lucide-react'
import { EmptyState } from '@/components/ui'
import { stopRepo } from '@/db/repositories'
import { reportFailure } from '@/app/errors'
import { useTrip } from '@/app/data'
import { CarrierComparisonDialog } from '@/features/carriers/CarrierComparisonDialog'
import { useCanCompareCarrier } from '@/features/carriers/useCanCompareCarrier'
import { StopDetailDialog } from './StopDetailDialog'
import { StopItem } from './StopItem'
import type { Stop } from '@/entities/types'

export interface StopListProps {
  tripId: string
  /** Le tappe da mostrare: tutte quelle del viaggio, oppure il giro di un mezzo solo. */
  stops: Stop[]
  /**
   * **Tutte** le tappe del viaggio, nel loro ordine.
   *
   * Serve perché `seq` è un ordine totale sul viaggio e non uno per mezzo: riordinare passando solo
   * le tappe di un gruppo rinumererebbe quelle e lascerebbe alle altre il numero di prima, cioè due
   * tappe diverse con lo stesso posto in fila.
   */
  allStops: Stop[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  /**
   * Il viaggio è di un garage personale: niente carico, niente vincoli.
   *
   * Le tappe **restano identiche nel modello** — `demandKg`, `demandM3` e `serviceMinutes` sono
   * obbligatori su `Stop` e nascono a zero come già oggi — quindi qui non si spegne un dato: si
   * smette di chiedere e di mostrare ciò che in un viaggio personale non significa niente.
   */
  personal?: boolean
}

const REORDER_FAILED = 'Non è stato possibile riordinare le tappe.'

export function StopList({
  tripId,
  stops,
  allStops,
  selectedId,
  onSelect,
  personal,
}: StopListProps) {
  /*
   * Si tiene la **tappa** e non il suo identificativo, ed è una scelta.
   *
   * `stops` arriva da `useLiveQuery`, che a ogni notifica di Dexie restituisce oggetti nuovi:
   * ricavare la tappa dall'identificativo a ogni render darebbe al dialogo un valore che cambia
   * identità da solo, e il suo `reset` ripartirebbe da capo cancellando quello che l'utente sta
   * scrivendo. Qui la tappa da modificare è ferma per tutta la durata del dialogo, e cambia solo
   * quando è l'utente a sceglierne un'altra.
   */
  const [editing, setEditing] = useState<Stop | null>(null)
  // Il confronto col vettore, per la tappa scelta dal suo dettaglio (Step 19).
  const [comparing, setComparing] = useState<Stop | null>(null)
  const trip = useTrip(tripId)
  const canCompare = useCanCompareCarrier(trip?.companyId)

  /**
   * Sposta una tappa di un posto **dentro il proprio gruppo**, scambiandola con la vicina.
   *
   * Lo scambio avviene sull'elenco intero del viaggio: le due tappe si trovano per identificativo e
   * si scambiano lì dove stanno, così l'ordine complessivo resta coerente anche quando il gruppo
   * mostrato è uno solo dei tre.
   */
  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= stops.length) return
    const ordered = allStops.map((stop) => stop.id)
    const from = ordered.indexOf(stops[index].id)
    const to = ordered.indexOf(stops[target].id)
    if (from < 0 || to < 0) return
    ;[ordered[from], ordered[to]] = [ordered[to], ordered[from]]
    await stopRepo.reorder(tripId, ordered)
  }

  const remove = async (id: string) => {
    await stopRepo.remove(id)
    await stopRepo.reorder(
      tripId,
      allStops.filter((stop) => stop.id !== id).map((stop) => stop.id),
    )
    if (selectedId === id) onSelect(null)
  }

  if (stops.length === 0) {
    return (
      <EmptyState
        icon={<MapPin size={18} />}
        title="Nessuna tappa"
        description="Cerca un indirizzo qui sopra oppure fai clic direttamente sulla mappa."
      />
    )
  }

  return (
    <div className="space-y-1.5">
      {stops.map((stop, index) => (
        <StopItem
          key={stop.id}
          stop={stop}
          index={index}
          selected={selectedId === stop.id}
          isFirst={index === 0}
          isLast={index === stops.length - 1}
          onSelect={() => onSelect(stop.id)}
          onEdit={() => setEditing(stop)}
          personal={personal}
          // Queste due scritture partono senza essere attese, quindi si chiudono da sé: senza il
          // `catch` un riordino fallito diventerebbe la notifica generica del gestore di ultima
          // istanza, che non sa dire quale operazione non è riuscita.
          onMove={(direction) => void move(index, direction).catch(reportFailure(REORDER_FAILED))}
          onRemove={() =>
            void remove(stop.id).catch(reportFailure('Non è stato possibile rimuovere la tappa.'))
          }
        />
      ))}

      {/* Un dialogo solo per tutto l'elenco, e resta montato da chiuso: è così che alla chiusura
          il focus torna sul pulsante che l'aveva aperto invece di ripartire da capo. */}
      <StopDetailDialog
        open={editing !== null}
        stop={editing}
        onClose={() => setEditing(null)}
        personal={personal}
        onCompareCarrier={
          canCompare
            ? () => {
                // Il dettaglio si chiude e si apre il confronto: due finestre una sull'altra non servono.
                setComparing(editing)
                setEditing(null)
              }
            : undefined
        }
      />
      <CarrierComparisonDialog
        open={comparing !== null}
        onClose={() => setComparing(null)}
        stop={comparing}
        trip={trip}
      />
    </div>
  )
}
