import { RefreshCw, Sparkles } from 'lucide-react'
import { Button, Spinner } from '@/components/ui'
import { km } from '@/lib/format'

export interface TripPlannerToolbarProps {
  stopCount: number
  calculating: boolean
  isStale: boolean
  savedMeters: number | null
  onOptimize: () => void
  onCalculate: () => void
}

export function TripPlannerToolbar({
  stopCount,
  calculating,
  isStale,
  savedMeters,
  onOptimize,
  onCalculate,
}: TripPlannerToolbarProps) {
  return (
    <div className="px-3 pb-3 space-y-2">
      <div className="flex gap-2">
        <Button
          className="flex-1"
          onClick={onOptimize}
          disabled={stopCount < 3}
          title={
            stopCount < 3 ? 'Servono almeno tre tappe' : 'Riordina le tappe per ridurre il percorso'
          }
        >
          <Sparkles size={15} /> Ottimizza ordine
        </Button>
        <Button
          className="flex-1"
          variant={isStale ? 'primary' : 'secondary'}
          onClick={onCalculate}
          disabled={calculating || stopCount === 0}
        >
          {calculating ? <Spinner size={15} /> : <RefreshCw size={15} />}
          {calculating ? 'Calcolo…' : 'Calcola itinerario'}
        </Button>
      </div>

      {savedMeters !== null && savedMeters > 0 && (
        <p className="text-[13px] text-success">
          Riordino completato: {km(savedMeters, 1)} risparmiati rispetto all'ordine di inserimento.
        </p>
      )}
    </div>
  )
}
