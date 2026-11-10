import { Button, Dialog } from '@/components/ui'
import { CarrierComparisonBody } from './CarrierComparisonBody'
import type { Stop, Trip } from '@/entities/types'

export interface CarrierComparisonDialogProps {
  open: boolean
  onClose: () => void
  /** La tappa di cui si confronta la consegna. `null` quando il dialogo è chiuso e resta montato. */
  stop: Stop | null
  trip: Trip | undefined
}

/**
 * «Vettore o mezzo proprio?» per la consegna di una tappa — Step 19, ingresso unico (decisione 4).
 *
 * È un **dialogo e non una pagina**: il peso e la destinazione esistono già sulla tappa, e una
 * pagina dedicata vorrebbe una voce di navigazione che la decisione 4 esclude. Resta montato da
 * chiuso come gli altri dialoghi del pianificatore, per riportare il focus sul punto di partenza;
 * il contenuto invece si monta solo da aperto.
 */
export function CarrierComparisonDialog({
  open,
  onClose,
  stop,
  trip,
}: CarrierComparisonDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      wide
      title={stop ? `Vettore o mezzo proprio: ${stop.label}` : 'Vettore o mezzo proprio'}
      description="Quanto costa dare questa consegna a un vettore, e quanto farla coi tuoi mezzi."
      footer={<Button onClick={onClose}>Chiudi</Button>}
    >
      {open && stop && trip ? <CarrierComparisonBody stop={stop} trip={trip} /> : null}
    </Dialog>
  )
}
