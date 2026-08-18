import { MapPin, Trash2 } from 'lucide-react'
import { Button, useConfirm } from '@/components/ui'
import { placeRepo } from '@/db/repositories'
import type { Place } from '@/entities/types'
import { toast } from 'sonner'

export function PlaceRow({ place }: { place: Place }) {
  const confirm = useConfirm()

  const remove = async () => {
    const confirmed = await confirm({
      title: `Rimuovere "${place.label}" dalla rubrica?`,
      description: 'I viaggi che lo usano come tappa non vengono modificati.',
      confirmLabel: 'Rimuovi',
      tone: 'danger',
    })
    if (!confirmed) return
    try {
      await placeRepo.remove(place.id)
      toast.success(`"${place.label}" rimosso dalla rubrica.`)
    } catch {
      toast.error('Non è stato possibile rimuovere il luogo.')
    }
  }

  return (
    <div className="group flex items-center gap-3 px-4 py-2.5 border-b border-border last:border-0 hover:bg-surface-2 transition-colors">
      <MapPin size={15} className="text-subtle shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-medium truncate">{place.label}</p>
        <p className="text-[13px] text-subtle truncate">{place.address}</p>
      </div>
      <span className="text-[13px] text-muted tnum hidden tablet:block">
        {place.defaultServiceMinutes} min di sosta
      </span>
      <span className="text-[13px] text-subtle tnum hidden desktop:block font-mono">
        {place.lat.toFixed(4)}, {place.lng.toFixed(4)}
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => void remove()}
        aria-label="Rimuovi luogo"
        // Il passaggio del mouse non esiste su un dito: sotto `touch:` il pulsante è sempre lì,
        // altrimenti da telefono un luogo non si potrebbe togliere in nessun modo.
        className="opacity-0 touch:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity hover:text-danger"
      >
        <Trash2 size={14} />
      </Button>
    </div>
  )
}
