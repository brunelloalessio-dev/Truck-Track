import { isoDay } from '@/lib/day'
import type { MaintenanceRecord } from '@/entities/maintenance'
import type { ID, IsoDate } from '@/entities/types'

/**
 * Quanto è costato davvero tenere un mezzo, per chilometro percorso.
 *
 * **È un confronto, non un ingrediente del calcolo** — deciso dal committente il 19 agosto 2026,
 * [D33](../../docs/work-plan/00-decisioni-tecniche.md). `Vehicle.costPerKmExtra` resta il valore
 * che `computeCost` usa, scritto a mano, e questo numero gli si affianca: chi vede uno scarto
 * decide se correggere il campo. La strada opposta — sostituirlo quando il registro ha dei dati —
 * è stata valutata e scartata dal committente, perché un mezzo con le spese registrate a metà
 * risulterebbe **più economico** di uno per cui nessuno ha registrato niente, e sarebbe un errore
 * che si presenta come una precisione.
 *
 * Funzione pura, senza React né Dexie: la finestra e i chilometri arrivano già calcolati da chi
 * chiama, che è l'unico che sa quali viaggi guardare.
 */

/** Un viaggio del mezzo, ridotto a ciò che serve qui: quando, e quanti chilometri. */
export interface VehicleTripDistance {
  date: IsoDate
  km: number
}

export interface ActualCostPerKm {
  /**
   * Il numero, in €/km, oppure `null` quando non si può calcolare: nessun chilometro percorso,
   * oppure nessuna spesa con un importo. **`null` e non zero**, perché «non lo so» e «non è
   * costato niente» sono due risposte diverse e mostrarle uguali sarebbe la peggiore delle due.
   */
  costPerKm: number | null
  /** Gli euro trovati nella finestra. */
  amount: number
  /** I chilometri percorsi nella finestra. */
  km: number
  /** Quante voci di registro hanno concorso: senza, il numero non si può giudicare. */
  records: number
  /** Il primo e l'ultimo giorno considerati, `null` se il mezzo non ha viaggi. */
  from: IsoDate | null
  to: IsoDate | null
}

/**
 * Il costo reale al chilometro di un mezzo, sulla finestra dei suoi viaggi.
 *
 * **La finestra è lo storico del mezzo, dal primo viaggio all'ultimo**, e non «gli ultimi dodici
 * mesi» o un altro intervallo scelto a tavolino. Il motivo è che il denominatore sono chilometri
 * che questa applicazione conosce solo attraverso i viaggi registrati: prendere le spese di un
 * periodo più largo di quello in cui si conoscono i chilometri gonfierebbe il numero senza che
 * nulla lo segnali. I due estremi si restituiscono proprio perché **un €/km senza il periodo su
 * cui è calcolato non si legge**.
 *
 * **Entrano tutte le voci intestate al mezzo**, comprese assicurazione, bollo e revisione, che
 * scadono col calendario e non coi chilometri — è la scelta del committente. Il limite che ne
 * consegue va conosciuto: un mezzo fermo per mezzo periodo mostra un €/km alto perché le spese a
 * calendario sono corse lo stesso, ed è il motivo per cui `records` e la finestra si mostrano
 * accanto al numero invece di lasciarlo solo. Patenti, CQC e voci dell'azienda non entrano: non
 * sono del mezzo, e nessun chilometro le consuma.
 *
 * Una voce **senza importo** non conta come zero: viene esclusa anche dal conteggio, perché una
 * CQC rinnovata senza scontrino è una scadenza chiusa e non una spesa nulla — il modello ammette
 * l'importo assente proprio per questo.
 */
export function actualCostPerKm(
  records: readonly MaintenanceRecord[],
  vehicleId: ID,
  trips: readonly VehicleTripDistance[],
): ActualCostPerKm {
  const empty: ActualCostPerKm = {
    costPerKm: null,
    amount: 0,
    km: 0,
    records: 0,
    from: null,
    to: null,
  }
  if (trips.length === 0) return empty

  let from = isoDay(trips[0].date)
  let to = from
  let km = 0
  for (const trip of trips) {
    const day = isoDay(trip.date)
    if (day < from) from = day
    if (day > to) to = day
    km += trip.km
  }

  let amount = 0
  let counted = 0
  for (const record of records) {
    if (record.subjectKind !== 'vehicle' || record.subjectId !== vehicleId) continue
    if (record.amount === undefined) continue
    const day = isoDay(record.date)
    if (day < from || day > to) continue
    amount += record.amount
    counted += 1
  }

  return {
    costPerKm: km > 0 && counted > 0 ? amount / km : null,
    amount,
    km,
    records: counted,
    from,
    to,
  }
}
