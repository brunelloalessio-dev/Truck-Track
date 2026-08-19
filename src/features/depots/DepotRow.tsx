import { Pencil, RotateCcw, Trash2, Warehouse } from 'lucide-react'
import { Button, useConfirm } from '@/components/ui'
import { depotRepo } from '@/db/repositories'
import { showError } from '@/app/errors'
import type { Depot } from '@/entities/types'
import { toast } from 'sonner'

export interface DepotRowProps {
  depot: Depot
  onEdit: () => void
}

/** Sul modello di `PlaceRow`: stesso gesto archivia-o-cancella, stessa spiegazione — [D26]. */
export function DepotRow({ depot, onEdit }: DepotRowProps) {
  const confirm = useConfirm()

  const remove = async () => {
    const dependents = await depotRepo.dependents(depot.id)

    if (dependents.total === 0) {
      const confirmed = await confirm({
        title: `Rimuovere "${depot.name}"?`,
        description: 'Nessun viaggio la cita: si può togliere davvero.',
        confirmLabel: 'Rimuovi',
        tone: 'danger',
      })
      if (!confirmed) return
      try {
        await depotRepo.remove(depot.id)
        toast.success(`"${depot.name}" rimossa.`)
      } catch (error) {
        showError(error, 'Non è stato possibile rimuovere la sede.')
      }
      return
    }

    const confirmed = await confirm({
      title: `Archiviare "${depot.name}"?`,
      description: `${dependents.byTable.trips === 1 ? 'Un viaggio già registrato la cita' : `${dependents.byTable.trips} viaggi già registrati la citano`}. Sparisce dalle nuove pianificazioni ma resta a spiegare i viaggi passati.`,
      confirmLabel: 'Archivia',
      tone: 'danger',
    })
    if (!confirmed) return
    try {
      await depotRepo.archive(depot.id)
      toast.success(`"${depot.name}" archiviata.`)
    } catch (error) {
      showError(error, 'Non è stato possibile archiviare la sede.')
    }
  }

  const unarchive = async () => {
    try {
      await depotRepo.unarchive(depot.id)
      toast.success(`"${depot.name}" torna attiva.`)
    } catch (error) {
      showError(error, 'Non è stato possibile ripristinare la sede.')
    }
  }

  return (
    <div className="group flex items-center gap-3 px-4 py-2.5 border-b border-border last:border-0 hover:bg-surface-2 transition-colors">
      <Warehouse size={15} className="text-subtle shrink-0" />
      <div className="min-w-0 flex-1">
        {/* «predefinita» e «archiviato» stanno fuori dal `truncate`, come in `PlaceRow`: sono
            stati, e uno stato non si accorcia — a cedere dev'essere il nome. */}
        <div className="flex items-baseline gap-2 min-w-0">
          <p className="text-[15px] font-medium truncate">{depot.name}</p>
          {depot.isDefault && (
            <span className="text-[13px] font-normal text-subtle shrink-0">predefinita</span>
          )}
          {depot.archivedAt !== null && (
            <span className="text-[13px] font-normal text-subtle shrink-0">archiviato</span>
          )}
        </div>
        <p className="text-[13px] text-subtle truncate">{depot.address}</p>
      </div>
      <span className="text-[13px] text-subtle tnum hidden desktop:block font-mono">
        {depot.lat.toFixed(4)}, {depot.lng.toFixed(4)}
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onEdit}
        aria-label={`Modifica ${depot.name}`}
        className="opacity-0 touch:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity"
      >
        <Pencil size={14} />
      </Button>
      {depot.archivedAt === null ? (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => void remove()}
          aria-label={`Archivia o rimuovi ${depot.name}`}
          className="opacity-0 touch:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity hover:text-danger"
        >
          <Trash2 size={14} />
        </Button>
      ) : (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => void unarchive()}
          aria-label={`Ripristina ${depot.name}`}
          className="opacity-0 touch:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity"
        >
          <RotateCcw size={14} />
        </Button>
      )}
    </div>
  )
}
