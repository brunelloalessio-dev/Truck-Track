import { actualCostPerKm, type VehicleTripDistance } from '@/services/maintenanceCosts'
import { maintenanceTypeLabel } from '@/entities/maintenanceTypes'
import type {
  MaintenanceRecord,
  MaintenanceSchedule,
  MaintenanceTypeId,
} from '@/entities/maintenance'
import type { ID, Vehicle } from '@/entities/types'

/**
 * Le aggregazioni del report di manutenzione — sezione 17B. Funzioni pure, senza React né Dexie:
 * chi le chiama porta già i dati letti con `useLiveQuery`.
 *
 * **Un limite vale per tutto questo file e va conosciuto**: nessuna funzione qui ricalcola niente
 * a "oggi". `maintenanceSpendByMonth` raggruppa sulla data **registrata** del movimento, non su
 * `new Date()`, per lo stesso motivo per cui il carburante sceglie il prezzo alla data del viaggio
 * ([D33](../../docs/work-plan/00-decisioni-tecniche.md)).
 */

/** Una riga senza `amount` non è una spesa nulla: è un'assenza, ed esce dal conteggio ovunque. */
function hasAmount(record: MaintenanceRecord): record is MaintenanceRecord & { amount: number } {
  return record.amount !== undefined
}

export interface VehicleSpend {
  vehicle: Vehicle
  amount: number
  count: number
}

/**
 * Spesa di manutenzione per mezzo, ordinata dal più caro.
 *
 * Solo `subjectKind === 'vehicle'`: la spesa di una persona o dell'azienda resta fuori per
 * costruzione — è [D38](../../docs/work-plan/00-decisioni-tecniche.md), vedi
 * `unattributedMaintenanceSpend`. Un mezzo che il chiamante non ha passato (cancellato, di
 * un'altra azienda) si esclude invece di comparire senza nome.
 */
export function maintenanceSpendByVehicle(
  records: readonly MaintenanceRecord[],
  vehicles: readonly Vehicle[],
): VehicleSpend[] {
  const byVehicleId = vehicles.reduce(
    (map, vehicle) => map.set(vehicle.id, vehicle),
    new Map<ID, Vehicle>(),
  )
  const totals = new Map<ID, { amount: number; count: number }>()

  for (const record of records) {
    if (record.subjectKind !== 'vehicle' || !hasAmount(record)) continue
    const entry = totals.get(record.subjectId) ?? { amount: 0, count: 0 }
    entry.amount += record.amount
    entry.count += 1
    totals.set(record.subjectId, entry)
  }

  const rows: VehicleSpend[] = []
  for (const [vehicleId, totalsForVehicle] of totals) {
    const vehicle = byVehicleId.get(vehicleId)
    if (!vehicle) continue
    rows.push({ vehicle, amount: totalsForVehicle.amount, count: totalsForVehicle.count })
  }
  return rows.sort((a, b) => b.amount - a.amount)
}

export interface TypeSpend {
  typeId: MaintenanceTypeId
  label: string
  amount: number
  count: number
}

/**
 * Spesa di manutenzione per tipo di voce, ordinata dal più caro.
 *
 * Qui entrano tutte le specie — mezzo, persona, azienda — perché la domanda è «per che cosa si
 * spende», non «di chi è la spesa»: è quest'ultima a essere separata, in
 * `unattributedMaintenanceSpend`.
 */
export function maintenanceSpendByType(records: readonly MaintenanceRecord[]): TypeSpend[] {
  const totals = new Map<MaintenanceTypeId, { amount: number; count: number }>()

  for (const record of records) {
    if (!hasAmount(record)) continue
    const entry = totals.get(record.typeId) ?? { amount: 0, count: 0 }
    entry.amount += record.amount
    entry.count += 1
    totals.set(record.typeId, entry)
  }

  return Array.from(totals, ([typeId, totalsForType]) => ({
    typeId,
    label: maintenanceTypeLabel(typeId),
    amount: totalsForType.amount,
    count: totalsForType.count,
  })).sort((a, b) => b.amount - a.amount)
}

export interface MonthSpend {
  month: string
  amount: number
  count: number
}

/**
 * Spesa di manutenzione per mese, ordinata dal più vecchio.
 *
 * Il mese si legge da `record.date` — la data **registrata** del movimento — mai da `Date.now()`
 * o da `todayIso()`: è la stessa disciplina che il blocco 5 impone al prezzo del carburante.
 */
