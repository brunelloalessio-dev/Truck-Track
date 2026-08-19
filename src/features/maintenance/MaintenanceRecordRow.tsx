import { Pencil, Trash2 } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { maintenanceTypeLabel } from '@/entities/maintenanceTypes'
import { dateShort, euro, num } from '@/lib/format'
import { SubjectLabel } from './SubjectLabel'
import { resolveSubject, type SubjectIndex } from './subjects'
import type { MaintenanceRecord } from '@/entities/maintenance'

export interface MaintenanceRecordRowProps {
  record: MaintenanceRecord
  subjects?: SubjectIndex
  onEdit?: (record: MaintenanceRecord) => void
  onRemove?: (record: MaintenanceRecord) => void
}

/** Vedi `MaintenanceScheduleRow`: una struttura sola che va a capo, e il perché è misurato. */
export function MaintenanceRecordRow({
  record,
  subjects,
  onEdit,
  onRemove,
}: MaintenanceRecordRowProps) {
  const subject = subjects ? resolveSubject(record.subjectKind, record.subjectId, subjects) : null
  const label = maintenanceTypeLabel(record.typeId)

  return (
    <div className="group flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 border-b border-border last:border-0 hover:bg-surface-2 transition-colors">
      <div className="min-w-0 basis-full tablet:basis-auto tablet:flex-1">
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="text-[13px] text-subtle tnum shrink-0">{dateShort(record.date)}</span>
          <span className="text-[15px] font-medium truncate">{label}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 min-w-0 text-[13px] text-subtle">
          {subject && <SubjectLabel info={subject} className="text-muted min-w-0" />}
          <span className="truncate">
            {[record.description, record.supplier].filter(Boolean).join(' · ') || '—'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 ml-auto shrink-0">
        {/* I chilometri si vedono a ogni larghezza: sono il dato con cui si giudica se un
            tagliando è recente, e una voce di registro che non dice a che odometro è stata fatta
            vale la metà. Erano riservati a `desktop:` senza che nulla lo giustificasse. */}
        {record.odometerKm !== undefined && (
          <span className="text-[13px] text-muted tnum">{num(record.odometerKm)} km</span>
        )}

        {/* L'importo è **facoltativo**, e il posto vuoto lo dice: una CQC rinnovata è una voce del
            registro anche senza uno scontrino, e uno zero al suo posto sarebbe una cifra inventata. */}
        {record.amount === undefined ? (
          <Badge>senza spesa</Badge>
        ) : (
          <span className="text-[14px] tnum font-medium">{euro(record.amount)}</span>
        )}

        {(onEdit || onRemove) && (
          <div className="flex items-center gap-0.5 opacity-0 touch:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
            {onEdit && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onEdit(record)}
                aria-label={`Modifica voce: ${label}`}
              >
                <Pencil size={14} />
              </Button>
            )}
            {onRemove && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onRemove(record)}
                aria-label={`Elimina voce: ${label}`}
                className="hover:text-danger"
              >
                <Trash2 size={14} />
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
