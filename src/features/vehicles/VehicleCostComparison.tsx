import { Card, CardBody, CardHeader } from '@/components/ui'
import { useSubjectRecords } from '@/app/data'
import { actualCostPerKm } from '@/services/maintenanceCosts'
import { dateShort, euro, num } from '@/lib/format'
import type { Vehicle } from '@/entities/types'
import type { VehicleStats } from './useVehicleStats'

export interface VehicleCostComparisonProps {
  vehicle: Vehicle
  stats: VehicleStats
}

/**
 * Il costo di usura **dichiarato** accanto a quello **speso davvero**.
 *
 * **È un confronto, e resta un confronto** — decisione del committente,
 * [D33](../../../docs/work-plan/00-decisioni-tecniche.md). Nel calcolo dei costi entra solo il
 * numero scritto a mano: qui si vede se somiglia alla realtà, e chi trova uno scarto decide se
 * correggerlo. Sostituirlo automaticamente farebbe risultare **più economico** il mezzo di cui
 * qualcuno si è dimenticato di registrare le spese, che è un errore travestito da precisione.
 *
 * Il periodo e le voci si mostrano accanto al numero perché senza non si può giudicare: entrano
 * **tutte** le spese intestate al mezzo, comprese assicurazione, bollo e revisione, che corrono col
 * calendario anche quando il mezzo sta fermo.
 */
export function VehicleCostComparison({ vehicle, stats }: VehicleCostComparisonProps) {
  const records = useSubjectRecords('vehicle', vehicle.id)
  const actual = actualCostPerKm(records, vehicle.id, stats.history)
  const declared = vehicle.costPerKmExtra

  return (
    <Card className="mb-4">
      <CardHeader
        title="Usura: dichiarata e reale"
        subtitle="Il calcolo usa il valore dichiarato; quello reale viene dal registro"
      />
      <CardBody>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-border bg-surface-2/40 p-3">
            <span className="block text-[13px] text-subtle">Dichiarata sul mezzo</span>
            <span className="block text-[28px] font-semibold tnum leading-tight mt-1">
              {num(declared, 2)}
              <span className="text-[15px] font-medium text-muted ml-1">€/km</span>
            </span>
            <span className="block text-[13px] text-subtle mt-1">
              È il valore che entra nei costi
            </span>
          </div>

          <div className="rounded-xl border border-border bg-surface-2/40 p-3">
            <span className="block text-[13px] text-subtle">Dal registro</span>
            <span className="block text-[28px] font-semibold tnum leading-tight mt-1">
              {actual.costPerKm === null ? (
                '—'
              ) : (
                <>
                  {num(actual.costPerKm, 2)}
                  <span className="text-[15px] font-medium text-muted ml-1">€/km</span>
                </>
              )}
            </span>
            <span className="block text-[13px] text-subtle mt-1">
              {actual.costPerKm === null
                ? describeGap(actual.km, actual.records)
                : `${actual.records} ${actual.records === 1 ? 'voce' : 'voci'} · ${euro(actual.amount, true)} su ${num(actual.km, 0)} km`}
            </span>
          </div>
        </div>

        {actual.from && actual.to && (
          <p className="text-[13px] text-subtle mt-3">
            Periodo considerato: dal {dateShort(actual.from)} al {dateShort(actual.to)}, cioè dal
            primo all'ultimo viaggio registrato per questo mezzo.
          </p>
        )}
      </CardBody>
    </Card>
  )
}

/** Perché il numero non c'è. Un «—» senza spiegazione si legge come «zero», che è un'altra cosa. */
function describeGap(km: number, records: number): string {
  if (km <= 0) return 'Nessun viaggio registrato per questo mezzo'
  if (records === 0) return 'Nessuna spesa con un importo nel periodo dei viaggi'
  return 'Non calcolabile'
}
