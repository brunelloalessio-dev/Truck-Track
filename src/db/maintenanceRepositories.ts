import { db } from './db'
import { newId, nowIso } from '@/lib/id'
import type {
  Driver,
  MaintenanceRecord,
  MaintenanceSchedule,
  MaintenanceSubjectKind,
} from '@/entities/maintenance'
import type { ID } from '@/entities/types'

/**
 * I repository della rubrica e del registro. Si importano da `./repositories`, che li riesporta:
 * il percorso dichiarato dalle convenzioni resta uno solo.
 *
 * **La chiave dell'intestatario è una coppia**, e va scritta come tale: `['vehicle', id]` sul
 * `[subjectKind+subjectId]`. Cercare per il solo identificativo unirebbe le righe di un mezzo e di
 * una persona che avessero lo stesso — improbabile con questi identificativi, ma è una garanzia
 * che costa zero e che chi legge non deve andare a verificare.
 */

/**
 * La riga senza le chiavi che non valgono niente.
 *
 * **`undefined` esplicito è un'istruzione per `Table.update`, non per `Table.add`.** In aggiornamento
 * dice «cancella questa chiave» ed è il modo giusto di scriverlo; in creazione non c'è niente da
 * cancellare, e la clonazione strutturata di IndexedDB conserva la chiave con dentro `undefined`
 * invece di ometterla. La riga che ne esce non è sbagliata — gli schemi `.optional()` la accettano,
 * e l'esportazione JSON la scarta — ma **è diversa** da quella che produce la migrazione, che
 * l'oggetto lo ricostruisce da zero apposta. Due forme per la stessa riga sono una di troppo: il
 * primo lettore che distingue `'chiave' in riga` da `riga.chiave !== undefined` trova due archivi
 * che si comportano diversamente per come sono nati.
 */
function withoutEmptyKeys<T extends object>(row: T): T {
  return Object.fromEntries(Object.entries(row).filter(([, value]) => value !== undefined)) as T
}

/** L'intestatario, come lo passa chi chiama: una coppia, non due parametri che si possono invertire. */
export interface MaintenanceSubjectRef {
  kind: MaintenanceSubjectKind
  id: ID
}

function subjectKey(subject: MaintenanceSubjectRef): [MaintenanceSubjectKind, ID] {
  return [subject.kind, subject.id]
}

export const driverRepo = {
  listByCompany: (companyId: ID) => db.drivers.where('companyId').equals(companyId).toArray(),
  get: (id: ID) => db.drivers.get(id),
  async create(data: Omit<Driver, 'id' | 'createdAt' | 'updatedAt' | 'archivedAt'>) {
    const driver = withoutEmptyKeys<Driver>({
      ...data,
      id: newId('drv'),
      archivedAt: null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    })
    await db.drivers.add(driver)
    return driver
  },
  update: (id: ID, patch: Partial<Driver>) =>
    db.drivers.update(id, { ...patch, updatedAt: nowIso() }),

  /**
   * **L'operazione che la rubrica ha e le altre anagrafiche non hanno**: togliere di mezzo una
   * persona che le scadenze citano.
   *
   * Si archivia e non si cancella, per il motivo di [D26](../../docs/work-plan/00-decisioni-tecniche.md)
   * applicato alle persone: la patente scaduta di chi ha lasciato l'azienda resta una riga dello
   * storico, e cancellare la persona la lascerebbe intestata a un identificativo che non esiste —
   * cioè visibile fra le incombenze e impossibile da aprire.
   *
   * **I mezzi che quella persona guidava perdono l'autista**, e nella stessa transazione: un mezzo
   * che punta a una persona archiviata mostrerebbe come autista attivo qualcuno che non c'è più.
   * È la sola operazione di questo file che tocca due tabelle, ed è il motivo per cui è l'unica
   * con una transazione.
   */
  async archive(id: ID): Promise<void> {
    await db.transaction('rw', [db.drivers, db.vehicles], async () => {
      await db.drivers.update(id, { archivedAt: nowIso(), updatedAt: nowIso() })
      await db.vehicles
        .where('driverId')
        .equals(id)
        // `driverId: undefined` è la forma con cui `Table.update` **cancella** la chiave: una
        // chiave omessa non sarebbe un'istruzione e lascerebbe in archivio il riferimento vecchio.
        .modify({ driverId: undefined, updatedAt: nowIso() })
    })
  },
  unarchive: (id: ID) => db.drivers.update(id, { archivedAt: null, updatedAt: nowIso() }),

  /** Chi cita questa persona: i mezzi che guida e le sue righe di registro. */
  async dependents(id: ID) {
    const [vehicles, records, schedules] = await Promise.all([
      db.vehicles.where('driverId').equals(id).count(),
      db.maintenanceRecords.where('[subjectKind+subjectId]').equals(['driver', id]).count(),
      db.maintenanceSchedules.where('[subjectKind+subjectId]').equals(['driver', id]).count(),
    ])
    return { total: vehicles + records + schedules, byTable: { vehicles, records, schedules } }
  },
  remove: (id: ID) => db.drivers.delete(id),
}

