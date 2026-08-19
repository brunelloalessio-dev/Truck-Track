import { MapPin, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import { Button, useConfirm } from '@/components/ui'
import { placeRepo } from '@/db/repositories'
import { showError } from '@/app/errors'
import type { Place } from '@/entities/types'
import { toast } from 'sonner'

export interface PlaceRowProps {
  place: Place
  onEdit: () => void
}

export function PlaceRow({ place, onEdit }: PlaceRowProps) {
  const confirm = useConfirm()

  /**
   * **Si archivia se qualche tappa lo cita, si cancella soltanto se non lo cita nessuno** —
   * [D26](../../../docs/work-plan/00-decisioni-tecniche.md).
   *
   * La conferma di prima diceva «i viaggi che lo usano come tappa non vengono modificati», ed era
   * vero solo a metà: la tappa restava, ma con un `placeId` che non punta più a niente. Un luogo
   * archiviato non compare fra quelli che si possono scegliere, e continua a spiegare le tappe
   * passate.
   */
  const remove = async () => {
    const dependents = await placeRepo.dependents(place.id)

    if (dependents.total === 0) {
      const confirmed = await confirm({
        title: `Rimuovere "${place.label}" dalla rubrica?`,
        description: 'Nessuna tappa lo cita: si può togliere davvero.',
        confirmLabel: 'Rimuovi',
        tone: 'danger',
      })
      if (!confirmed) return
      try {
        await placeRepo.remove(place.id)
        toast.success(`"${place.label}" rimosso dalla rubrica.`)
      } catch (error) {
        showError(error, 'Non è stato possibile rimuovere il luogo.')
      }
      return
    }

    const confirmed = await confirm({
      title: `Archiviare "${place.label}"?`,
      description: `${dependents.byTable.stops === 1 ? 'Una tappa già registrata lo cita' : `${dependents.byTable.stops} tappe già registrate lo citano`}. Sparisce dalla rubrica ma resta a spiegare i viaggi passati.`,
      confirmLabel: 'Archivia',
      tone: 'danger',
    })
    if (!confirmed) return
    try {
      await placeRepo.archive(place.id)
      toast.success(`"${place.label}" archiviato.`)
    } catch (error) {
      showError(error, 'Non è stato possibile archiviare il luogo.')
    }
  }

  const unarchive = async () => {
    try {
      await placeRepo.unarchive(place.id)
      toast.success(`"${place.label}" torna in rubrica.`)
    } catch (error) {
      showError(error, 'Non è stato possibile ripristinare il luogo.')
    }
  }

  return (
    <div className="group flex items-center gap-3 px-4 py-2.5 border-b border-border last:border-0 hover:bg-surface-2 transition-colors">
      <MapPin size={15} className="text-subtle shrink-0" />
      <div className="min-w-0 flex-1">
        {/* «archiviato» sta **fuori** dal `truncate` e non in coda dentro di esso: essendo
            l'ultima cosa della riga era la prima che il troncamento mangiava — misurato a 375 px,
            si leggeva «…Industriale archivi…» e con un'etichetta appena più lunga spariva del
            tutto. È uno stato, e uno stato non si accorcia: a cedere dev'essere il nome, che ha
            l'indirizzo sotto come riserva. */}
        <div className="flex items-baseline gap-2 min-w-0">
          <p className="text-[15px] font-medium truncate">{place.label}</p>
          {/* Non è uno stato — è una distinzione senza colore, come vuole D12 — ma va accanto
              all'etichetta: `PlacesPage` filtra proprio per questo campo, e un elenco filtrato
              per «Fornitore» deve poterlo confermare a colpo d'occhio riga per riga. */}
          {place.category && (
            <span className="text-[13px] text-subtle shrink-0">{place.category}</span>
          )}
          {place.archivedAt !== null && (
            <span className="text-[13px] font-normal text-subtle shrink-0">archiviato</span>
          )}
        </div>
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
        onClick={onEdit}
        aria-label={`Modifica ${place.label}`}
        className="opacity-0 touch:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity"
      >
        <Pencil size={14} />
      </Button>
      {place.archivedAt === null ? (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => void remove()}
          aria-label={`Archivia o rimuovi ${place.label}`}
          // Il passaggio del mouse non esiste su un dito: sotto `touch:` il pulsante è sempre lì,
          // altrimenti da telefono un luogo non si potrebbe togliere in nessun modo.
          className="opacity-0 touch:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity hover:text-danger"
        >
          {/* L'icona la decide `dependents`, che però si legge solo al clic: qui resta il cestino,
              e la conferma dice quale dei due gesti sta per avvenire. Precaricare il conteggio per
              ogni riga costerebbe una query per luogo su un elenco che ne conta decine. */}
          <Trash2 size={14} />
        </Button>
      ) : (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => void unarchive()}
          aria-label={`Ripristina ${place.label}`}
          className="opacity-0 touch:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity"
        >
          <RotateCcw size={14} />
        </Button>
      )}
    </div>
  )
}
