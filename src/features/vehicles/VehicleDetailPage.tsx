import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { EmptyState, TabPanel, TabTrigger, Tabs, TabsList } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useVehicle } from '@/app/data'
import { vehicleRepo } from '@/db/repositories'
import { VehicleDetailHeader } from './VehicleDetailHeader'
import { VehicleFormDialog } from './VehicleFormDialog'
import { VehicleKpiRow } from './VehicleKpiRow'
import { VehicleSpecList } from './VehicleSpecList'
import { VehicleTripHistory } from './VehicleTripHistory'
import { useVehicleStats } from './useVehicleStats'

export function VehicleDetailPage() {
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
    const confirmed = window.confirm(
      `Eliminare "${vehicle.name}"? I viaggi già registrati resteranno, ma senza mezzo associato.`,
    )
    if (!confirmed) return
    await vehicleRepo.remove(vehicle.id)
    navigate('/fleet')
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
