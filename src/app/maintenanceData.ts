import { useLiveQuery } from 'dexie-react-hooks'
import {
  driverRepo,
  maintenanceRecordRepo,
  maintenanceScheduleRepo,
  vehicleRepo,
} from '@/db/repositories'
import type { MaintenanceSubjectKind } from '@/entities/maintenance'

/**
 * Gli hook di lettura della **rubrica e del registro di manutenzione**.
 *
 * Stanno in un file proprio per H3, e si riesportano da `src/app/data.ts`: chi legge dati continua
 * a importarli da `@/app/data`, che resta l'unico percorso dichiarato dalle convenzioni. Valgono
 * qui le stesse regole di là — `useLiveQuery` di Dexie, e mai Dexie direttamente.
 */

// ----------------------------------------------- Rubrica e registro (blocco 4)

/** Le persone della rubrica. Le archiviate restano fuori se non le si chiede — vedi `useVehicles`. */
export function useDrivers(companyId?: string, options?: { includeArchived?: boolean }) {
  const includeArchived = options?.includeArchived ?? false
  return useLiveQuery(
    async () => {
      if (!companyId) return []
      const list = await driverRepo.listByCompany(companyId)
      const visible = includeArchived ? list : list.filter((d) => d.archivedAt === null)
      return visible.sort((a, b) => a.name.localeCompare(b.name))
    },
    [companyId, includeArchived],
    [],
  )
}

/**
 * Una persona, archiviata o no.
 *
 * Non filtra: si arriva qui da un collegamento, e chi apre la scheda di chi ha lasciato l'azienda
 * deve trovarcela — nasconderla darebbe «persona non trovata» per un mezzo che ancora la cita
 * nello storico.
 */
export function useDriver(id?: string) {
  return useLiveQuery(async () => (id ? driverRepo.get(id) : undefined), [id])
}

export function useMaintenanceRecords(companyId?: string) {
  return useLiveQuery(
    async () => {
      if (!companyId) return []
      const list = await maintenanceRecordRepo.listByCompany(companyId)
      // La più recente in cima: è l'ordine in cui un registro si legge.
      return list.sort((a, b) => b.date.localeCompare(a.date))
    },
    [companyId],
    [],
  )
}

export function useMaintenanceSchedules(companyId?: string) {
  return useLiveQuery(
    async () => (companyId ? maintenanceScheduleRepo.listByCompany(companyId) : []),
    [companyId],
    [],
  )
}

/**
 * Le scadenze di **tutte** le aziende.
 *
 * È l'unica lettura del progetto che ignora l'azienda attiva, e lo fa apposta: una scadenza
 * invisibile perché si stava guardando un'altra azienda è una scadenza che si scopre in ritardo,
 * ed è esattamente il caso che il riquadro delle incombenze esiste per evitare.
 */
export function useAllSchedules() {
  return useLiveQuery(() => maintenanceScheduleRepo.listAll(), [], [])
}

/**
 * Mezzi e persone di **tutte** le aziende, archiviati compresi.
 *
 * Serve al riquadro delle incombenze, che legge le scadenze di tutte le aziende e deve saper dire
 * di chi è ciascuna: un mezzo archiviato non va assegnato a un viaggio, ma la sua targa serve
 * comunque a leggere una riga che lo cita.
 *
 * Sta qui e non dentro il componente perché è dove l'interfaccia va a chiedere i dati — la
 * convenzione vale anche quando la query è composta invece che diretta.
 */
export function useAllSubjects(companyIds: string[]) {
  // La chiave è la stringa e non l'array: `useLiveQuery` confronta le dipendenze per identità, e
  // un array ricostruito a ogni render rieseguirebbe la query a ogni render.
  const key = companyIds.join(',')
  return useLiveQuery(
    async () => {
      const ids = key === '' ? [] : key.split(',')
      const [vehicles, drivers] = await Promise.all([
        Promise.all(ids.map((id) => vehicleRepo.listByCompany(id))),
        Promise.all(ids.map((id) => driverRepo.listByCompany(id))),
      ])
      return { vehicles: vehicles.flat(), drivers: drivers.flat() }
    },
    [key],
    { vehicles: [], drivers: [] },
  )
}

/** Le voci di registro di un intestatario: è ciò che alimenta la vista per mezzo e per persona. */
export function useSubjectRecords(kind?: MaintenanceSubjectKind, id?: string) {
  return useLiveQuery(
    async () => {
      if (!kind || !id) return []
      const list = await maintenanceRecordRepo.listBySubject({ kind, id })
      return list.sort((a, b) => b.date.localeCompare(a.date))
    },
    [kind, id],
    [],
  )
}

export function useSubjectSchedules(kind?: MaintenanceSubjectKind, id?: string) {
  return useLiveQuery(
    async () => (kind && id ? maintenanceScheduleRepo.listBySubject({ kind, id }) : []),
    [kind, id],
    [],
  )
}
