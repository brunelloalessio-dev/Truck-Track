import { useState } from 'react'
import { MapPin } from 'lucide-react'
import { EmptyState } from '@/components/ui'
import { stopRepo } from '@/db/repositories'
import { reportFailure } from '@/app/errors'
import { StopDetailDialog } from './StopDetailDialog'
import { StopItem } from './StopItem'
import type { Stop } from '@/entities/types'

export interface StopListProps {
  tripId: string
  stops: Stop[]
  selectedId: string | null
  onSelect: (id: string | null) => void
}

const REORDER_FAILED = 'Non è stato possibile riordinare le tappe.'

export function StopList({ tripId, stops, selectedId, onSelect }: StopListProps) {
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

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= stops.length) return
    const ordered = stops.map((stop) => stop.id)
    ;[ordered[index], ordered[target]] = [ordered[target], ordered[index]]
    await stopRepo.reorder(tripId, ordered)
  }

  const remove = async (id: string) => {
    await stopRepo.remove(id)
    await stopRepo.reorder(
      tripId,
      stops.filter((stop) => stop.id !== id).map((stop) => stop.id),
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
      <StopDetailDialog open={editing !== null} stop={editing} onClose={() => setEditing(null)} />
    </div>
  )
}
