import { useMemo } from 'react'
import { Check } from 'lucide-react'
import { Badge, Dialog, EmptyState } from '@/components/ui'
import { compareVehicles } from '@/services/vehicleComparison'
import { vehicleType } from '@/entities/vehicleTypes'
import { cn } from '@/lib/cn'
import { duration, euro, km, kwh, liters, num } from '@/lib/format'
import type { ActiveCostItems, CompanySettings, FuelPrice } from '@/entities/pricing'
import type { IsoDate, Vehicle } from '@/entities/types'

export interface VehicleComparisonDialogProps {
  open: boolean
  onClose: () => void
  /** I mezzi del garage fra cui scegliere. Gli archiviati non ci sono: qui si sceglie. */
  vehicles: Vehicle[]
  rates: CompanySettings
  fuelPrices: readonly FuelPrice[]
  activeItems: ActiveCostItems
  date: IsoDate
  /** L'itinerario **già calcolato**: distanza e durata non cambiano da mezzo a mezzo. */
  distanceM: number
  durationS: number
  serviceMinutes: number
  /** In quanti si viaggia. Assente = non dichiarato, e il costo a testa non si mostra. */
  people?: number
  /** Il mezzo con cui il viaggio è pianificato adesso, per dire «questo è quello scelto». */
  currentVehicleId?: string
  /** Il percorso è una stima in linea d'aria: allora lo sono anche tutti i numeri qui dentro. */
  estimated: boolean
}

/**
 * «Con quale mezzo mi conviene fare questo viaggio»: il prospetto affiancato di tutti i mezzi del
 * garage sullo **stesso** itinerario.
 *
 * **È una finestra e non un terzo pannello del pianificatore, ed è una misura e non un gusto.** La
 * colonna delle tappe è larga 380 px e la sua altezza è già contesa fra elenco e riepilogo — su una
 * finestra da 720 px il riepilogo aperto lasciava alle tappe 86 px
 * ([D35](../../../docs/work-plan/00-decisioni-tecniche.md)). Un prospetto **affiancato** vuole
 * larghezza: qui ne ha, e su un telefono la finestra è a tutto schermo.
 *
 * **Il più conveniente si distingue per peso e forma, non per colore** — [D12] e S4: il colore
 * comunica uno stato, e «costa meno» non è uno stato del mezzo. Un segno di spunta, il peso del
 * carattere e una riga in evidenza dicono la stessa cosa senza consumare l'unico canale che deve
 * restare disponibile per gli avvisi.
 *
 * **E dice di quanto**: «12,40 € in più» distingue un margine di due euro da uno di duecento, che è
 * ciò che una classifica da sola non fa.
 */
