/**
 * Quanto ci mette un mezzo a percorrere una distanza, **quando nessuno glielo ha chiesto a un
 * servizio di routing**.
 *
 * Esisteva già, privata dentro `routing.ts`, e serviva al solo ripiego in linea d'aria. Il blocco 6
 * le dà un secondo lettore: la ripartizione fra i mezzi valorizza ogni piano con `computeCost`, che
 * vuole delle ore per calcolare il costo dell'autista, e quelle ore non possono venire da una
 * formula diversa da quella del ripiego. **Due velocità medie per la stessa strada sarebbero due
 * durate diverse per lo stesso giro**, ed è la forma che il blocco 5 ha già tolto ai costi
 * ([D33](../../docs/work-plan/00-decisioni-tecniche.md)).
 *
 * Il modulo non importa niente di proprio: chi lo chiama gli passa il profilo, così la ripartizione
 * non si trascina dietro il client di rete per una moltiplicazione.
 */

/** Il profilo di guida di una tipologia di mezzo, come lo dichiara `VEHICLE_TYPES`. */
export type RoutingProfile = 'driving-car' | 'driving-hgv'

/**
 * Velocità media di ripiego. I mezzi pesanti sono limitati per legge e viaggiano più lenti: sono i
 * due valori che il ripiego usava già, e restano gli stessi perché cambiarli qui cambierebbe la
 * durata di ogni percorso stimato in archivio.
 */
export function fallbackSpeedKmh(profile: RoutingProfile): number {
  return profile === 'driving-hgv' ? 62 : 78
}

/** Da metri a secondi di guida, alla velocità di ripiego del profilo. */
export function estimatedDurationS(distanceM: number, profile: RoutingProfile): number {
  return (distanceM / 1000 / fallbackSpeedKmh(profile)) * 3600
}
