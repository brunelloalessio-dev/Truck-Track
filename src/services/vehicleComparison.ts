import { computeCost } from './costs'
import type { ActiveCostItems, CompanySettings, CostBreakdown, FuelPrice } from '@/entities/pricing'
import type { IsoDate, Vehicle } from '@/entities/types'

/**
 * «Con quale mezzo mi conviene fare questo viaggio».
 *
 * **L'itinerario si riceve, non si calcola** — ed è il vincolo che dà forma a tutta la funzione.
 * Distanza e durata arrivano già fatte da chi chiama, una volta sola, e qui si valorizzano N volte.
 * Non è una comodità: la chiave di cache di `calculateRoute` contiene `restrictionsOf(vehicle)` —
 * altezza, larghezza, lunghezza, massa, carico per asse — **anche sul profilo `driving-car`, dove
 * quei valori non vengono nemmeno spediti a OpenRouteService**. Tre automobili di misure diverse
 * sullo stesso itinerario produrrebbero quindi tre richieste HTTP con corpo identico e tre risposte
 * uguali, bruciando tre volte la quota per un confronto solo. Chiamare `calculateRoute` per mezzo
 * sarebbe la forma più naturale e la più sbagliata.
 *
 * **L'eccezione dello Step 15 esiste e qui non si applica.** Se i mezzi avessero vincoli di sagoma
 * diversi il percorso cambierebbe davvero, e le chiamate sarebbero più di una; ma un garage
 * personale contiene solo tipologie con profilo `driving-car`, che sulla strada seguono lo stesso
 * itinerario. Il giorno in cui un garage potesse contenere un mezzo pesante, questa riga è quella
 * da rileggere.
 *
 * **Il costo lo calcola `computeCost` e nient'altro.** Fino al blocco 5 esisteva una seconda
 * formula in `optimizer.ts`, e la conseguenza era che l'ottimizzatore assegnava le tappe a costi
 * diversi da quelli poi rendicontati. Un comparatore con una formula propria ricreerebbe quel
 * difetto nel punto in cui si vede di più: due schermate che, sullo stesso viaggio e sullo stesso
 * mezzo, dicono due numeri.
 *
 * Funzione pura: nessun React, nessun Dexie, niente orologio.
 */
export interface VehicleComparisonInput {
  /** I mezzi da confrontare. Un elenco vuoto restituisce un elenco vuoto. */
  vehicles: readonly Vehicle[]
  rates: CompanySettings
  fuelPrices: readonly FuelPrice[]
  /** Le voci che questo titolare paga: su un garage, né fisso né autista. */
  activeItems: ActiveCostItems
  /** La data del viaggio, non «oggi»: il carburante si paga al prezzo di quel giorno — [D33]. */
  date: IsoDate
  distanceM: number
  durationS: number
  serviceMinutes?: number
  /**
   * In quanti si viaggia. Assente = non dichiarato, e allora il costo a persona **non si calcola
   * affatto** invece di ripetere il totale: chi non ha compilato il campo non ha detto di essere
   * solo.
   */
  people?: number
}

export interface VehicleComparisonRow {
  vehicle: Vehicle
  /** Il conto intero, voce per voce: litri, kWh, durata e CO₂ stanno qui dentro. */
  cost: CostBreakdown
  /** Euro al chilometro su **questo** itinerario. `null` se la distanza è zero. */
  costPerKm: number | null
  /** Euro a testa. `null` quando le persone non sono dichiarate. */
  costPerPerson: number | null
  /**
   * Quanto costa **in più** del più conveniente, in euro. Zero sul vincitore.
   *
   * È il numero che la casella dello Step 15 chiede per nome: «12,40 € in meno» dice più di un
   * primo posto, perché una classifica non distingue un margine di due euro da uno di duecento.
   */
  extraCost: number
  /**
   * Il più conveniente. **Può esserlo più di uno**: due mezzi identici costano identico, e
   * scegliere un vincitore fra due pari sarebbe inventare una differenza che i numeri non hanno.
   * Chi disegna lo dica — «a pari merito» — invece di mostrarne uno solo.
   */
  cheapest: boolean
}

/**
 * Il prospetto, dal più conveniente al meno.
 *
 * L'ordinamento è per costo **totale** e non per €/km, e la differenza non è accademica: è la
 * stessa distinzione di [D34](../../docs/work-plan/00-decisioni-tecniche.md). Il €/km serve a
 * scegliere fra due mezzi *a parità di percorso*, ed è esattamente il caso qui — ma il numero che
 * si paga davvero è il totale, e su un plug-in i due possono ordinare diversamente, perché la parte
 * elettrica si esaurisce dopo un tot di chilometri e il €/km medio dipende da quanti se ne fanno.
 * Ordinare per totale su una distanza dichiarata è l'unica risposta che non cambia significato.
 */
export function compareVehicles({
  vehicles,
  rates,
  fuelPrices,
  activeItems,
  date,
  distanceM,
  durationS,
  serviceMinutes = 0,
  people,
}: VehicleComparisonInput): VehicleComparisonRow[] {
  if (vehicles.length === 0) return []

  const distanceKm = distanceM / 1000

  const rows = vehicles.map((vehicle) => {
    const cost = computeCost({
      vehicle,
      rates,
      fuelPrices,
      activeItems,
      date,
      distanceM,
      durationS,
      serviceMinutes,
    })
    return {
      vehicle,
      cost,
      costPerKm: distanceKm > 0 ? cost.total / distanceKm : null,
      costPerPerson: people !== undefined && people > 0 ? cost.total / people : null,
      extraCost: 0,
      cheapest: false,
    }
  })

  rows.sort((a, b) => a.cost.total - b.cost.total)

  const best = rows[0].cost.total
  for (const row of rows) {
    row.extraCost = row.cost.total - best
    // Il confronto è sull'uguaglianza esatta e non su una soglia: due mezzi con gli stessi numeri
    // producono lo stesso totale bit per bit, perché `computeCost` è pura e riceve gli stessi
    // argomenti. Una tolleranza qui inventerebbe pareggi fra mezzi che pari non sono.
    row.cheapest = row.cost.total === best
  }

  return rows
}
