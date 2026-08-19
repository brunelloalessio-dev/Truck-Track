import { Badge, Card, CardBody, CardHeader } from '@/components/ui'
import { consumptionAnomaly } from '@/services/consumptionAnomaly'
import { num } from '@/lib/format'
import type { Vehicle } from '@/entities/types'
import type { VehicleStats } from './useVehicleStats'

export interface VehicleConsumptionComparisonProps {
  vehicle: Vehicle
  stats: VehicleStats
}

/**
 * Il consumo **dichiarato** sul mezzo accanto a quello che i viaggi registrati raccontano davvero.
 *
 * È la gemella di `VehicleCostComparison`, ma su un'altra grandezza: quella guarda l'usura in
 * €/km, questa il consumo in km/l. Restano due schede separate perché rispondono a domande
 * diverse — un mezzo può costare esattamente quanto dichiarato in usura e succhiare molto più
 * carburante di quanto il catalogo prometta, o viceversa.
 *
 * Come sull'usura, **resta un confronto**: nel calcolo dei costi entra solo il valore dichiarato a
 * mano, e uno scostamento oltre soglia — [D33](../../docs/work-plan/00-decisioni-tecniche.md) —
 * segnala che vale la pena controllarlo, non lo corregge da solo.
 */
export function VehicleConsumptionComparison({
  vehicle,
  stats,
}: VehicleConsumptionComparisonProps) {
  // Un mezzo elettrico non brucia litri: il confronto non avrebbe un termine di paragone, ed è lo
  // stesso motivo per cui il form non gli chiede nemmeno il campo.
  if (vehicle.powertrain === 'electric') {
    return (
      <Card className="mb-4">
        <CardHeader
          title="Consumo: dichiarato e reale"
          subtitle="Non applicabile: il mezzo non brucia carburante"
        />
      </Card>
    )
  }

  const anomaly = consumptionAnomaly(vehicle.consumptionKmPerL, stats.fuelLiters, stats.km)

  return (
    <Card className="mb-4">
      <CardHeader
        title="Consumo: dichiarato e reale"
        subtitle="Il calcolo dei costi usa il valore dichiarato; quello reale viene dai viaggi registrati"
        action={anomaly.anomalous ? <Badge tone="warn">Scostamento oltre soglia</Badge> : undefined}
      />
      <CardBody>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-border bg-surface-2/40 p-3">
            <span className="block text-[13px] text-subtle">Dichiarato sul mezzo</span>
            <span className="block text-[28px] font-semibold tnum leading-tight mt-1">
              {num(vehicle.consumptionKmPerL, 1)}
              <span className="text-[15px] font-medium text-muted ml-1">km/l</span>
            </span>
            <span className="block text-[13px] text-subtle mt-1">
              È il valore che entra nei costi
            </span>
          </div>

          <div className="rounded-xl border border-border bg-surface-2/40 p-3">
            <span className="block text-[13px] text-subtle">Dai viaggi registrati</span>
            <span className="block text-[28px] font-semibold tnum leading-tight mt-1">
              {anomaly.actualKmPerL === null ? (
                '—'
              ) : (
                <>
                  {num(anomaly.actualKmPerL, 1)}
                  <span className="text-[15px] font-medium text-muted ml-1">km/l</span>
                </>
              )}
            </span>
            <span className="block text-[13px] text-subtle mt-1">
              {describeGap(anomaly.actualKmPerL, anomaly.deltaPercent)}
            </span>
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

/** Perché il numero non c'è, o che cosa dice lo scostamento quando invece c'è. */
function describeGap(actualKmPerL: number | null, deltaPercent: number | null): string {
  if (actualKmPerL === null || deltaPercent === null) {
    return 'Nessun viaggio con carburante calcolato per questo mezzo'
  }
  if (Math.round(deltaPercent) === 0) return 'Coincide con il dichiarato'
  const rounded = num(Math.abs(deltaPercent), 0)
  return deltaPercent > 0
    ? `Il dichiarato è più ottimistico del reale del ${rounded}%`
    : `Il dichiarato è più prudente del reale del ${rounded}%`
}
