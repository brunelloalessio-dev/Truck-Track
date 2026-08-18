import { MapPin } from 'lucide-react'
import { EmptyState } from '@/components/ui'
import { stopRepo } from '@/db/repositories'
import { StopItem } from './StopItem'
import type { Stop } from '@/entities/types'

export interface StopListProps {
  tripId: string
  stops: Stop[]
  selectedId: string | null
  onSelect: (id: string | null) => void
}

export function StopList({ tripId, stops, selectedId, onSelect }: StopListProps) {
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
          onMove={(direction) => void move(index, direction)}
          onRemove={() => void remove(stop.id)}
        />
      ))}
    </div>
  )
}
