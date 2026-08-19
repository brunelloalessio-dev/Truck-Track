import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { EmptyState, TabPanel, Tabs, TabsList, TabTrigger, useConfirm } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useDriver, useSubjectRecords, useSubjectSchedules, useVehicles } from '@/app/data'
import { driverRepo } from '@/db/repositories'
import { showError } from '@/app/errors'
import { MaintenanceRecordList } from '@/features/maintenance/MaintenanceRecordList'
import { MaintenanceScheduleList } from '@/features/maintenance/MaintenanceScheduleList'
import { DriverDetailHeader } from './DriverDetailHeader'
import { DriverFormDialog } from './DriverFormDialog'
import { DriverVehicleList } from './DriverVehicleList'

/**
 * La scheda di una persona: gemella di quella del mezzo, e **l'unica schermata in cui la rubrica si
 * giustifica davanti a chi la usa**. Senza, resterebbe un'anagrafica senza scopo visibile.
 */
export function DriverDetailPage() {
  const { driverId } = useParams()
  const confirm = useConfirm()
  const driver = useDriver(driverId)
  const schedules = useSubjectSchedules('driver', driverId)
  const records = useSubjectRecords('driver', driverId)
  const vehicles = useVehicles(driver?.companyId, { includeArchived: true })
  const [editing, setEditing] = useState(false)

  if (driver === undefined) {
    return (
      <PageContainer>
        <div className="h-40" />
      </PageContainer>
    )
  }

  if (!driver) {
    return (
      <PageContainer>
        <EmptyState
          title="Persona non trovata"
          description="Potrebbe essere stata eliminata dalla rubrica."
        />
      </PageContainer>
    )
  }

  const driven = vehicles.filter((vehicle) => vehicle.driverId === driver.id)

  const archive = async () => {
    const confirmed = await confirm({
      title: `Archiviare "${driver.name}"?`,
      description:
        driven.length > 0
          ? `Le sue scadenze restano consultabili. ${driven.length === 1 ? 'Il mezzo che guida resta' : `I ${driven.length} mezzi che guida restano`} senza autista assegnato.`
          : 'Le sue scadenze restano consultabili e non compaiono più fra le incombenze.',
      confirmLabel: 'Archivia',
      tone: 'danger',
    })
    if (!confirmed) return
    try {
      await driverRepo.archive(driver.id)
      toast.success(`"${driver.name}" archiviata.`)
    } catch (error) {
      showError(error, 'Non è stato possibile archiviare la persona.')
    }
  }

  const unarchive = async () => {
    try {
      await driverRepo.unarchive(driver.id)
      toast.success(`"${driver.name}" ripristinata.`)
    } catch (error) {
      showError(error, 'Non è stato possibile ripristinare la persona.')
    }
  }

  return (
    <PageContainer>
      <DriverDetailHeader
        driver={driver}
        onEdit={() => setEditing(true)}
        onArchive={() => void archive()}
        onUnarchive={() => void unarchive()}
      />

      <Tabs defaultValue="schedules">
        <TabsList>
          <TabTrigger value="schedules">Scadenze ({schedules.length})</TabTrigger>
          <TabTrigger value="records">Registro ({records.length})</TabTrigger>
          <TabTrigger value="vehicles">Mezzi ({driven.length})</TabTrigger>
        </TabsList>
        <TabPanel value="schedules">
          {/* Le scadenze di una persona non sono mai a chilometri: la mappa degli odometri è vuota
              per costruzione, e il modello lo impedisce già in validazione. */}
          <MaintenanceScheduleList schedules={schedules} odometers={new Map()} />
        </TabPanel>
        <TabPanel value="records">
          <MaintenanceRecordList records={records} />
        </TabPanel>
        <TabPanel value="vehicles">
          <DriverVehicleList vehicles={driven} />
        </TabPanel>
      </Tabs>

      <DriverFormDialog
        open={editing}
        onClose={() => setEditing(false)}
        companyId={driver.companyId}
        driver={driver}
      />
    </PageContainer>
  )
}