export function maintenanceSpendByMonth(records: readonly MaintenanceRecord[]): MonthSpend[] {
  const totals = new Map<string, { amount: number; count: number }>()

  for (const record of records) {
    if (!hasAmount(record)) continue
    const month = record.date.slice(0, 7)
    const entry = totals.get(month) ?? { amount: 0, count: 0 }
    entry.amount += record.amount
    entry.count += 1
    totals.set(month, entry)
  }

  return Array.from(totals, ([month, totalsForMonth]) => ({
    month,
    amount: totalsForMonth.amount,
    count: totalsForMonth.count,
  })).sort((a, b) => a.month.localeCompare(b.month))
}

export interface UnattributedSpend {
  amount: number
  count: number
}

/**
 * Il totale che [D38](../../docs/work-plan/00-decisioni-tecniche.md) tiene **separato**: le voci
 * intestate a una persona o all'azienda. Non va mai sommato dentro `maintenanceSpendByVehicle` —
 * ripartirlo su un mezzo a caso produrrebbe un €/km più alto per un motivo che quel mezzo non ha
 * causato.
 */
export function unattributedMaintenanceSpend(
  records: readonly MaintenanceRecord[],
): UnattributedSpend {
  let amount = 0
  let count = 0
  for (const record of records) {
    if (record.subjectKind === 'vehicle' || !hasAmount(record)) continue
    amount += record.amount
    count += 1
  }
  return { amount, count }
}

export interface VehicleCostPerKm {
  vehicle: Vehicle
  result: ReturnType<typeof actualCostPerKm>
}

/**
 * Il €/km di manutenzione per mezzo, riusando `actualCostPerKm` — non lo riscrive.
 *
 * **Solo i mezzi con almeno un viaggio**: senza chilometri il numero non si può calcolare
 * (`actualCostPerKm` tornerebbe comunque `costPerKm: null`), ed è più chiaro non mostrare la riga
 * che mostrarla vuota per ogni mezzo del parco.
 */
export function maintenanceCostPerKmByVehicle(
  vehicles: readonly Vehicle[],
  records: readonly MaintenanceRecord[],
  tripsByVehicleId: ReadonlyMap<ID, VehicleTripDistance[]>,
): VehicleCostPerKm[] {
  const rows: VehicleCostPerKm[] = []
  for (const vehicle of vehicles) {
    const trips = tripsByVehicleId.get(vehicle.id)
    if (!trips || trips.length === 0) continue
    rows.push({ vehicle, result: actualCostPerKm(records, vehicle.id, trips) })
  }
  return rows
}

export interface ScheduleVsActualRow {
  typeId: MaintenanceTypeId
  label: string
  count: number
  expectedTotal: number
  actualTotal: number
  delta: number
  skipped: number
}

/**
 * Previsto (dallo schedule) contro speso (dal movimento), per tipo di voce.
 *
 * **Il limite va dichiarato, non nascosto**: `expectedAmount` si legge **oggi** dallo schedule, che
 * per le scadenze ricorrenti si sposta in avanti nel tempo senza che `expectedAmount` venga
 * necessariamente aggiornato alla chiusura. Il confronto usa quindi il valore **attuale** dello
 * schedule, non necessariamente quello in vigore quando il movimento fu creato.
 *
 * Un movimento nato da uno schedule (`scheduleId` presente) che non trova più lo schedule, o lo
 * trova senza `expectedAmount`, non entra nel confronto **in silenzio**: finisce in `skipped` per
 * il suo tipo, perché un dato mancante trattato come zero mentirebbe sul delta.
 */
export function scheduleVsActual(
  records: readonly MaintenanceRecord[],
  schedules: readonly MaintenanceSchedule[],
): ScheduleVsActualRow[] {
  const scheduleById = schedules.reduce(
    (map, schedule) => map.set(schedule.id, schedule),
    new Map<ID, MaintenanceSchedule>(),
  )
  const totals = new Map<
    MaintenanceTypeId,
    { count: number; expectedTotal: number; actualTotal: number; skipped: number }
  >()

  for (const record of records) {
    if (record.scheduleId === undefined || !hasAmount(record)) continue
    const entry = totals.get(record.typeId) ?? {
      count: 0,
      expectedTotal: 0,
      actualTotal: 0,
      skipped: 0,
    }
    const schedule = scheduleById.get(record.scheduleId)
    if (schedule && schedule.expectedAmount !== undefined) {
      entry.count += 1
      entry.expectedTotal += schedule.expectedAmount
      entry.actualTotal += record.amount
    } else {
      entry.skipped += 1
    }
    totals.set(record.typeId, entry)
  }

  return Array.from(totals, ([typeId, totalsForType]) => ({
    typeId,
    label: maintenanceTypeLabel(typeId),
    count: totalsForType.count,
    expectedTotal: totalsForType.expectedTotal,
    actualTotal: totalsForType.actualTotal,
    delta: totalsForType.actualTotal - totalsForType.expectedTotal,
    skipped: totalsForType.skipped,
  }))
}
