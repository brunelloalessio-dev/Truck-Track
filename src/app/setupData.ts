import { useLiveQuery } from 'dexie-react-hooks'
import { companyRepo, depotRepo, settingsRepo, vehicleRepo } from '@/db/repositories'
import { pickActiveCompanyId } from '@/lib/activeCompany'

/**
 * Che cosa manca ancora perché si possa pianificare un viaggio.
 *
 * **Non esiste un campo «primo avvio completato», ed è una scelta.** `Settings` è una riga sola per
 * tutte le aziende, quindi un avanzamento legato a *un* titolare non ci appartiene (CLAUDE.md); e
 * `src/lib/localValue.ts` sopravvivrebbe a uno sfratto del browser **nascondendolo**, che è
 * precisamente il difetto tolto da [D28](../../docs/work-plan/00-decisioni-tecniche.md) — il
 * ragionamento per esteso è in `src/db/startup.ts`. La domanda ha già la propria risposta
 * nell'archivio: un titolare, una sede, un mezzo.
 */
export interface SetupProgress {
  /** Il titolare su cui si sta misurando: quello attivo, con lo stesso ripiego di tutta l'app. */
  companyId?: string
  hasCompany: boolean
  hasDepot: boolean
  hasVehicle: boolean
}

/** Non manca più niente: si può creare un viaggio. */
export function setupComplete(progress: SetupProgress): boolean {
  return progress.hasCompany && progress.hasDepot && progress.hasVehicle
}

/**
 * **Restituisce `undefined` finché l'archivio non ha risposto**, e non è un dettaglio: gli altri
 * hook di lettura ripiegano su `[]`, che è indistinguibile da «non ce n'è nessuno». Chi decidesse
 * su quel valore mostrerebbe «ti manca una sede» a chi ne ha tre, per la frazione di secondo che
 * serve a Dexie — è la stessa trappola che `TripFormDialog` documenta sul proprio precompilamento.
 *
 * **Una `useLiveQuery` sola per tutte e quattro le letture**, non quattro sottoscrizioni: così le
 * risposte non possono arrivare in momenti diversi, e un riquadro che dice «manca il mezzo» non
 * compare mezzo secondo prima di sapere se esiste un titolare.
 *
 * **Sede e mezzo si contano solo se attivi.** Qui si sceglie se si può partire, non si conta un
 * consuntivo: una sede archiviata lascia «Crea e pianifica» spento, quindi per questa domanda non
 * esiste — [D32](../../docs/work-plan/00-decisioni-tecniche.md).
 */
export function useSetupProgress(): SetupProgress | undefined {
  return useLiveQuery(async () => {
    const [settings, companies] = await Promise.all([settingsRepo.get(), companyRepo.list()])
    const companyId = pickActiveCompanyId(settings, companies)
    if (!companyId) return { hasCompany: false, hasDepot: false, hasVehicle: false }

    const [depots, vehicles] = await Promise.all([
      depotRepo.listByCompany(companyId),
      vehicleRepo.listByCompany(companyId),
    ])
    return {
      companyId,
      hasCompany: true,
      hasDepot: depots.some((depot) => depot.archivedAt === null),
      hasVehicle: vehicles.some((vehicle) => vehicle.archivedAt === null),
    }
  }, [])
}
