import { Link } from 'react-router-dom'
import { ArrowLeft, Copy, Split, Trash2 } from 'lucide-react'
import { Button, Input, Select } from '@/components/ui'
import { TRIP_STATUS_LABELS, vehicleType } from '@/entities/vehicleTypes'
import { selectableOptions } from '@/lib/archivable'
import { tripRepo } from '@/db/repositories'
import { reportFailure } from '@/app/errors'
import type { Trip, TripStatus, Vehicle } from '@/entities/types'

export interface TripPlannerHeaderProps {
  trip: Trip
  vehicles: Vehicle[]
  selectedVehicleId?: string
  onVehicleChange: (vehicleId: string) => void
  /** Apre la ripartizione: è l'unico modo di cambiare i mezzi quando ce n'è più di uno. */
  onOpenAssignment: () => void
  onDuplicate: () => void
  onDelete: () => void
}

const SAVE_FAILED = 'Non è stato possibile salvare la modifica al viaggio.'

/*
 * Nessuno di questi controlli dichiara la propria altezza, e non è una dimenticanza: la prende da
 * `CONTROL_CLASS`, che è la scala. Fino al 19 agosto 2026 erano forzati a `h-9` — 36 px invece di
 * 38 — per far stare tutto su una riga, e nessuno si era accorto che fossero fuori scala perché due
 * pixel non si vedono. Ma la barra è alta 56 px e li contiene comunque, quindi la compattazione non
 * comprava niente e costava l'unica cosa che la scala deve dare: una misura sola. Chi dovesse
 * rimetterla, sappia che la sta rimettendo per scelta.
 */

export function TripPlannerHeader({
  trip,
  vehicles,
  selectedVehicleId,
  onVehicleChange,
  onOpenAssignment,
  onDuplicate,
  onDelete,
}: TripPlannerHeaderProps) {
  const shared = trip.vehicleIds.length > 1

  return (
    <div className="h-14 shrink-0 border-b border-border bg-surface flex items-center gap-3 px-3">
      <Link to="/trips">
        <Button variant="ghost" size="icon-sm" aria-label="Torna ai viaggi">
          <ArrowLeft size={16} />
        </Button>
      </Link>

      <Input
        value={trip.name}
        onChange={(event) =>
          void tripRepo
            .update(trip.id, { name: event.target.value })
            .catch(reportFailure(SAVE_FAILED))
        }
        className="w-64 bg-transparent border-transparent hover:border-border font-medium"
        aria-label="Nome del viaggio"
      />

      {/* La guardia non è difensiva per abitudine: `new Date('').toISOString()` solleva
          RangeError, e un campo data svuotato produce esattamente quella stringa vuota. Senza,
          l'eccezione parte dentro il gestore dell'evento e il campo sembra non funzionare.

          Che cosa vede l'utente svuotandolo, verificato nel browser e non dedotto: il campo
          torna subito alla data salvata, perché è un controllo controllato e React ne
          ripristina il valore quando il gestore non lo cambia. È il segnale giusto — un
          viaggio deve avere una data, e svuotarla non è un'operazione valida — ed è anche il
          motivo per cui qui non c'è il messaggio d'errore che invece `TripFormDialog` mostra:
          là il campo è dentro un form con spazio per un messaggio, qui è un'intestazione alta
          56 px, e il ritorno immediato al valore precedente dice già che non si può fare. */}
      <Input
        type="date"
        value={trip.date.slice(0, 10)}
        onChange={(event) => {
          const parsed = new Date(event.target.value)
          if (Number.isNaN(parsed.getTime())) return
          void tripRepo
            .update(trip.id, { date: parsed.toISOString() })
            .catch(reportFailure(SAVE_FAILED))
        }}
        className="w-40"
        aria-label="Data del viaggio"
      />

      <Select
        value={trip.status}
        onChange={(event) =>
          void tripRepo
            .update(trip.id, { status: event.target.value as TripStatus })
            .catch(reportFailure(SAVE_FAILED))
        }
        className="w-36"
        aria-label="Stato del viaggio"
      >
        {Object.entries(TRIP_STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>

      {/*
        **Qui il mezzo si sceglie, quindi qui si filtra.** `useTripPlanner` legge gli archiviati
        compresi — senza, un viaggio dell'anno scorso il cui mezzo è stato venduto perderebbe
        percorso e costo — ma un mezzo venduto non deve comparire fra quelli assegnabili, che è
        l'altra metà di [D26](../../../docs/work-plan/00-decisioni-tecniche.md).

        L'eccezione per quello **già** assegnato non è un dettaglio: senza, il `<select>` non
        troverebbe la propria opzione, cadrebbe su «nessun mezzo» e il primo salvataggio scriverebbe
        quel nulla in archivio.
      */}
      {/*
        **Con più di un mezzo il menu a tendina non può restare**: sceglierne uno vorrebbe dire
        scriverlo da solo in `vehicleIds`, cioè buttare via la ripartizione senza chiedere e
        lasciare le tappe assegnate a mezzi che il viaggio non ha più. Da lì in poi i mezzi si
        cambiano dove si cambiano le tappe che portano.
      */}
      {shared ? (
        <Button onClick={onOpenAssignment} className="w-56 justify-start">
          <Split size={15} />
          {trip.vehicleIds.length} mezzi sul viaggio
        </Button>
      ) : (
        <>
          <Select
            value={selectedVehicleId ?? ''}
            onChange={(event) => onVehicleChange(event.target.value)}
            className="w-56"
            aria-label="Mezzo assegnato"
          >
            <option value="">Nessun mezzo assegnato</option>
            {selectableOptions(vehicles, selectedVehicleId).map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.name} — {vehicleType(vehicle.typeId).short}
                {vehicle.archivedAt !== null ? ' (archiviato)' : ''}
              </option>
            ))}
          </Select>

          {/*
            **La ripartizione si apre da qui e da nessun altro posto.** Era anche un pulsante nella
            barra sotto l'elenco, e due controlli che fanno la stessa cosa sulla stessa schermata
            sono un controllo di troppo: quello di sotto costava 32 px all'unica area che serve
            davvero, l'elenco delle tappe, che su una finestra da 720 px era sceso a 67. Con più
            mezzi il pulsante qui accanto diventa «N mezzi sul viaggio» e apre la stessa finestra.
          */}
          <Button onClick={onOpenAssignment} title="Ripartisci le tappe fra più mezzi">
            <Split size={15} />
            Ripartisci
          </Button>
        </>
      )}

      <div className="flex-1" />

      {/* La duplicazione sta qui, accanto all'eliminazione, come nell'intestazione del mezzo: sono
          le due azioni che riguardano il viaggio intero e non una sua parte. */}
      <Button size="icon-sm" onClick={onDuplicate} aria-label="Duplica viaggio" title="Duplica">
        <Copy size={15} />
      </Button>

      <Button variant="danger" size="icon-sm" onClick={onDelete} aria-label="Elimina viaggio">
        <Trash2 size={15} />
      </Button>
    </div>
  )
}
