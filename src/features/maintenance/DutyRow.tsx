import { Check } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { maintenanceTypeLabel } from '@/entities/maintenanceTypes'
import { euro } from '@/lib/format'
import { SubjectLabel } from './SubjectLabel'
import { scheduleStatus, type OdometerByVehicleId } from './scheduleStatus'
import { resolveSubject, type SubjectIndex } from './subjects'
import type { MaintenanceSchedule } from '@/entities/maintenance'
import type { Company } from '@/entities/company'
export interface DutyRowProps {
  schedule: MaintenanceSchedule
  odometers: OdometerByVehicleId
  subjects: SubjectIndex
  /** L'azienda a cui la scadenza appartiene, quando **non** è quella attiva. */
  otherCompany?: Company
  onComplete: (schedule: MaintenanceSchedule) => void
}

/** Il colore dice lo stato e nient'altro — D12, guardrail S4. */
const TONE = { expired: 'danger', soon: 'warn', ok: 'neutral' } as const

/** Vedi `MaintenanceScheduleRow`: una struttura sola che va a capo, per il motivo misurato lì. */
export function DutyRow({ schedule, odometers, subjects, otherCompany, onComplete }: DutyRowProps) {
  const status = scheduleStatus(schedule, odometers)
  const subject = resolveSubject(schedule.subjectKind, schedule.subjectId, subjects)
  const label = maintenanceTypeLabel(schedule.typeId)

  return (
    <div className="group flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-2 py-2 hover:bg-surface-2 transition-colors">
      <div className="min-w-0 basis-full tablet:basis-auto tablet:flex-1">
        <span className="block text-[15px] truncate">{label}</span>
        <div className="flex flex-wrap items-center gap-2 min-w-0 text-[13px]">
          {/* **Da lì si agisce, e si arriva all'intestatario**: un avviso che non porta a un gesto
              è solo un avviso in più. */}
          <SubjectLabel info={subject} className="text-muted min-w-0" />
          {otherCompany && (
            // Quando la scadenza è di un'altra azienda va detto, o sembrerebbe di quella che si
            // sta guardando — e il riquadro esiste proprio per mostrare anche le altre.
            <span className="text-subtle truncate">{otherCompany.name}</span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 ml-auto shrink-0">
        {schedule.expectedAmount !== undefined && (
          <span className="text-[13px] text-muted tnum hidden tablet:block">
            {euro(schedule.expectedAmount, true)}
          </span>
        )}

        {status && <Badge tone={TONE[status.level]}>{status.label}</Badge>}

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onComplete(schedule)}
          aria-label={`Segna come fatta: ${label}`}
          // Sotto `touch:` il pulsante è sempre lì: un controllo che compare al passaggio del mouse
          // non esiste su un dito, e da telefono la scadenza non si potrebbe chiudere in nessun modo.
          className="opacity-0 touch:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity"
        >
          <Check size={14} />
        </Button>
      </div>
    </div>
  )
}
