import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { EmptyState, TabPanel, Tabs, TabsList, TabTrigger, useConfirm } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useVehicle } from '@/app/data'
import { vehicleRepo } from '@/db/repositories'
import { VehicleDetailHeader } from './VehicleDetailHeader'
import { VehicleFormDialog } from './VehicleFormDialog'
import { VehicleKpiRow } from './VehicleKpiRow'
import { VehicleSpecList } from './VehicleSpecList'
import { VehicleTripHistory } from './VehicleTripHistory'
import { useVehicleStats } from './useVehicleStats'
import { toast } from 'sonner'

export function VehicleDetailPage() {
  const confirm = useConfirm()
  const { vehicleId } = useParams()
  const navigate = useNavigate()
  const vehicle = useVehicle(vehicleId)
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

  const remove = async () => {
    const confirmed = await confirm({
      title: `Eliminare "${vehicle.name}"?`,
      description: 'I viaggi già registrati resteranno, ma senza mezzo associato.',
      confirmLabel: 'Elimina mezzo',
      tone: 'danger',
    })
    if (!confirmed) return
    try {
      await vehicleRepo.remove(vehicle.id)
      toast.success(`"${vehicle.name}" eliminato.`)
      navigate('/fleet')
    } catch {
      toast.error('Non è stato possibile eliminare il mezzo.')
    }
  }

  return (
    <PageContainer>
      <VehicleDetailHeader
        vehicle={vehicle}
        onEdit={() => setEditing(true)}
        onDuplicate={() => void duplicate()}
        onDelete={() => void remove()}
      />

      <VehicleKpiRow stats={stats} />

      <Tabs defaultValue="specs" className="mt-6">
        <TabsList>
          <TabTrigger value="specs">Scheda tecnica</TabTrigger>
          <TabTrigger value="trips">Viaggi ({stats.trips})</TabTrigger>
        </TabsList>
        <TabPanel value="specs">
          <VehicleSpecList vehicle={vehicle} />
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
