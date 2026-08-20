import { MAINTENANCE_SUBJECT_LABELS } from '@/entities/maintenanceTypes'
import type { Driver, MaintenanceSubjectKind } from '@/entities/maintenance'
import type { ID, Vehicle } from '@/entities/types'
import type { Company } from '@/entities/company'
/**
 * Come si mostra un intestatario, qualunque sia la sua specie.
 *
 * **Il nome dell'intestatario è sempre visibile**, ed è la casella dello Step 17 che decide questa
 * forma: un elenco unico che mescola mezzi, persone e azienda è illeggibile se ogni riga non dice
 * di chi è. Per un mezzo la cosa che identifica è la **targa**, per una persona il **nome**: sono
 * due risposte diverse alla stessa domanda, e per questo la risoluzione sta in un posto solo invece
 * che ripetuta in ogni componente che ne ha bisogno.
 *
 * Funzioni pure su elenchi già letti: non interrogano l'archivio. Una riga per ogni intestatario
 * sarebbe una query per riga, su un elenco che può contarne centinaia.
 */

export interface SubjectInfo {
  kind: MaintenanceSubjectKind
  id: ID
  /** Come si chiama: il nome del mezzo, della persona o dell'azienda. */
  name: string
  /** Il secondo identificativo, quando esiste: la targa di un mezzo. */
  detail?: string
  /** Dove si va cliccando. `undefined` per l'azienda, che non ha una scheda propria. */
  href?: string
  /** L'intestatario esiste ancora ed è attivo. */
  archived: boolean
}

export interface SubjectIndex {
  vehicles: ReadonlyMap<ID, Vehicle>
  drivers: ReadonlyMap<ID, Driver>
  companies: ReadonlyMap<ID, Company>
}

export function buildSubjectIndex(input: {
  vehicles: readonly Vehicle[]
  drivers: readonly Driver[]
  companies: readonly Company[]
}): SubjectIndex {
  return {
    vehicles: new Map(input.vehicles.map((v) => [v.id, v])),
    drivers: new Map(input.drivers.map((d) => [d.id, d])),
    companies: new Map(input.companies.map((c) => [c.id, c])),
  }
}

/**
 * Chi è l'intestatario di questa riga.
 *
 * **Un intestatario che non si trova non fa sparire la riga**, e non è indulgenza: la voce di
 * registro di un mezzo cancellato è una spesa che è stata sostenuta davvero, e nasconderla
 * cambierebbe i totali di mesi già chiusi — che è esattamente il difetto che
 * [D26](../../../docs/work-plan/00-decisioni-tecniche.md) esiste per togliere. Si mostra dicendo
 * quello che si sa, cioè che non si sa più chi fosse.
 */
export function resolveSubject(
  kind: MaintenanceSubjectKind,
  id: ID,
  index: SubjectIndex,
): SubjectInfo {
  if (kind === 'vehicle') {
    const vehicle = index.vehicles.get(id)
    if (!vehicle) return unknownSubject(kind, id)
    return {
      kind,
      id,
      name: vehicle.name,
      detail: vehicle.plate || undefined,
      href: `/fleet/${id}`,
      archived: vehicle.archivedAt !== null,
    }
  }
  if (kind === 'driver') {
    const driver = index.drivers.get(id)
    if (!driver) return unknownSubject(kind, id)
    return {
      kind,
      id,
      name: driver.name,
      detail: driver.licenceNumber || undefined,
      href: `/drivers/${id}`,
      archived: driver.archivedAt !== null,
    }
  }
  const company = index.companies.get(id)
  if (!company) return unknownSubject(kind, id)
  // L'azienda non ha una scheda propria: si cambia dal selettore in alto, non da un collegamento.
  return { kind, id, name: company.name, archived: false }
}

function unknownSubject(kind: MaintenanceSubjectKind, id: ID): SubjectInfo {
  return {
    kind,
    id,
    name: `${MAINTENANCE_SUBJECT_LABELS[kind]} non più in archivio`,
    archived: true,
  }
}

/** Il testo su cui la ricerca deve mordere, intestatario compreso. Vedi la casella «Cercare». */
export function subjectSearchText(info: SubjectInfo): string {
  return `${info.name} ${info.detail ?? ''}`.toLowerCase()
}