export const maintenanceRecordRepo = {
  listByCompany: (companyId: ID) =>
    db.maintenanceRecords.where('companyId').equals(companyId).toArray(),
  listBySubject: (subject: MaintenanceSubjectRef) =>
    db.maintenanceRecords.where('[subjectKind+subjectId]').equals(subjectKey(subject)).toArray(),
  get: (id: ID) => db.maintenanceRecords.get(id),
  async create(data: Omit<MaintenanceRecord, 'id' | 'createdAt'>): Promise<MaintenanceRecord> {
    const record = withoutEmptyKeys<MaintenanceRecord>({
      ...data,
      id: newId('mrec'),
      createdAt: nowIso(),
    })
    await db.maintenanceRecords.add(record)
    return record
  },
  /**
   * Un movimento «una volta scritto non cambia», dice lo Step 17 — e nel modello è vero, non nella
   * pratica: una cifra si sbaglia, e negare la correzione costringerebbe a cancellare e riscrivere,
   * cioè a perdere la data di registrazione. La modifica c'è; a non esistere è un secondo modo di
   * arrivare allo stesso importo.
   */
  update: (id: ID, patch: Partial<MaintenanceRecord>) => db.maintenanceRecords.update(id, patch),
  remove: (id: ID) => db.maintenanceRecords.delete(id),
}

export const maintenanceScheduleRepo = {
  listByCompany: (companyId: ID) =>
    db.maintenanceSchedules.where('companyId').equals(companyId).toArray(),
  listBySubject: (subject: MaintenanceSubjectRef) =>
    db.maintenanceSchedules.where('[subjectKind+subjectId]').equals(subjectKey(subject)).toArray(),
  /**
   * Tutte le scadenze di **tutte** le aziende.
   *
   * È l'unica lettura del progetto che ignora l'azienda attiva, e lo fa apposta: una scadenza
   * invisibile perché si stava guardando un'altra azienda è una scadenza che si scopre in ritardo,
   * ed è esattamente il caso che il riquadro delle incombenze esiste per evitare.
   */
  listAll: () => db.maintenanceSchedules.toArray(),
  get: (id: ID) => db.maintenanceSchedules.get(id),
  async create(
    data: Omit<MaintenanceSchedule, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<MaintenanceSchedule> {
    const schedule = withoutEmptyKeys<MaintenanceSchedule>({
      ...data,
      id: newId('msch'),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    })
    await db.maintenanceSchedules.add(schedule)
    return schedule
  },
  update: (id: ID, patch: Partial<MaintenanceSchedule>) =>
    db.maintenanceSchedules.update(id, { ...patch, updatedAt: nowIso() }),
  remove: (id: ID) => db.maintenanceSchedules.delete(id),

  /**
   * **Segnare una scadenza come fatta**, che è il gesto attorno a cui gira tutta la tabella.
   *
   * La regola che lega le due tabelle è una: **chiudere una scadenza produce un movimento e sposta
   * la scadenza in avanti.** Pagata l'assicurazione, nasce il movimento con il suo importo e la
   * scadenza va all'anno dopo.
   *
   * **Il verbo non è «saldare».** Era nato quando ogni scadenza era una spesa del mezzo, e con il
   * criterio di [D25](../../docs/work-plan/00-decisioni-tecniche.md) metà delle righe non si
   * saldano: una patente si rinnova, una visita medica si fa. Per questo `amount` è facoltativo qui
   * come nel modello.
   *
   * **Dove si sposta la scadenza lo decide chi chiama**, e non questa funzione: per un mezzo la
   * data nuova si calcola dalla cadenza, per una persona **si chiede**, perché una patente
   * rinnovata ha la data che c'è scritta sopra e non «oggi più cinque anni». Il calcolo sta in
   * `src/features/maintenance/nextDue.ts`, puro e collaudato; qui c'è solo la scrittura, che deve
   * essere una sola transazione — un movimento nato senza che la scadenza si sposti la farebbe
   * comparire per sempre fra le incombenze già chiuse.
   *
   * Senza `next`, la riga si **esaurisce**: è il caso della scadenza una-volta-sola.
   */
  async complete(
    id: ID,
    entry: Omit<MaintenanceRecord, 'id' | 'createdAt' | 'scheduleId'>,
    next: { dueDate?: string; dueOdometerKm?: number } | undefined,
  ): Promise<MaintenanceRecord> {
    /*
     * **La seconda serratura sulla stessa porta.** Il dialogo controlla già che una scadenza
     * ricorrente esca di qui con una scadenza nuova, ma un `next` con dentro solo `undefined` è
     * comunque un oggetto: preso per buono, cancellerebbe entrambi i campi di scadenza senza
     * scrivere `completedAt`, e lascerebbe in archivio una riga che il proprio schema dichiara
     * impossibile — Dexie non valida in scrittura, quindi a scoprirlo sarebbe soltanto la prima
     * esportazione di un backup, respinta. Qui non si tira a indovinare fra le due intenzioni: si
     * solleva, perché sono due gesti diversi e chi chiama sa quale voleva.
     */
    if (next && next.dueDate === undefined && next.dueOdometerKm === undefined) {
      throw new Error(
        'Per spostare una scadenza serve la data nuova o i chilometri nuovi; per esaurirla, nessuno dei due.',
      )
    }

    return db.transaction('rw', [db.maintenanceSchedules, db.maintenanceRecords], async () => {
      const record = withoutEmptyKeys<MaintenanceRecord>({
        ...entry,
        id: newId('mrec'),
        scheduleId: id,
        createdAt: nowIso(),
      })
      await db.maintenanceRecords.add(record)
      await db.maintenanceSchedules.update(
        id,
        next
          ? {
              // `undefined` esplicito su entrambi, e non è ridondante: una scadenza che passa da
              // chilometri a data — o viceversa — deve **perdere** il campo che non usa più, e una
              // chiave omessa lascerebbe in archivio il vecchio, facendola scadere due volte.
              dueDate: next.dueDate,
              dueOdometerKm: next.dueOdometerKm,
              updatedAt: nowIso(),
            }
          : { completedAt: entry.date, updatedAt: nowIso() },
      )
      return record
    })
  },
}
