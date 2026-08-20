/**
 * Confronto fra il consumo **dichiarato** sul mezzo e quello con cui i suoi viaggi sono stati
 * valorizzati.
 *
 * **«Effettivo» non vuol dire «rilevato dai viaggi»**, ed è la precisazione che il blocco 9 rende
 * necessaria: i litri che arrivano qui escono da `energyUse`, che dà la precedenza a
 * `actualConsumptionKmPerL` — un numero **scritto a mano** da chi tiene i pieni, non una misura che
 * i percorsi producano. Finché quel campo è vuoto i litri si ricavano dal dichiarato stesso e lo
 * scarto è **sempre zero**, su ogni mezzo termico: il confronto ha un senso solo dove un consumo
 * reale è stato inserito, e a non mostrarlo altrimenti pensa `VehicleConsumptionComparison`.
 *
 * Funzione pura — nessun React, nessun Dexie — sullo stesso principio di `computeCost`: riceve
 * solo numeri già calcolati altrove (`useVehicleStats` somma i litri e i chilometri da
 * `CostBreakdown`) e non tocca il costo che entra nei report. Resta un confronto, come
 * `VehicleCostComparison` sull'usura — [D33](../../docs/work-plan/00-decisioni-tecniche.md): uno
 * scostamento oltre soglia segnala che vale la pena controllare, non corregge niente da solo.
 */

/**
 * Scostamento percentuale oltre il quale il consumo dichiarato smette di somigliare a quello
 * reale, in entrambe le direzioni. Un mezzo che consuma il 15% in più o in meno di quanto
 * dichiarato vale un controllo: sotto soglia è la normale variabilità di carico e percorso.
 */
export const CONSUMPTION_ANOMALY_THRESHOLD_PERCENT = 15

export interface ConsumptionAnomaly {
  /** Chilometri per litro ricavati dai viaggi reali. `null` senza dati sufficienti. */
  actualKmPerL: number | null
  /**
   * Di quanto il dichiarato si scosta dal reale, in percentuale del reale. Positivo quando il
   * dichiarato è più ottimistico (promette più km per litro di quanti il mezzo ne faccia davvero).
   */
  deltaPercent: number | null
  /** `true` oltre `CONSUMPTION_ANOMALY_THRESHOLD_PERCENT`, in entrambe le direzioni. */
  anomalous: boolean
}

/**
 * `totalFuelLiters` e `totalKm` vengono dagli stessi viaggi già calcolati — su un mezzo elettrico i
 * litri restano sempre a zero, e la funzione risponde `null` invece di dividere per zero: non è un
 * dato mancante da riempire con un ripiego, è un confronto che per quel mezzo non ha termine.
 */
export function consumptionAnomaly(
  declaredKmPerL: number,
  totalFuelLiters: number,
  totalKm: number,
): ConsumptionAnomaly {
  if (totalKm <= 0 || totalFuelLiters <= 0) {
    return { actualKmPerL: null, deltaPercent: null, anomalous: false }
  }

  const actualKmPerL = totalKm / totalFuelLiters
  const deltaPercent = ((declaredKmPerL - actualKmPerL) / actualKmPerL) * 100

  return {
    actualKmPerL,
    deltaPercent,
    anomalous: Math.abs(deltaPercent) > CONSUMPTION_ANOMALY_THRESHOLD_PERCENT,
  }
}
