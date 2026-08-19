import { useMemo, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { EmptyState } from '@/components/ui'
import { useActiveCompanyId, useAllSchedules, useAllSubjects, useCompanies } from '@/app/data'
import { CompleteScheduleDialog } from './CompleteScheduleDialog'
import { DutyRow } from './DutyRow'
import { upcomingDuties } from './duties'
import { buildSubjectIndex } from './subjects'
import type { OdometerByVehicleId } from './scheduleStatus'
import type { MaintenanceSchedule } from '@/entities/maintenance'

/** Quante mostrarne prima di dire quante ne restano: oltre, il riquadro smette di essere un colpo d'occhio. */
const VISIBLE = 8

/**
 * Il riquadro «Incombenze» del cruscotto: **le scadenze entro trenta giorni e tutte quelle passate**.
 *
 * **Legge su tutte le aziende, non solo su quella attiva**, ed è la parte che vale di più: una
 * scadenza invisibile perché si stava guardando un'altra azienda è una scadenza che si scopre in
 * ritardo, ed è esattamente il caso che questo riquadro esiste per evitare.
 *
 * **Quando non c'è niente in scadenza lo dice invece di sparire.** Sparendo sembrerebbe rotto, e
 * chi ha appena chiuso l'ultima scadenza non avrebbe modo di sapere se ha funzionato o se il
 * riquadro non carica.
 */
export function UpcomingDuties() {
  const activeCompanyId = useActiveCompanyId()
  const companies = useCompanies()
  const schedules = useAllSchedules()
  const [completing, setCompleting] = useState<MaintenanceSchedule | undefined>()

  // Mezzi e persone di tutte le aziende, archiviati compresi: serve a dire **di chi** è ogni riga.
  const { vehicles, drivers } = useAllSubjects(companies.map((company) => company.id))

  const subjects = useMemo(
    () => buildSubjectIndex({ vehicles, drivers, companies }),
    [vehicles, drivers, companies],
  )

  const odometers = useMemo<OdometerByVehicleId>(
    () => new Map(vehicles.map((vehicle) => [vehicle.id, vehicle.odometerKm])),
    [vehicles],
  )

  const duties = useMemo(() => upcomingDuties(schedules, odometers), [schedules, odometers])

  if (duties.length === 0) {
    return (
      <EmptyState
        icon={<CheckCircle2 size={18} />}
        title="Niente in scadenza"
        description="Nei prossimi 30 giorni non scade nulla, e non c’è niente di arretrato."
      />
    )
  }

  const companyById = new Map(companies.map((company) => [company.id, company]))

  return (
    <>
      <div className="space-y-1">
        {duties.slice(0, VISIBLE).map((schedule) => (
          <DutyRow
            key={schedule.id}
            schedule={schedule}
            odometers={odometers}
            subjects={subjects}
            otherCompany={
              schedule.companyId === activeCompanyId
                ? undefined
                : companyById.get(schedule.companyId)
            }
            onComplete={setCompleting}
          />
        ))}
        {duties.length > VISIBLE && (
          // Il numero nascosto si dice: un elenco troncato in silenzio si legge come «sono tutte».
          <p className="text-[13px] text-subtle px-2 pt-1">
            e altre {duties.length - VISIBLE} · si vedono tutte nella sezione Manutenzioni
          </p>
        )}
      </div>

      <CompleteScheduleDialog
        open={completing !== undefined}
        onClose={() => setCompleting(undefined)}
        schedule={completing}
        currentOdometerKm={
          completing?.subjectKind === 'vehicle' ? odometers.get(completing.subjectId) : undefined
        }
      />
    </>
  )
}
