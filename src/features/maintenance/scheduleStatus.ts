import { EXPIRY_SEVERITY, expiryInfo, odometerExpiryInfo, type ExpiryStatus } from '@/lib/expiry'
import type { MaintenanceSchedule } from '@/entities/maintenance'
import type { ID } from '@/entities/types'

/**
 * Lo stato di una scadenza, qualunque sia la sua specie.
 *
 * **Le specie sono tre e lo stato è uno solo**, ed è ciò che permette al riquadro delle incombenze
 * di metterle nello stesso elenco: una a calendario si giudica in giorni, una a chilometri in
 * chilometri, e a chi guarda serve sapere la stessa cosa — se è passata, se sta arrivando, se è a
 * posto. Il calcolo dei livelli sta in `src/lib/expiry.ts`, dove stava già; qui c'è solo quale dei
 * due applicare.
 *
 * Funzioni pure: niente React, niente Dexie. È la regola dei calcoli di dominio, e qui serve
 * davvero — l'ordinamento delle incombenze è la cosa che va collaudata senza aprire un browser.
 */

/** L'odometro dei mezzi, per giudicare le scadenze a chilometri. Chiave: identificativo del mezzo. */
export type OdometerByVehicleId = ReadonlyMap<ID, number>

/**
 * Lo stato di una scadenza. `null` quando non si può dire.
 *
 * **Non poter dire non è «a posto»**, ed è la distinzione che regge la specie a chilometri: una
 * scadenza a odometro su un mezzo che non si trova più non è una scadenza tranquilla, è una
 * scadenza che non si sa giudicare — e mostrarla come verde sarebbe una risposta inventata.
 *
 * Una scadenza **una volta sola già chiusa** non ha stato perché non è più una scadenza: la riga si
 * è esaurita, e continuare a mostrarla la farebbe sembrare qualcosa da fare.
 */
export function scheduleStatus(
  schedule: MaintenanceSchedule,
  odometers: OdometerByVehicleId,
): ExpiryStatus | null {
  if (schedule.completedAt !== undefined) return null
  if (schedule.dueDate !== undefined) return expiryInfo(schedule.dueDate)
  return odometerExpiryInfo(schedule.dueOdometerKm, odometers.get(schedule.subjectId))
}

/**
 * La scadenza peggiore di un gruppo: è quella che la pastiglia sulla scheda del mezzo mostra.
 *
 * **A parità di gravità vince la più urgente**, e il pareggio non è raro: su un mezzo con due
 * scadenze entrambe passate, «quale delle due mostrare» deve avere una risposta. Senza questa
 * regola la risposta sarebbe «quella che Dexie ha restituito per prima», e la pastiglia potrebbe
 * cambiare da sola fra due aperture della stessa schermata.
 *
 * L'urgenza mette in fila anche cose di unità diverse — giorni e chilometri — ed è definita più
 * sotto con la sua approssimazione dichiarata.
 */
export function worstScheduleStatus(
  schedules: readonly MaintenanceSchedule[],
  odometers: OdometerByVehicleId,
): ExpiryStatus | null {
  let worst: ExpiryStatus | null = null
  let worstSeverity = -1
  let worstUrgency = Number.POSITIVE_INFINITY

  for (const schedule of schedules) {
    const status = scheduleStatus(schedule, odometers)
    if (!status) continue
    const severity = EXPIRY_SEVERITY[status.level]
    const urgency = scheduleUrgency(schedule, odometers)
    if (severity > worstSeverity || (severity === worstSeverity && urgency < worstUrgency)) {
      worst = status
      worstSeverity = severity
      worstUrgency = urgency
    }
  }
  return worst
}

/**
 * Quanto una scadenza è urgente, come numero ordinabile: **più basso viene prima**.
 *
 * Serve a mettere in fila cose che non hanno la stessa unità. Le scadenze a calendario si ordinano
 * per data, che è la cosa naturale; quelle a chilometri non hanno una data e vanno **intercalate**,
 * non buttate in fondo — un tagliando che scade fra 400 km è più urgente di un bollo che scade fra
 * tre mesi, e mostrarlo dopo sarebbe l'errore che il riquadro esiste per non fare.
 *
 * Si converte quindi il rimanente in **giorni equivalenti**, con una velocità di percorrenza
 * dichiarata. È una stima e va detto: nessuno sa a che ritmo quel mezzo macinerà strada, e ricavarlo
 * dai viaggi passati è un calcolo che appartiene ai report del blocco 8. Serve solo a ordinare, mai
 * a mostrare una data — quello che si mostra restano i chilometri.
 */
export const ASSUMED_KM_PER_DAY = 150

export function scheduleUrgency(
  schedule: MaintenanceSchedule,
  odometers: OdometerByVehicleId,
): number {
  if (schedule.completedAt !== undefined) return Number.POSITIVE_INFINITY
  if (schedule.dueDate !== undefined) {
    const info = expiryInfo(schedule.dueDate)
    return info?.days ?? Number.POSITIVE_INFINITY
  }
  const info = odometerExpiryInfo(schedule.dueOdometerKm, odometers.get(schedule.subjectId))
  // Una scadenza che non si sa giudicare va in fondo, non in cima: non è urgente, è ignota.
  return info === null ? Number.POSITIVE_INFINITY : info.km / ASSUMED_KM_PER_DAY
}

/** Le scadenze in ordine di urgenza, la più pressante in cima. */
export function byUrgency(
  schedules: readonly MaintenanceSchedule[],
  odometers: OdometerByVehicleId,
): MaintenanceSchedule[] {
  return [...schedules].sort(
    (a, b) => scheduleUrgency(a, odometers) - scheduleUrgency(b, odometers),
  )
}
