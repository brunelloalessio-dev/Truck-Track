import { EXPIRY_SOON_DAYS } from '@/lib/expiry'
import { byUrgency, scheduleStatus, type OdometerByVehicleId } from './scheduleStatus'
import type { MaintenanceSchedule } from '@/entities/maintenance'

/**
 * Le incombenze: che cosa scade **entro trenta giorni**, e tutto quello che è già passato.
 *
 * La soglia è la stessa di `EXPIRY_SOON_DAYS` e si legge di là invece di riscriverla: due numeri in
 * due file divergono, e la pastiglia sul mezzo direbbe «a posto» mentre il cruscotto elenca la
 * stessa scadenza fra le cose da fare.
 *
 * Funzione pura, e serve: la selezione è la parte che si può sbagliare in silenzio — una scadenza
 * che non compare non lascia traccia, e nessuno se ne accorge finché non è tardi.
 */
export function upcomingDuties(
  schedules: readonly MaintenanceSchedule[],
  odometers: OdometerByVehicleId,
): MaintenanceSchedule[] {
  const selected = schedules.filter((schedule) => {
    const status = scheduleStatus(schedule, odometers)
    // `null` resta fuori, e comprende due casi diversi che qui si comportano uguale: una scadenza
    // una-volta-sola già chiusa, e una a chilometri di cui non si conosce l'odometro. Nessuna delle
    // due è «da fare entro trenta giorni», e mostrarle qui riempirebbe di rumore l'unico posto che
    // deve restare leggibile a colpo d'occhio.
    return status !== null && status.level !== 'ok'
  })
  return byUrgency(selected, odometers)
}

/** La soglia, riesportata dove le incombenze si spiegano: è la stessa e non una seconda. */
export { EXPIRY_SOON_DAYS }
