import { Gauge, Leaf, Timer } from 'lucide-react'
import { duration, euro, km, kwh, liters, num } from '@/lib/format'
import { RouteLegsSummary } from './RouteLegsSummary'
import { TripVehicleCostRow } from './TripVehicleCostRow'
import { vehicleLetter } from './vehicleLetter'
import type { TripVehicle } from './useTripPlanner'
import type { CostBreakdown } from '@/entities/pricing'

export interface TripSummaryDetailsProps {
  /** Il totale del viaggio: la somma dei mezzi, non il conto di uno di loro. */
  cost: CostBreakdown
  parts: TripVehicle[]
  /** Partenza del viaggio: vedi `RouteLegsSummary`. Assente = niente orari cumulati. */
  startTimeMinutes?: number
  /** Il mezzo di cui si sta guardando il giro sulla mappa — vedi `TripPlannerPage`. */
  focusedVehicleId?: string | null
  /** Il viaggio è di un garage: le voci che non paga non si disegnano. */
  personal?: boolean
  /** In quanti si viaggia, per il costo a testa. Vedi `Trip.people`. */
  people?: number
}

/**
 * Il dettaglio del riepilogo: ciò che si va a cercare, non ciò che si guarda di continuo.
 *
 * Sta dietro la riga di `TripSummaryPanel` perché la misura diceva che qui il problema era
 * verticale: su una finestra alta 720 px, con tre mezzi, il riepilogo aperto occupava **411 px** e
 * all'elenco delle tappe — l'unica area con cui si lavora — ne restavano **86**.
 *
 * **La riga «Totale» non è qui**, ed è la sola cosa tolta rispetto a prima: vive sulla riga che apre
 * questo pannello, quindi si vede anche da chiuso e non compare due volte da aperto.
 *
 * Lo scorrimento proprio non è una rifinitura: senza, su uno schermo basso e con quattro mezzi il
 * dettaglio aperto si riprenderebbe tutta la colonna, cioè esattamente il difetto che questo
 * componente esiste per togliere. Il tetto sta sul pannello che lo contiene ed è **una percentuale
 * della colonna**, non dell'altezza della finestra: con `45vh` il dettaglio aperto lasciava alle
 * tappe 13 px su un telefono da 812 e zero su uno da 667.
 */
export function TripSummaryDetails({
  cost,
  parts,
  startTimeMinutes,
  focusedVehicleId,
  personal,
  people,
}: TripSummaryDetailsProps) {
  /*
   * **Il nome della voce segue le fonti di energia**, e non è cosmesi: su un plug-in il costo
   * comprende litri **e** kilowattora, e chiamarlo «carburante» mostrando solo i litri lascerebbe
   * credere che una parte del conto sia sparita. Le quantità si mostrano entrambe solo quando
   * esistono entrambe: un mezzo a gasolio non deve leggere «0 kWh».
   */
  const hasFuel = cost.fuelLiters > 0
  const hasEnergy = cost.energyKwh > 0
  const quantity = [hasFuel && liters(cost.fuelLiters), hasEnergy && kwh(cost.energyKwh)]
    .filter((part): part is string => typeof part === 'string')
    .join(' + ')

  /*
   * **Su un viaggio personale le due voci spente non si disegnano affatto**, invece di mostrare due
   * zeri. Uno zero qui direbbe «questo viaggio ha un autista che costa niente», che è falso in un
   * modo difficile da smentire: la voce non esiste, e `computeCost` la spegne con `activeItems`.
   * È la stessa disciplina di `actualCostPerKm`, che restituisce `null` invece di zero perché «non
   * lo so» e «non è costato niente» sono due risposte diverse.
   */
  const rows: { label: string; value: string }[] = [
    {
      label: hasEnergy && hasFuel ? 'Carburante ed energia' : hasEnergy ? 'Energia' : 'Carburante',
      value: quantity ? `${euro(cost.fuelCost)} · ${quantity}` : euro(cost.fuelCost),
    },
    { label: 'Usura e manutenzione', value: euro(cost.kmCost) },
    { label: 'Pedaggi stimati', value: euro(cost.tollCost) },
    ...(personal
      ? []
      : [
          { label: 'Autista', value: euro(cost.driverCost) },
          { label: 'Costo fisso', value: euro(cost.fixedCost) },
        ]),
    /*
     * **Il costo a testa si mostra solo in più di uno.** In uno solo ripeterebbe il totale con
     * un'aria di precisione che non ha, e un campo non compilato non vuol dire «sono solo»: vuol
     * dire che la domanda non è stata posta — vedi `Trip.people`.
     */
    ...(personal && people !== undefined && people > 1
      ? [{ label: `A testa, in ${people}`, value: euro(cost.total / people) }]
      : []),
  ]

  /*
   * **Le tratte sono di un mezzo alla volta.** Con un mezzo solo non c'è ambiguità: è quello. Con
   * più di uno, si mostrano solo se un giro è a fuoco — la stessa selezione che sulla mappa
   * evidenzia una traccia e attenua le altre — e non tutti insieme, che qui dentro sarebbe rumore.
   */
  const legsVehicle =
    parts.length === 1 ? parts[0] : parts.find((part) => part.vehicle.id === focusedVehicleId)

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-3.5 pb-3.5 animate-in">
      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="rounded-lg bg-surface border border-border p-2 min-w-0">
          <span className="flex items-center gap-1 text-[12px] text-subtle">
            <Gauge size={10} /> Distanza
          </span>
          <span className="block text-[17px] font-semibold tnum mt-0.5">
            {km(cost.distanceM, 0)}
          </span>
        </div>
        <div className="rounded-lg bg-surface border border-border p-2 min-w-0">
          <span className="flex items-center gap-1 text-[12px] text-subtle">
            <Timer size={10} /> Durata
          </span>
          <span className="block text-[17px] font-semibold tnum mt-0.5">
            {duration(cost.durationS)}
          </span>
        </div>
        <div className="rounded-lg bg-surface border border-border p-2 min-w-0">
          <span className="flex items-center gap-1 text-[12px] text-subtle">
            <Leaf size={10} /> CO₂
          </span>
          <span className="block text-[17px] font-semibold tnum mt-0.5">
            {num(cost.co2Kg, 0)} kg
          </span>
        </div>
      </div>

      {legsVehicle?.route && (
        <div className="mb-3 pb-3 border-b border-border">
          <RouteLegsSummary route={legsVehicle.route} startTimeMinutes={startTimeMinutes} />
        </div>
      )}

      {/*
        **Il dettaglio per mezzo compare solo quando i mezzi sono più di uno**, ed è la casella
        aperta dello Step 08. Con un mezzo solo ripeterebbe il totale riga per riga.
      */}
      {parts.length > 1 && (
        <div className="space-y-1.5 mb-3 pb-3 border-b border-border">
          {parts.map((part, index) => (
            <TripVehicleCostRow key={part.vehicle.id} letter={vehicleLetter(index)} part={part} />
          ))}
        </div>
      )}

      <dl className="space-y-1.5">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-3 text-[14px]">
            <dt className="text-muted">{row.label}</dt>
            <dd className="tnum text-fg shrink-0">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
