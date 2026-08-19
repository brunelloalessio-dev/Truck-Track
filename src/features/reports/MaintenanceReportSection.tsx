import { useMemo } from 'react'
import { Wrench } from 'lucide-react'
import {
  useActiveCompanyId,
  useCompanyRoutes,
  useMaintenanceRecords,
  useMaintenanceSchedules,
  useTrips,
  useVehicles,
} from '@/app/data'
import { Card, CardBody, CardHeader, EmptyState } from '@/components/ui'
import { euro } from '@/lib/format'
import {
  maintenanceCostPerKmByVehicle,
  maintenanceSpendByMonth,
  maintenanceSpendByType,
  maintenanceSpendByVehicle,
  scheduleVsActual,
  unattributedMaintenanceSpend,
} from '@/services/maintenanceReports'
import type { VehicleTripDistance } from '@/services/maintenanceCosts'
import type { ID, Trip, VehicleRoute } from '@/entities/types'
import { MaintenanceCostPerKmTable } from './MaintenanceCostPerKmTable'
import { MaintenanceForecastVsActualTable } from './MaintenanceForecastVsActualTable'
import { MaintenanceSpendByMonthChart } from './MaintenanceSpendByMonthChart'
import { MaintenanceSpendByTypeChart } from './MaintenanceSpendByTypeChart'
import { MaintenanceSpendByVehicleTable } from './MaintenanceSpendByVehicleTable'

/**
 * Sezione 17B — i report della manutenzione. Autosufficiente: legge tutto dagli hook di
 * `@/app/data`, non prende props, e chi la usa la monta e basta.
 *
 * **Gli archiviati restano dentro** (`includeArchived: true`), a differenza dei menu di scelta —
 * D26/D32: un mezzo venduto a marzo ha speso soldi veri fino a marzo, e un report che lo
 * nascondesse mentirebbe sul totale.
 */
export function MaintenanceReportSection() {
  const companyId = useActiveCompanyId()
  const vehicles = useVehicles(companyId, { includeArchived: true })
  const records = useMaintenanceRecords(companyId)
  const schedules = useMaintenanceSchedules(companyId)
  const trips = useTrips(companyId)
  const routes = useCompanyRoutes(companyId)

  const tripsByVehicleId = useMemo(() => buildTripsByVehicleId(trips, routes), [trips, routes])

  const byVehicle = useMemo(() => maintenanceSpendByVehicle(records, vehicles), [records, vehicles])
  const byType = useMemo(() => maintenanceSpendByType(records), [records])
  const byMonth = useMemo(() => maintenanceSpendByMonth(records), [records])
  const costPerKm = useMemo(
    () => maintenanceCostPerKmByVehicle(vehicles, records, tripsByVehicleId),
    [vehicles, records, tripsByVehicleId],
  )
  const forecast = useMemo(() => scheduleVsActual(records, schedules), [records, schedules])
  const unattributed = useMemo(() => unattributedMaintenanceSpend(records), [records])

  if (records.length === 0) {
    return (
      <Card>
        <CardBody>
          <EmptyState
            icon={<Wrench size={20} />}
            title="Ancora nessuna voce di manutenzione"
            description="I report compaiono man mano che il registro si riempie di tagliandi, riparazioni e rinnovi."
          />
        </CardBody>
      </Card>
    )
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h2 className="text-[19px] font-semibold text-fg tracking-tight">Manutenzione</h2>
        {unattributed.count > 0 && (
          <p className="text-[13px] text-subtle text-right">
            Spesa non attribuibile a un mezzo (persone e azienda):{' '}
            <span className="tnum font-medium text-muted">{euro(unattributed.amount, true)}</span>{' '}
            su {unattributed.count} {unattributed.count === 1 ? 'voce' : 'voci'} — esclusa dai
            totali per mezzo qui sotto
          </p>
        )}
      </div>

      <div className="grid gap-4 desktop:grid-cols-2">
        <Card>
          <CardHeader title="Spesa per mezzo" subtitle="Solo le voci intestate a un mezzo" />
          <CardBody>
            <MaintenanceSpendByVehicleTable rows={byVehicle} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Spesa per tipo di voce" subtitle="Mezzi, persone e azienda insieme" />
          <CardBody>
            <MaintenanceSpendByTypeChart rows={byType} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Spesa per mese" subtitle="Sulle date registrate, non su oggi" />
          <CardBody>
            <MaintenanceSpendByMonthChart rows={byMonth} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Usura al chilometro" subtitle="€/km di manutenzione, per mezzo" />
          <CardBody>
            <MaintenanceCostPerKmTable rows={costPerKm} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Previsto e speso"
            subtitle="Le scadenze chiuse, confrontate con la spesa reale"
          />
          <CardBody>
            <MaintenanceForecastVsActualTable rows={forecast} />
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

/**
 * I viaggi di ogni mezzo, ridotti a data e chilometri: l'ingrediente che `actualCostPerKm` chiede.
 *
 * La data di un `VehicleRoute` non è un suo campo: si legge dal `Trip` con lo stesso `tripId`. Un
 * percorso il cui viaggio non si trova più (mai dovrebbe capitare, ma un `Repository` non lo
 * garantisce a chi legge) si esclude invece di entrare con una data inventata.
 */
function buildTripsByVehicleId(
  trips: readonly Trip[],
  routes: readonly VehicleRoute[],
): Map<ID, VehicleTripDistance[]> {
  const dateByTripId = new Map(trips.map((trip) => [trip.id, trip.date]))
  const map = new Map<ID, VehicleTripDistance[]>()

  for (const route of routes) {
    const date = dateByTripId.get(route.tripId)
    if (date === undefined) continue
    const list = map.get(route.vehicleId) ?? []
    list.push({ date, km: route.distanceM / 1000 })
    map.set(route.vehicleId, list)
  }

  return map
}
