import { Check, Pencil, Trash2 } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { maintenanceTypeLabel } from '@/entities/maintenanceTypes'
import { dateShort, euro, num } from '@/lib/format'
import { SubjectLabel } from './SubjectLabel'
import { scheduleStatus, type OdometerByVehicleId } from './scheduleStatus'
import { resolveSubject, type SubjectIndex } from './subjects'
import type { MaintenanceSchedule } from '@/entities/maintenance'

export interface MaintenanceScheduleRowProps {
  schedule: MaintenanceSchedule
  odometers: OdometerByVehicleId
  subjects?: SubjectIndex
  onEdit?: (schedule: MaintenanceSchedule) => void
  onComplete?: (schedule: MaintenanceSchedule) => void
  onRemove?: (schedule: MaintenanceSchedule) => void
}

/** Il colore dice **lo stato e nient'altro**, come impone D12 e il guardrail S4. */
const TONE = { expired: 'danger', soon: 'warn', ok: 'neutral' } as const

/**
 * Una riga dell'elenco delle scadenze.
 *
 * **La struttura è una sola e va a capo**, come l'elenco dei viaggi di
 * [D20](../../../docs/work-plan/00-decisioni-tecniche.md): due impaginazioni alternate
 * divergerebbero al primo campo aggiunto. Sotto la soglia il testo prende una riga tutta sua e
 * stato più azioni scendono sotto; da `tablet:` in su torna tutto su una riga.
 *
 * **Misurato, non dedotto.** Con tutto su una riga a 375 px il nome del tipo si riduceva a una
 * lettera — «F», «Assic…» — perché la pastiglia e i tre pulsanti, che sotto `touch:` sono sempre
 * visibili e larghi 44 px, si prendevano 170 px dei 343 disponibili.
 */
export function MaintenanceScheduleRow({
  schedule,
  odometers,
  subjects,
  onEdit,
  onComplete,
  onRemove,
}: MaintenanceScheduleRowProps) {
  const status = scheduleStatus(schedule, odometers)
  const subject = subjects
    ? resolveSubject(schedule.subjectKind, schedule.subjectId, subjects)
    : null
  const done = schedule.completedAt !== undefined
  const byKm = schedule.dueDate === undefined

  return (
    <div className="group flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 border-b border-border last:border-0 hover:bg-surface-2 transition-colors">
      <div className="min-w-0 basis-full tablet:basis-auto tablet:flex-1">
        <span className="block text-[15px] font-medium truncate">
          {maintenanceTypeLabel(schedule.typeId)}
        </span>
        <div className="flex flex-wrap items-center gap-2 min-w-0 text-[13px] text-subtle">
          {/* L'intestatario è **sempre visibile**, ed è la casella dello Step 17: un elenco che
              mescola mezzi, persone e azienda è illeggibile se ogni riga non dice di chi è. */}
          {subject && <SubjectLabel info={subject} className="text-muted min-w-0" />}
          <span className="truncate">
            {done
              ? `Chiusa il ${dateShort(schedule.completedAt!)}`
              : byKm
                ? /* Una scadenza a chilometri è una **stima**, e va detto: `odometerKm` lo aggiorna
                     una persona quando se ne ricorda, quindi «a 256.794 km» dice quanto manca
                     secondo l'ultimo valore inserito. Presentarla come una data la farebbe sembrare
                     una certezza che non è. */
                  `A ${num(schedule.dueOdometerKm ?? 0)} km · stima sull’ultimo odometro`
                : `Scade il ${dateShort(schedule.dueDate!)}`}
          </span>
        </div>
      </div>

      {/* Sotto la soglia questo gruppo scende su una riga sua e si allinea a destra; da `tablet:`
          in su torna in linea con il testo. `ml-auto` è ciò che lo spinge a destra quando è solo. */}
      <div className="flex items-center gap-2 ml-auto shrink-0">
        {schedule.expectedAmount !== undefined && (
          <span className="text-[13px] text-muted tnum hidden desktop:block">
            previsti {euro(schedule.expectedAmount, true)}
          </span>
        )}

        {done ? (
          <Badge>Chiusa</Badge>
        ) : status ? (
          <Badge tone={TONE[status.level]}>{status.label}</Badge>
        ) : (
          // Non poter dire non è «a posto»: senza l'odometro del mezzo la scadenza non si giudica,
          // e una pastiglia verde sarebbe una risposta inventata.
          <Badge>da valutare</Badge>
        )}

        {(onEdit || onComplete || onRemove) && (
          <div className="flex items-center gap-0.5 opacity-0 touch:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
            {onComplete && !done && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onComplete(schedule)}
                aria-label={`Segna come fatta: ${maintenanceTypeLabel(schedule.typeId)}`}
              >
                <Check size={14} />
              </Button>
            )}
            {onEdit && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onEdit(schedule)}
                aria-label={`Modifica scadenza: ${maintenanceTypeLabel(schedule.typeId)}`}
              >
                <Pencil size={14} />
              </Button>
            )}
            {onRemove && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onRemove(schedule)}
                aria-label={`Elimina scadenza: ${maintenanceTypeLabel(schedule.typeId)}`}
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
