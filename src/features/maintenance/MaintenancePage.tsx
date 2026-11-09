import { useId, useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import {
  Button,
  PageHeader,
  TabPanel,
  Tabs,
  TabsList,
  TabTrigger,
  useConfirm,
} from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { maintenanceRecordRepo, maintenanceScheduleRepo } from '@/db/repositories'
import { maintenanceTypeLabel } from '@/entities/maintenanceTypes'
import { showError } from '@/app/errors'
import { SetupGapNote } from '@/features/onboarding/SetupGapNote'
import { gatedBySetup } from '@/features/onboarding/setupGaps'
import { CompleteScheduleDialog } from './CompleteScheduleDialog'
import { MaintenanceFilters } from './MaintenanceFilters'
import { MaintenanceRecordDialog } from './MaintenanceRecordDialog'
import { MaintenanceRecordList } from './MaintenanceRecordList'
import { MaintenanceScheduleDialog } from './MaintenanceScheduleDialog'
import { MaintenanceScheduleList } from './MaintenanceScheduleList'
import { useMaintenanceFilters } from './useMaintenanceFilters'
import { useMaintenanceView } from './useMaintenanceView'
import type { MaintenanceRecord, MaintenanceSchedule } from '@/entities/maintenance'

/**
 * La zona manutenzione: **un elenco solo**, che mescola mezzi, persone e azienda.
 *
 * Tre elenchi separati sarebbero stati la strada facile e la risposta sbagliata: il criterio di
 * [D25] dice che entra «ciò che condiziona la possibilità di far circolare», e sotto quel criterio
 * una revisione scaduta e una patente scaduta fermano il mezzo allo stesso modo. Separarle
 * costringerebbe a guardare in tre posti la stessa domanda.
 */
export function MaintenancePage() {
  const confirm = useConfirm()
  const noteId = useId()
  const { filters, update, reset, active } = useMaintenanceFilters()
  const view = useMaintenanceView(filters)

  const [recordDialog, setRecordDialog] = useState<{ open: boolean; record?: MaintenanceRecord }>({
    open: false,
  })
  const [scheduleDialog, setScheduleDialog] = useState<{
    open: boolean
    schedule?: MaintenanceSchedule
  }>({ open: false })
  const [completing, setCompleting] = useState<MaintenanceSchedule | undefined>()

  const removeRecord = async (record: MaintenanceRecord) => {
    const confirmed = await confirm({
      title: `Eliminare "${maintenanceTypeLabel(record.typeId)}"?`,
      description: 'La voce sparisce dal registro e dai totali. Non è reversibile.',
      confirmLabel: 'Elimina',
      tone: 'danger',
    })
    if (!confirmed) return
    try {
      await maintenanceRecordRepo.remove(record.id)
      toast.success('Voce eliminata.')
    } catch (error) {
      showError(error, 'Non è stato possibile eliminare la voce.')
    }
  }

  const removeSchedule = async (schedule: MaintenanceSchedule) => {
    const confirmed = await confirm({
      title: `Eliminare la scadenza "${maintenanceTypeLabel(schedule.typeId)}"?`,
      description: 'Le voci di registro già collegate restano dove sono.',
      confirmLabel: 'Elimina',
      tone: 'danger',
    })
    if (!confirmed) return
    try {
      await maintenanceScheduleRepo.remove(schedule.id)
      toast.success('Scadenza eliminata.')
    } catch (error) {
      showError(error, 'Non è stato possibile eliminare la scadenza.')
    }
  }

  const counted = (visible: number, total: number) =>
    visible === total ? `${total}` : `${visible} di ${total}`

  return (
    <PageContainer>
      <PageHeader
        title="Manutenzioni"
        subtitle="Quello che è successo, e quello che deve succedere"
        actions={
          <>
            <Button
              onClick={() => setScheduleDialog({ open: true })}
              {...gatedBySetup(!view.companyId, noteId)}
            >
              <Plus size={16} /> Scadenza
            </Button>
            <Button
              variant="primary"
              onClick={() => setRecordDialog({ open: true })}
              {...gatedBySetup(!view.companyId, noteId)}
            >
              <Plus size={16} /> Voce
            </Button>
          </>
        }
      />

      {/* Senza titolare i due pulsanti sono spenti, e la riga dice perché: debito 8, D40. */}
      <SetupGapNote id={noteId} needs={['company']} className="mb-4" />

      <MaintenanceFilters
        filters={filters}
        onChange={update}
        onReset={reset}
        active={active}
        vehicles={view.vehicles}
        drivers={view.drivers}
      />

      {/* Le schede sono pilotate dall'indirizzo e non da uno stato locale: anche «quale vista»
          fa parte del collegamento che si manda a qualcuno. */}
      <Tabs
        defaultValue="schedules"
        value={filters.tab}
        onValueChange={(tab) => update({ tab: tab as typeof filters.tab })}
      >
        <TabsList>
          <TabTrigger value="schedules">
            Scadenze ({counted(view.schedules.length, view.totalSchedules)})
          </TabTrigger>
          <TabTrigger value="records">
            Registro ({counted(view.records.length, view.totalRecords)})
          </TabTrigger>
        </TabsList>

        <TabPanel value="schedules">
          <MaintenanceScheduleList
            schedules={view.schedules}
            odometers={view.odometers}
            subjects={view.subjects}
            onEdit={(schedule) => setScheduleDialog({ open: true, schedule })}
            onComplete={setCompleting}
            onRemove={(schedule) => void removeSchedule(schedule)}
          />
        </TabPanel>

        <TabPanel value="records">
          <MaintenanceRecordList
            records={view.records}
            subjects={view.subjects}
            onEdit={(record) => setRecordDialog({ open: true, record })}
            onRemove={(record) => void removeRecord(record)}
          />
        </TabPanel>
      </Tabs>

      {view.companyId && (
        <>
          <MaintenanceRecordDialog
            open={recordDialog.open}
            onClose={() => setRecordDialog({ open: false })}
            companyId={view.companyId}
            vehicles={view.vehicles}
            drivers={view.drivers}
            company={view.company ?? undefined}
            record={recordDialog.record}
          />
          <MaintenanceScheduleDialog
            open={scheduleDialog.open}
            onClose={() => setScheduleDialog({ open: false })}
            companyId={view.companyId}
            vehicles={view.vehicles}
            drivers={view.drivers}
            company={view.company ?? undefined}
            schedule={scheduleDialog.schedule}
          />
        </>
      )}

      <CompleteScheduleDialog
        open={completing !== undefined}
        onClose={() => setCompleting(undefined)}
        schedule={completing}
        currentOdometerKm={
          completing?.subjectKind === 'vehicle'
            ? view.odometers.get(completing.subjectId)
            : undefined
        }
      />
    </PageContainer>
  )
}
