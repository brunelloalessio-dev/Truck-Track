import { db } from './db'
import { nowIso } from '@/lib/id'
import type { ID } from '@/entities/types'

/**
 * L'unica scrittura del blocco 6, e tocca **tre tabelle insieme**.
 *
 * Accettare una ripartizione non è aggiornare un campo: riscrive il mezzo di ogni tappa, l'ordine
 * di tutte, l'elenco dei mezzi del viaggio, e butta via gli itinerari calcolati. Fatta a pezzi
 * lascerebbe stati che nessuna schermata sa leggere — le tappe su mezzi che il viaggio non ha, o un
 * percorso che descrive un giro che non esiste più — quindi sta in una transazione sola.
 *
 * Vive in un file suo perché `repositories.ts` è a 329 righe e H3 ne concede 350: è la quinta
 * uscita, e il percorso di import resta `@/db/repositories` come per le altre quattro.
 */

/** Il piano da scrivere: mezzo per mezzo, le tappe **nell'ordine in cui le tocca**. */
export interface AssignmentToApply {
  tripId: ID
  byVehicle: { vehicleId: ID; stopIds: ID[] }[]
  /** Le tappe che restano senza mezzo: perdono l'assegnazione che avevano, non la tengono. */
  unassignedStopIds: ID[]
}

export const assignmentRepo = {
  /**
   * Il viaggio torna ad avere **un mezzo solo**, o nessuno: è ciò che fa il menu del pianificatore.
   *
   * **Le tappe perdono il mezzo che avevano**, ed è la parte che non si vede finché non morde. Dopo
   * una ripartizione ogni tappa porta scritto il proprio mezzo: cambiare quello del viaggio senza
   * toccarle le lascerebbe assegnate a un mezzo che il viaggio non ha più — tutte «senza mezzo» in
   * un colpo solo, sotto un mezzo nuovo con zero tappe. Si cancella con `undefined` esplicito,
   * perché con un mezzo solo l'assenza **è** l'assegnazione ([D34](../../docs/work-plan/00-decisioni-tecniche.md)).
   *
   * Le tre scritture stanno in una transazione per la stessa ragione di `apply`: a metà
   * lascerebbero stati che nessuna schermata sa leggere.
   */
  async assignWholeTrip(tripId: ID, vehicleId?: ID): Promise<void> {
    await db.transaction('rw', [db.trips, db.stops, db.routes], async () => {
      const stops = await db.stops.where('tripId').equals(tripId).toArray()
      await Promise.all(
        stops.map((stop) => db.stops.update(stop.id, { assignedVehicleId: undefined })),
      )
      await db.trips.update(tripId, {
        vehicleIds: vehicleId ? [vehicleId] : [],
        updatedAt: nowIso(),
      })
      await db.routes.where('tripId').equals(tripId).delete()
    })
  },

  /**
   * Scrive la ripartizione accettata.
   *
   * **I mezzi rimasti senza tappe escono dal viaggio.** Un mezzo che non porta niente non fa parte
   * del giro, e lasciarlo in `vehicleIds` significherebbe mostrarlo per sempre in un elenco
   * raggruppato, con zero tappe e zero costi, senza che nessuno sappia perché è lì. Chi lo rivuole
   * gli sposta sopra una tappa dalla schermata di ripartizione.
   *
   * **`seq` resta un ordine totale sul viaggio**, non uno per mezzo: è la chiave con cui le tappe si
   * leggono ovunque nel progetto, e spezzarla in ordini paralleli vorrebbe dire cambiare ogni
   * lettura. I gruppi si susseguono, e dentro ciascuno l'ordine è quello del piano.
   *
   * **I percorsi si cancellano tutti**, ed è la stessa scelta di `setVehicle`: descrivevano un giro
   * che non esiste più. Con la chiave di OpenRouteService configurata questo costa un ricalcolo,
   * ed è il prezzo giusto — tenerli mostrerebbe distanze e costi di una ripartizione precedente
   * accanto alle tappe di quella nuova.
   */
  async apply({ tripId, byVehicle, unassignedStopIds }: AssignmentToApply): Promise<void> {
    const vehicleIds = byVehicle
      .filter((group) => group.stopIds.length > 0)
      .map((group) => group.vehicleId)

    await db.transaction('rw', [db.trips, db.stops, db.routes], async () => {
      let seq = 0
      for (const group of byVehicle) {
        for (const stopId of group.stopIds) {
          await db.stops.update(stopId, { assignedVehicleId: group.vehicleId, seq })
          seq += 1
        }
      }
      for (const stopId of unassignedStopIds) {
        // `undefined` esplicito **cancella** la chiave con `Table.update`, mentre ometterla non
        // sarebbe un'istruzione e lascerebbe in archivio il mezzo di prima: la tappa continuerebbe
        // a risultare assegnata a un mezzo che la ripartizione ha appena scartato.
        await db.stops.update(stopId, { assignedVehicleId: undefined, seq })
        seq += 1
      }

      await db.trips.update(tripId, { vehicleIds, updatedAt: nowIso() })
      await db.routes.where('tripId').equals(tripId).delete()
    })
  },
}
