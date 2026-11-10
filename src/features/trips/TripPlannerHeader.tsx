import { Link } from 'react-router-dom'
import { ArrowLeft, Copy, Scale, Split, Trash2 } from 'lucide-react'
import { Button, Input, Select, Switch } from '@/components/ui'
import { TRIP_STATUS_LABELS, vehicleType } from '@/entities/vehicleTypes'
import { selectableOptions } from '@/lib/archivable'
import { routeRepo, tripRepo } from '@/db/repositories'
import { reportFailure } from '@/app/errors'
import { ExportMenu } from '@/features/export'
import type { Trip, TripStatus, Vehicle } from '@/entities/types'

export interface TripPlannerHeaderProps {
  trip: Trip
  vehicles: Vehicle[]
  selectedVehicleId?: string
  onVehicleChange: (vehicleId: string) => void
  /** Apre la ripartizione: è l'unico modo di cambiare i mezzi quando ce n'è più di uno. */
  onOpenAssignment: () => void
  /** Il viaggio è di un garage personale: niente ripartizione, e al suo posto il confronto. */
  personal: boolean
  /** Apre il prospetto affiancato dei mezzi del garage su questo itinerario. */
  onCompare: () => void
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
 *
 * **La barra va a capo, e non ha due impaginazioni.** Sei controlli su una riga sola volevano 649 px
 * su uno schermo da 375 — misurati — ed erano il pezzo più grosso dei 413 px con cui il pianificatore
 * sbordava. La strada presa è quella di [D20](../../../docs/work-plan/00-decisioni-tecniche.md) per
 * l'elenco dei viaggi: **una struttura sola che va a capo**, non una versione stretta mostrata al
 * posto di una larga. Ogni controllo dichiara la larghezza che vorrebbe (`basis-*`, quella di prima)
 * e il pavimento sotto cui non scende (`min-w-[...]`), e a decidere quante righe servono è la
 * larghezza vera: tre a 375 px, due a 768, una da circa 1150 in su. L'altezza non è più scritta:
 * la fa il contenuto, altrimenti la seconda riga verrebbe tagliata.
 *
 * Il tetto (`max-w-[...]`) esiste per un caso solo, ed è stato trovato misurando: quando un
 * controllo resta **da solo** sulla propria riga, `grow` glie la fa occupare tutta — a 1024 px il
 * pulsante dei mezzi era largo 688. Non è la larghezza che vuole, è lo spazio che avanza.
 */

export function TripPlannerHeader({
  trip,
  vehicles,
  selectedVehicleId,
  onVehicleChange,
  onOpenAssignment,
  personal,
  onCompare,
  onDuplicate,
  onDelete,
}: TripPlannerHeaderProps) {
  /**
   * Cambiare «andata e ritorno» **butta via il percorso salvato**, e non è un eccesso di zelo.
   *
   * `isStale` confronta l'ordine delle **tappe**, e chiudere o aprire il giro non ne sposta
   * nessuna: senza questa cancellazione la mappa continuerebbe a mostrare il tracciato vecchio e il
   * riepilogo il costo vecchio, senza che niente dica che non descrivono più il viaggio. Il
   * percorso si cancella e basta — non si ricalcola da sé — perché ricalcolare costa **quota**, ed
   * è una spesa che si autorizza da soli: senza percorso `isStale` diventa vero e la barra chiede
   * di ricalcolare, che è esattamente la forma che il pianificatore usa già per ogni altra
   * modifica.
   */
  const toggleReturn = async (next: boolean) => {
    try {
      await tripRepo.update(trip.id, { returnToDepot: next })
      await routeRepo.removeByTrip(trip.id)
    } catch (error) {
      reportFailure(SAVE_FAILED)(error)
    }
  }
  /*
   * **Un viaggio di un garage non è mai «ripartito», e la condizione lo dice per costruzione.**
   * Senza `&& !personal` la garanzia sarebbe soltanto che oggi nessun percorso dell'interfaccia
   * mette due mezzi su un viaggio personale — vero, ma è un'assenza, non un divieto. E se accadesse
   * (un backup composto a mano, una funzione futura) si aprirebbe la ripartizione, che valorizza i
   * giri con `RunContext` — un contesto che **non porta `activeItems`** e ricade quindi sul caso
   * aziendale: il garage si vedrebbe attribuire un costo autista che non paga. Il rilievo è del
   * `critic`, e questa riga è la risposta: la strada non esiste invece di essere sconsigliata.
   */
  const shared = trip.vehicleIds.length > 1 && !personal

  return (
    <div className="shrink-0 border-b border-border bg-surface flex flex-wrap items-center gap-2 p-2 desktop:gap-3 desktop:px-3">
      <Link to="/trips" className="shrink-0">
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
        className="grow basis-64 min-w-[150px] max-w-[420px] bg-transparent border-transparent hover:border-border font-medium"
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
        className="grow basis-40 min-w-[150px] max-w-[220px]"
        aria-label="Data del viaggio"
      />

      <Select
        value={trip.status}
        onChange={(event) =>
          void tripRepo
            .update(trip.id, { status: event.target.value as TripStatus })
            .catch(reportFailure(SAVE_FAILED))
        }
        className="grow basis-36 min-w-[120px] max-w-[200px]"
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
        <Button
          onClick={onOpenAssignment}
          className="grow basis-56 min-w-[180px] max-w-[280px] justify-start"
        >
          <Split size={15} />
          {trip.vehicleIds.length} mezzi sul viaggio
        </Button>
      ) : (
        <>
          <Select
            value={selectedVehicleId ?? ''}
            onChange={(event) => onVehicleChange(event.target.value)}
            className="grow basis-56 min-w-[180px] max-w-[280px]"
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
          {/*
            **In un garage la ripartizione non esiste, e il confronto prende il suo posto.** Non è
            una sostituzione di comodo: sono la stessa domanda posta ai due mondi. In azienda si
            chiede «come divido queste tappe fra i mezzi che ho»; per sé si chiede «con quale dei
            miei mezzi mi conviene andare». Stessa fessura nella barra, perché è lo stesso momento
            del ragionamento.
          */}
          {personal ? (
            <>
              {/*
                **Andata e ritorno si cambia anche dopo, e solo qui.** Fino a questo blocco
                `returnToDepot` si sceglieva alla creazione e poi restava per sempre: in azienda è
                una decisione di servizio che non cambia, per sé è la domanda «torno a casa stasera
                o resto lì», che si cambia mentre si pianifica. Il valore predefinito resta acceso,
                perché nell'uso personale è la norma e non l'eccezione.
              */}
              <Switch
                checked={trip.returnToDepot}
                onChange={(next) => void toggleReturn(next)}
                label="Andata e ritorno"
              />
              <Button onClick={onCompare} title="Confronta il costo con ciascuno dei tuoi mezzi">
                <Scale size={15} />
                Con quale conviene
              </Button>
            </>
          ) : (
            <Button onClick={onOpenAssignment} title="Ripartisci le tappe fra più mezzi">
              <Split size={15} />
              Ripartisci
            </Button>
          )}
        </>
      )}

      {/* Lo spaziatore elastico è diventato un margine automatico sul gruppo delle azioni: un
          `flex-1` vuoto, dentro un contenitore che va a capo, si prenderebbe una riga tutta sua.
          Così invece le due azioni restano a destra della riga su cui si trovano, qualunque essa
          sia.

          La duplicazione sta accanto all'eliminazione, come nell'intestazione del mezzo: sono le
          due azioni che riguardano il viaggio intero e non una sua parte. */}
      <div className="ms-auto flex shrink-0 items-center gap-2">
        <ExportMenu tripId={trip.id} />
        <Button size="icon-sm" onClick={onDuplicate} aria-label="Duplica viaggio" title="Duplica">
          <Copy size={15} />
        </Button>

        <Button variant="danger" size="icon-sm" onClick={onDelete} aria-label="Elimina viaggio">
          <Trash2 size={15} />
        </Button>
      </div>
    </div>
  )
}
