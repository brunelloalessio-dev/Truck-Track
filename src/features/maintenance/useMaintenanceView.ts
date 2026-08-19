import { useMemo } from 'react'
import {
  useActiveCompany,
  useActiveCompanyId,
  useDrivers,
  useMaintenanceRecords,
  useMaintenanceSchedules,
  useVehicles,
} from '@/app/data'
import { maintenanceTypeLabel } from '@/entities/maintenanceTypes'
import { scheduleStatus, type OdometerByVehicleId } from './scheduleStatus'
import { buildSubjectIndex, resolveSubject, subjectSearchText } from './subjects'
import type { MaintenanceFilters } from './useMaintenanceFilters'
import type { MaintenanceRecord, MaintenanceSchedule } from '@/entities/maintenance'

/**
 * I dati della zona manutenzione, già filtrati.
 *
 * Sta in un hook e non nella pagina perché la pagina sarebbe andata oltre le 350 righe di H3, e
 * perché la divisione cade dove il lavoro si divide da sé: qui si decide **che cosa si vede**, là
 * come si vede.
 *
 * **I mezzi e le persone si leggono archiviati compresi**, ed è deliberato: una voce di registro
 * intestata a un mezzo venduto è una spesa sostenuta davvero, e nasconderla cambierebbe i totali di
 * mesi già chiusi — il difetto che [D26] esiste per togliere. Che l'intestatario sia archiviato lo
 * dice la riga, non la sua assenza.
 */
export function useMaintenanceView(filters: MaintenanceFilters) {
  const companyId = useActiveCompanyId()
  const company = useActiveCompany()
  const vehicles = useVehicles(companyId, { includeArchived: true })
  const drivers = useDrivers(companyId, { includeArchived: true })
  const schedules = useMaintenanceSchedules(companyId)
  const records = useMaintenanceRecords(companyId)

  const subjects = useMemo(
    () => buildSubjectIndex({ vehicles, drivers, companies: company ? [company] : [] }),
    [vehicles, drivers, company],
  )

  const odometers = useMemo<OdometerByVehicleId>(
    () => new Map(vehicles.map((vehicle) => [vehicle.id, vehicle.odometerKm])),
    [vehicles],
  )

  const matchesSubject = useMemo(
    () => (kind: MaintenanceSchedule['subjectKind'], id: string) => {
      if (filters.subjectKind !== 'all' && kind !== filters.subjectKind) return false
      if (filters.subjectId !== 'all' && id !== filters.subjectId) return false
      return true
    },
    [filters.subjectKind, filters.subjectId],
  )

  const needle = filters.query.trim().toLowerCase()

  const visibleSchedules = useMemo(
    () =>
      schedules.filter((schedule) => {
        if (!matchesSubject(schedule.subjectKind, schedule.subjectId)) return false
        if (filters.typeId !== 'all' && schedule.typeId !== filters.typeId) return false

        const done = schedule.completedAt !== undefined
        const status = scheduleStatus(schedule, odometers)
        if (filters.status === 'done' && !done) return false
        if (filters.status === 'expired' && status?.level !== 'expired') return false
        if (filters.status === 'due' && status?.level !== 'soon') return false
        // Il valore predefinito lascia fuori le scadenze già esaurite: sono storia, e mescolarle a
        // quelle vive farebbe sembrare da fare qualcosa che è stato fatto. **L'etichetta lo dice**
        // — «Tutte le aperte» — e chi le vuole tutte ha `any`, che non nasconde niente.
        if (filters.status === 'all' && done) return false

        const date = schedule.dueDate ?? ''
        if (filters.from && date && date < filters.from) return false
        if (filters.to && date && date > filters.to) return false

        if (!needle) return true
        const subject = resolveSubject(schedule.subjectKind, schedule.subjectId, subjects)
        return [
          maintenanceTypeLabel(schedule.typeId),
          schedule.notes ?? '',
          subjectSearchText(subject),
        ]
          .join(' ')
          .toLowerCase()
          .includes(needle)
      }),
    [schedules, matchesSubject, filters, odometers, needle, subjects],
  )

  const visibleRecords = useMemo(
    () =>
      records.filter((record: MaintenanceRecord) => {
        if (!matchesSubject(record.subjectKind, record.subjectId)) return false
        if (filters.typeId !== 'all' && record.typeId !== filters.typeId) return false
        // Una voce del registro è un fatto avvenuto: gli stati «in scadenza» e «scaduta» non la
        // riguardano, e filtrarci sopra la farebbe sparire senza spiegazione.
        if (filters.from && record.date < filters.from) return false
        if (filters.to && record.date > filters.to) return false

        if (!needle) return true
        const subject = resolveSubject(record.subjectKind, record.subjectId, subjects)
        return [
          maintenanceTypeLabel(record.typeId),
          record.description ?? '',
          record.supplier ?? '',
          subjectSearchText(subject),
        ]
          .join(' ')
          .toLowerCase()
          .includes(needle)
      }),
    [records, matchesSubject, filters, needle, subjects],
  )

  return {
    companyId,
    company,
    vehicles,
    drivers,
    subjects,
    odometers,
    schedules: visibleSchedules,
    records: visibleRecords,
    totalSchedules: schedules.length,
    totalRecords: records.length,
  }
}
