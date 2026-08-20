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
 * Il consumo **dichiarato** sul mezzo accanto a quello con cui i suoi viaggi sono stati valorizzati.
 *
 * È la gemella di `VehicleCostComparison`, ma su un'altra grandezza: quella guarda l'usura in
 * €/km, questa il consumo in km/l. Restano due schede separate perché rispondono a domande
 * diverse — un mezzo può costare esattamente quanto dichiarato in usura e succhiare molto più
 * carburante di quanto il catalogo prometta, o viceversa.
 *
 * **Senza un consumo reale inserito non c'è niente da confrontare, e va detto invece che nascosto.**
 * I litri «effettivi» escono da `computeCost`, che li ricava dal consumo del mezzo: finché
 * `actualConsumptionKmPerL` è vuoto quel consumo **è** il dichiarato, quindi lo scarto risulta
 * sempre zero e il riquadro mostrerebbe una conferma che nessuno ha verificato. Da quando il campo
 * esiste, `energyUse` gli dà la precedenza — ed è solo allora che i due numeri dicono due cose.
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

  if (vehicle.actualConsumptionKmPerL === undefined) {
    return (
      <Card className="mb-4">
        <CardHeader
          title="Consumo: dichiarato e reale"
          subtitle="Manca il consumo reale: finché non c'è, non esiste un secondo numero da mettere accanto"
        />
        <CardBody>
          <p className="text-[15px] text-muted leading-relaxed">
            I litri dei viaggi registrati si ricavano dal consumo dichiarato del mezzo —{' '}
            {num(vehicle.consumptionKmPerL, 1)} km/l — quindi il confronto tornerebbe pari per
            costruzione, e uno scarto dello 0% sembrerebbe una conferma. Il consumo reale si scrive
            nei dati tecnici del mezzo: da quel momento entra nei costi al posto del dichiarato, e
            questo riquadro dice di quanto i due si scostano.
          </p>
        </CardBody>
      </Card>
    )
  }

  /*
   * Il numero «reale» arriva dagli stessi viaggi che finiscono nei report, non dal campo del mezzo,
   * e su un plug-in i due non coincidono: `energyUse` conta i litri sui soli chilometri termici,
   * mentre qui si divide per i chilometri **totali**, corrente compresa. Il confronto resta quello
   * fra ciò che il costruttore promette e ciò che i costi hanno usato davvero.
   */
  const anomaly = consumptionAnomaly(vehicle.consumptionKmPerL, stats.fuelLiters, stats.km)

  return (
    <Card className="mb-4">
      <CardHeader
        title="Consumo: dichiarato e reale"
        subtitle="Il calcolo dei costi usa il consumo reale; il dichiarato resta il termine di paragone"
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
            <span className="block text-[13px] text-subtle mt-1">Il dato del costruttore</span>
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
