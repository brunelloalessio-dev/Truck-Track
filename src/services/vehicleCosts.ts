import type { Stop } from '@/entities/types'

/**
 * Minuti di sosta totali di un elenco di tappe, cioè quanto in più `computeCost` deve pagare
 * all'autista oltre alla guida — vedi `CostInput.serviceMinutes` in `src/services/costs.ts`.
 *
 * Era la stessa riduzione scritta a mano in sei punti diversi (`analytics.ts`, `useTripPlanner.ts`,
 * `assignmentRun.ts`, `assignment.ts`), e in un settimo punto (`useVehicleStats.ts`) mancava del
 * tutto: due viste sullo stesso mezzo mostravano due totali. Ogni chiamante mantiene il proprio
 * filtro sulle tappe — quali appartengono a questo percorso, a questo mezzo, a questo giro — e passa
 * qui solo la somma finale.
 */
export function sumServiceMinutes(stops: readonly Stop[]): number {
  return stops.reduce((sum, stop) => sum + stop.serviceMinutes, 0)
}