export function VehicleComparisonDialog({
  open,
  onClose,
  vehicles,
  rates,
  fuelPrices,
  activeItems,
  date,
  distanceM,
  durationS,
  serviceMinutes,
  people,
  currentVehicleId,
  estimated,
}: VehicleComparisonDialogProps) {
  const rows = useMemo(
    () =>
      compareVehicles({
        vehicles,
        rates,
        fuelPrices,
        activeItems,
        date,
        distanceM,
        durationS,
        serviceMinutes,
        people,
      }),
    [vehicles, rates, fuelPrices, activeItems, date, distanceM, durationS, serviceMinutes, people],
  )

  /** Più di un vincitore vuol dire pari merito: due mezzi uguali costano uguale. */
  const tied = rows.filter((row) => row.cheapest).length > 1
  const showPerPerson = people !== undefined && people > 1

  return (
    <Dialog
      open={open}
      onClose={onClose}
      wide
      title="Con quale mezzo conviene"
      description={
        distanceM > 0
          ? `Lo stesso itinerario — ${km(distanceM)} — con ciascuno dei tuoi mezzi.`
          : 'Serve prima un itinerario da confrontare.'
      }
    >
      {distanceM <= 0 ? (
        /*
         * **Il comparatore non calcola l'itinerario, lo riceve**, ed è il vincolo che rende questo
         * stato vuoto necessario invece di scomodo: la distanza non cambia da mezzo a mezzo — sono
         * tutti mezzi da patente B, stesso profilo stradale — quindi si calcola **una volta sola**,
         * dal pianificatore, e qui si valorizza N volte. Chiamare il servizio di percorso per ogni
         * mezzo brucerebbe N volte la quota per N risposte identiche.
         */
        <EmptyState
          title="Nessun percorso da confrontare"
          description="Aggiungi le tappe e calcola il percorso: il confronto usa quello, senza rifarlo per ogni mezzo."
        />
      ) : vehicles.length === 0 ? (
        <EmptyState
          title="Nessun mezzo nel garage"
          description="Aggiungi almeno un mezzo da «I tuoi mezzi» per poterli confrontare."
        />
      ) : (
        <div className="space-y-3">
          {estimated && (
            <p className="text-[13px] text-muted leading-relaxed">
              Il percorso è una <span className="font-medium">stima in linea d&apos;aria</span>:
              tutti i numeri qui sotto lo sono di conseguenza. Il confronto fra i mezzi resta valido
              — sbagliano tutti nello stesso verso — ma i valori assoluti no.
            </p>
          )}

          {/* Sette colonne non ci stanno in 375 px: la tabella scorre **dentro** il proprio
              contenitore invece di trascinarsi dietro la pagina. */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse">
              <thead>
                <tr className="border-b border-border text-[13px] text-subtle text-left">
                  <th className="font-medium py-1.5 pe-3">Mezzo</th>
                  <th className="font-medium py-1.5 pe-3 text-right">Totale</th>
                  {showPerPerson && <th className="font-medium py-1.5 pe-3 text-right">A testa</th>}
                  <th className="font-medium py-1.5 pe-3 text-right">€/km</th>
                  <th className="font-medium py-1.5 pe-3 text-right">Energia</th>
                  <th className="font-medium py-1.5 pe-3 text-right">Durata</th>
                  <th className="font-medium py-1.5 pe-3 text-right">CO₂</th>
                  <th className="font-medium py-1.5 text-right">Differenza</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.vehicle.id}
                    className={cn(
                      'border-b border-border/60 text-[14px]',
                      row.cheapest && 'bg-surface-2',
                    )}
                  >
                    <td className="py-2 pe-3">
                      <span
                        className={cn(
                          'flex items-center gap-1.5 min-w-0',
                          row.cheapest && 'font-semibold',
                        )}
                      >
                        {row.cheapest && <Check size={14} className="shrink-0" aria-hidden />}
                        <span className="truncate">{row.vehicle.name}</span>
                      </span>
                      <span className="block text-[13px] text-subtle truncate">
                        {vehicleType(row.vehicle.typeId).short}
                        {row.vehicle.id === currentVehicleId ? ' · scelto ora' : ''}
                      </span>
                    </td>
                    <td
                      className={cn('py-2 pe-3 text-right tnum', row.cheapest && 'font-semibold')}
                    >
                      {euro(row.cost.total)}
                    </td>
                    {showPerPerson && (
                      <td className="py-2 pe-3 text-right tnum">
                        {row.costPerPerson === null ? '—' : euro(row.costPerPerson)}
                      </td>
                    )}
                    {/* `num(_, 2)` e non `euro()`: l'unità sta nell'intestazione della colonna,
                        come in `VehicleCostComparison` e nella tabella del €/km di manutenzione.
                        Ripetere il simbolo in ogni cella allunga la riga senza dire niente. */}
                    <td className="py-2 pe-3 text-right tnum text-muted">
                      {row.costPerKm === null ? '—' : num(row.costPerKm, 2)}
                    </td>
                    {/* Litri **e** kWh, perché un plug-in ha tutti e due e un elettrico nessun
                        litro: sommarli sarebbe un litro sommato a un kilowattora. */}
                    <td className="py-2 pe-3 text-right tnum text-muted whitespace-nowrap">
                      {row.cost.fuelLiters > 0 ? liters(row.cost.fuelLiters) : ''}
                      {row.cost.fuelLiters > 0 && row.cost.energyKwh > 0 ? ' + ' : ''}
                      {row.cost.energyKwh > 0 ? kwh(row.cost.energyKwh) : ''}
                      {row.cost.fuelLiters === 0 && row.cost.energyKwh === 0 ? '—' : ''}
                    </td>
                    <td className="py-2 pe-3 text-right tnum text-muted">
                      {duration(row.cost.durationS)}
                    </td>
                    <td className="py-2 pe-3 text-right tnum text-muted">
                      {row.cost.co2Kg > 0 ? `${num(row.cost.co2Kg, 1)} kg` : '—'}
                    </td>
                    <td className="py-2 text-right">
                      {row.cheapest ? (
                        <Badge tone="primary">
                          {tied ? 'a pari merito' : 'il più conveniente'}
                        </Badge>
                      ) : (
                        <span className="tnum text-[14px]">+{euro(row.extraCost)}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[13px] text-subtle leading-relaxed">
            Un viaggio personale non paga il costo fisso di missione né chi guida: il confronto è su
            energia, usura al chilometro e pedaggi. Il carburante è al prezzo del giorno del
            viaggio.
          </p>
        </div>
      )}
    </Dialog>
  )
}
