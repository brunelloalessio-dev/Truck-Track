import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  TabPanel,
  Tabs,
  TabsList,
  TabTrigger,
  useConfirm,
} from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useCompany, useDepots, useDriver, useSubjectSchedules, useVehicle } from '@/app/data'
import { vehicleRepo } from '@/db/repositories'
import { showError } from '@/app/errors'
import { VehicleDetailHeader } from './VehicleDetailHeader'
import { VehicleFormDialog } from './VehicleFormDialog'
import { VehicleKpiRow } from './VehicleKpiRow'
import { VehicleCostComparison } from './VehicleCostComparison'
import { VehicleConsumptionComparison } from './VehicleConsumptionComparison'
import { VehicleCostBreakdown } from './VehicleCostBreakdown'
import { VehicleFuelTrend } from './VehicleFuelTrend'
import { VehicleNextTrip } from './VehicleNextTrip'
import { VehicleSpecList } from './VehicleSpecList'
import { VehicleTripHistory } from './VehicleTripHistory'
import { VehicleMaintenance } from './VehicleMaintenance'
import { useVehicleStats } from './useVehicleStats'
import { toast } from 'sonner'

/** «1 voci» si legge come un difetto anche quando il numero è giusto. */
function plural(count: number, uno: string, molti: string): string {
  return `${count} ${count === 1 ? uno : molti}`
}

export function VehicleDetailPage() {
  const confirm = useConfirm()
  const { vehicleId } = useParams()
  const navigate = useNavigate()
  const vehicle = useVehicle(vehicleId)
  // La specie del titolare del mezzo: decide che cosa la scheda mostra, non che cosa il mezzo è.
  const company = useCompany(vehicle?.companyId)
  const personal = company?.kind === 'personal'
  const driver = useDriver(vehicle?.driverId)
  // Si conta, non si sceglie: la sede resta visibile anche se nel frattempo è stata archiviata,
  // altrimenti la scheda mostrerebbe «—» per un mezzo che una sede base ce l'ha ancora — [D32].
  const depots = useDepots(vehicle?.companyId, { includeArchived: true })
  const depot = depots.find((d) => d.id === vehicle?.depotId)
  const schedules = useSubjectSchedules('vehicle', vehicleId)
  const stats = useVehicleStats(vehicle ?? undefined)
  const [editing, setEditing] = useState(false)

  if (vehicle === undefined) {
    return (
      <PageContainer>
        <div className="h-40" />
      </PageContainer>
    )
  }

  if (!vehicle) {
    return (
      <PageContainer>
        <EmptyState title="Mezzo non trovato" description="Potrebbe essere stato eliminato." />
      </PageContainer>
    )
  }

  const duplicate = async () => {
    const copy = await vehicleRepo.duplicate(vehicle.id)
    if (copy) navigate(`/fleet/${copy.id}`)
  }

  /**
   * **Si archivia se lo storico lo cita, si cancella soltanto se non lo cita nessuno** —
   * [D26](../../../docs/work-plan/00-decisioni-tecniche.md).
   *
   * La conferma precedente diceva «i viaggi già registrati resteranno, ma senza mezzo associato», e
   * quello che accadeva era peggio: `summarizeTrip` senza il mezzo prende il ramo `emptyCost()`, che
   * è zero su **ogni** campo — distanza e durata comprese. Vendere un camion riscriveva mesi di
   * consuntivo all'indietro mentre la conferma prometteva il contrario.
   */
  const remove = async () => {
    const dependents = await vehicleRepo.dependents(vehicle.id)

    if (dependents.total === 0) {
      const confirmed = await confirm({
        title: `Eliminare "${vehicle.name}"?`,
        description:
          'Nessun viaggio e nessuna voce di registro lo citano: si può togliere davvero.',
        confirmLabel: 'Elimina mezzo',
        tone: 'danger',
      })
      if (!confirmed) return
      try {
        await vehicleRepo.remove(vehicle.id)
        toast.success(`"${vehicle.name}" eliminato.`)
        navigate('/fleet')
      } catch (error) {
        showError(error, 'Non è stato possibile eliminare il mezzo.')
      }
      return
    }

    const confirmed = await confirm({
      title: `Archiviare "${vehicle.name}"?`,
      description: `${plural(dependents.byTable.trips, 'viaggio', 'viaggi')} e ${plural(dependents.byTable.records, 'voce di registro', 'voci di registro')} lo citano. Esce dalla flotta attiva e non si può più assegnare, ma la sua storia e i totali dei mesi passati restano com'erano.`,
      confirmLabel: 'Archivia mezzo',
      tone: 'danger',
    })
    if (!confirmed) return
    try {
      await vehicleRepo.archive(vehicle.id)
      toast.success(`"${vehicle.name}" archiviato.`)
      navigate('/fleet')
    } catch (error) {
      showError(error, 'Non è stato possibile archiviare il mezzo.')
    }
  }

  const unarchive = async () => {
    try {
      await vehicleRepo.unarchive(vehicle.id)
      toast.success(`"${vehicle.name}" torna in flotta.`)
    } catch (error) {
      showError(error, 'Non è stato possibile ripristinare il mezzo.')
    }
  }

  return (
    <PageContainer>
      <VehicleDetailHeader
        vehicle={vehicle}
        driverName={driver?.name}
        onEdit={() => setEditing(true)}
        onDuplicate={() => void duplicate()}
        onDelete={() => void remove()}
        onUnarchive={() => void unarchive()}
      />

      <VehicleKpiRow stats={stats} />

      <VehicleNextTrip vehicle={vehicle} />

      <Tabs defaultValue="specs" className="mt-6">
        <TabsList>
          <TabTrigger value="specs">Scheda tecnica</TabTrigger>
          <TabTrigger value="maintenance">Manutenzione ({schedules.length})</TabTrigger>
          <TabTrigger value="trips">Viaggi ({stats.trips})</TabTrigger>
        </TabsList>
        <TabPanel value="specs">
          <VehicleCostComparison vehicle={vehicle} stats={stats} />
          <VehicleConsumptionComparison vehicle={vehicle} stats={stats} />

          <div className="grid gap-4 desktop:grid-cols-2 mb-4">
            <Card>
              <CardHeader title="Carburante per mese" subtitle="Ultimi otto mesi" />
              <CardBody>
                <VehicleFuelTrend history={stats.history} />
              </CardBody>
            </Card>
            <Card>
              <CardHeader
                title="Ripartizione del costo"
                subtitle="Carburante, extra al km, pedaggi, autista"
              />
              <CardBody>
                <VehicleCostBreakdown stats={stats} />
              </CardBody>
            </Card>
          </div>

          <VehicleSpecList
            vehicle={vehicle}
            driverName={driver?.name}
            depotName={depot?.name}
            personal={personal}
          />
        </TabPanel>
        <TabPanel value="maintenance">
          <VehicleMaintenance vehicle={vehicle} />
        </TabPanel>
        <TabPanel value="trips">
          <VehicleTripHistory history={stats.history} />
        </TabPanel>
      </Tabs>

      <VehicleFormDialog
        open={editing}
        onClose={() => setEditing(false)}
        companyId={vehicle.companyId}
        vehicle={vehicle}
      />
    </PageContainer>
  )
}
