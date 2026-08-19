import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui'
import { useActiveCompany, useDrivers, useSubjectRecords, useSubjectSchedules } from '@/app/data'
import { CompleteScheduleDialog } from '@/features/maintenance/CompleteScheduleDialog'
import { MaintenanceRecordDialog } from '@/features/maintenance/MaintenanceRecordDialog'
import { MaintenanceRecordList } from '@/features/maintenance/MaintenanceRecordList'
import { MaintenanceScheduleDialog } from '@/features/maintenance/MaintenanceScheduleDialog'
import { MaintenanceScheduleList } from '@/features/maintenance/MaintenanceScheduleList'
import { euro } from '@/lib/format'
import type { MaintenanceSchedule } from '@/entities/maintenance'
import type { Vehicle } from '@/entities/types'

/**
 * La storia di manutenzione di un mezzo, dentro la sua scheda.
 *
 * **L'intestatario qui non si sceglie ed è per questo che non si mostra**: è il mezzo di cui si sta
 * guardando la scheda, e ripeterlo su ogni riga sarebbe rumore. È il motivo per cui gli elenchi
 * accettano `subjects` come opzionale.
 */
export function VehicleMaintenance({ vehicle }: { vehicle: Vehicle }) {
  const company = useActiveCompany()
  const drivers = useDrivers(vehicle.companyId)
  const schedules = useSubjectSchedules('vehicle', vehicle.id)
  const records = useSubjectRecords('vehicle', vehicle.id)
  const [recordOpen, setRecordOpen] = useState(false)
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [completing, setCompleting] = useState<MaintenanceSchedule | undefined>()

  const odometers = new Map([[vehicle.id, vehicle.odometerKm]])
  const spent = records.reduce((sum, record) => sum + (record.amount ?? 0), 0)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[15px] text-muted">
          {/* Il totale conta **solo le voci con un importo**, che è ciò che dice: una CQC rinnovata
              senza scontrino non vale zero euro, semplicemente non entra nella somma. */}
          {records.length} voci registrate · <span className="tnum font-medium">{euro(spent)}</span>{' '}
          di spesa registrata
        </p>
        <div className="flex items-center gap-2">
          <Button onClick={() => setScheduleOpen(true)}>
            <Plus size={15} /> Scadenza
          </Button>
          <Button variant="primary" onClick={() => setRecordOpen(true)}>
            <Plus size={15} /> Voce
          </Button>
        </div>
      </div>

      <MaintenanceScheduleList
        schedules={schedules}
        odometers={odometers}
        onComplete={setCompleting}
      />

      <MaintenanceRecordList records={records} />

      <MaintenanceRecordDialog
        open={recordOpen}
        onClose={() => setRecordOpen(false)}
        companyId={vehicle.companyId}
        vehicles={[vehicle]}
        drivers={drivers}
        company={company ?? undefined}
        fixedSubject={{ kind: 'vehicle', id: vehicle.id }}
      />
      <MaintenanceScheduleDialog
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        companyId={vehicle.companyId}
        vehicles={[vehicle]}
        drivers={drivers}
        company={company ?? undefined}
        fixedSubject={{ kind: 'vehicle', id: vehicle.id }}
      />
      <CompleteScheduleDialog
        open={completing !== undefined}
        onClose={() => setCompleting(undefined)}
        schedule={completing}
        currentOdometerKm={vehicle.odometerKm}
      />
    </div>
  )
}
