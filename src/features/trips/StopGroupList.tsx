import { loadProblem } from '@/services/assignmentCheck'
import { StopGroupHeader } from './StopGroupHeader'
import { StopList } from './StopList'
import { vehicleLetter } from './vehicleLetter'
import type { TripVehicle } from './useTripPlanner'
import type { AssignmentCheck } from '@/services/assignmentCheck'
import type { Stop } from '@/entities/types'

export interface StopGroupListProps {
  tripId: string
  allStops: Stop[]
  parts: TripVehicle[]
  /** Le tappe che nessun mezzo porta, e quelle rimaste su un mezzo uscito dal viaggio. */
  loose: Stop[]
  check: AssignmentCheck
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

/**
 * L'elenco delle tappe **raggruppato per mezzo**, quando i mezzi sono più di uno.
 *
 * Con un mezzo solo non c'è niente da raggruppare e l'elenco resta quello di sempre: un'intestazione
 * che dice «tutte le tappe sono del solo mezzo che c'è» occuperebbe spazio per non aggiungere
 * niente.
 *
 * **Le tappe senza mezzo stanno in fondo, non nascoste.** Su un viaggio ripartito una tappa scoperta
 * è una consegna che non verrà fatta: toglierla dall'elenco sarebbe il modo più efficiente di non
 * farsene accorgere.
 */
export function StopGroupList({
  tripId,
  allStops,
  parts,
  loose,
  check,
  selectedId,
  onSelect,
  personal,
}: StopGroupListProps) {
  const problemOf = (vehicleId: string) => {
    const load = check.loads.find((item) => item.vehicleId === vehicleId)
    const vehicle = parts.find((part) => part.vehicle.id === vehicleId)?.vehicle
    return load && vehicle ? loadProblem(load, vehicle) : null
  }

  /*
   * **Un viaggio senza mezzo non è un viaggio con tappe scoperte.** Finché nessun mezzo è stato
   * scelto — la bozza appena creata, «da assegnare più avanti» — l'intestazione «senza mezzo» non
   * avrebbe niente con cui contrastare, e allarmerebbe su una situazione perfettamente normale.
   * Il raggruppamento serve quando **una parte** delle tappe ha un mezzo e un'altra no.
   *
   * **L'eccezione è il mezzo in sovraccarico**, e nasce da una misura: con le tappe di un viaggio
   * dimostrativo che pesavano più del furgone che le portava, la riverifica lo sapeva e non lo
   * diceva a nessuno — perché con un mezzo solo l'intestazione non compariva. Un carico che non ci
   * sta è la cosa che questa schermata deve saper gridare, quindi lì l'intestazione compare.
   */
  const solo = parts.length === 1 && loose.length === 0 && problemOf(parts[0].vehicle.id) === null
  if (parts.length === 0 || solo) {
    return (
      <StopList
        personal={personal}
        tripId={tripId}
        stops={allStops}
        allStops={allStops}
        selectedId={selectedId}
        onSelect={onSelect}
      />
    )
  }

  return (
    <div className="space-y-3">
      {parts.map((part, index) => {
        const load = check.loads.find((item) => item.vehicleId === part.vehicle.id)
        return (
          <section key={part.vehicle.id} className="space-y-1.5">
            <StopGroupHeader
              personal={personal}
              letter={vehicleLetter(index)}
              vehicle={part.vehicle}
              load={load}
              cost={part.cost}
              problem={problemOf(part.vehicle.id)}
              active={part.stops.some((stop) => stop.id === selectedId)}
            />
            {part.stops.length === 0 ? (
              <p className="pl-8 text-[13px] text-subtle">Nessuna tappa su questo mezzo.</p>
            ) : (
              <StopList
                personal={personal}
                tripId={tripId}
                stops={part.stops}
                allStops={allStops}
                selectedId={selectedId}
                onSelect={onSelect}
              />
            )}
          </section>
        )
      })}

      {loose.length > 0 && (
        <section className="space-y-1.5">
          <p className="pt-1 text-[13px] uppercase tracking-wide text-warn font-medium">
            Senza mezzo ({loose.length})
          </p>
          <StopList
            personal={personal}
            tripId={tripId}
            stops={loose}
            allStops={allStops}
            selectedId={selectedId}
            onSelect={onSelect}
          />
        </section>
      )}
    </div>
  )
}
