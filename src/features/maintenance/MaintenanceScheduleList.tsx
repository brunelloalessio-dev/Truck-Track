import { CalendarClock } from 'lucide-react'
import { Card, EmptyState } from '@/components/ui'
import { MaintenanceScheduleRow } from './MaintenanceScheduleRow'
import { byUrgency, type OdometerByVehicleId } from './scheduleStatus'
import type { MaintenanceSchedule } from '@/entities/maintenance'
import type { SubjectIndex } from './subjects'

export interface MaintenanceScheduleListProps {
  schedules: MaintenanceSchedule[]
  /** Serve alle scadenze a chilometri: senza l'odometro non si sa quanto manca. */
  odometers: OdometerByVehicleId
  subjects?: SubjectIndex
  onEdit?: (schedule: MaintenanceSchedule) => void
  onComplete?: (schedule: MaintenanceSchedule) => void
  onRemove?: (schedule: MaintenanceSchedule) => void
}

export function MaintenanceScheduleList({
  schedules,
  odometers,
  subjects,
  onEdit,
  onComplete,
  onRemove,
}: MaintenanceScheduleListProps) {
  if (schedules.length === 0) {
    return (
      <EmptyState
        icon={<CalendarClock size={18} />}
        title="Nessuna scadenza"
        description="Revisione, assicurazione, bollo, patente e CQC si tengono d’occhio da qui."
      />
    )
  }

  return (
    <Card className="overflow-hidden">
      {/* L'ordine è per **urgenza** e non per data: una scadenza a chilometri non ha una data, e
          ordinandola per quella finirebbe in fondo — un tagliando che scade fra 400 km mostrato
          dopo un bollo che scade fra tre mesi è l'errore che questo elenco esiste per non fare. */}
      {byUrgency(schedules, odometers).map((schedule) => (
        <MaintenanceScheduleRow
          key={schedule.id}
          schedule={schedule}
          odometers={odometers}
          subjects={subjects}
          onEdit={onEdit}
          onComplete={onComplete}
          onRemove={onRemove}
        />
      ))}
    </Card>
  )
}
