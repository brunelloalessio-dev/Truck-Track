import { roundCents } from '@/lib/money'
import { compareVehicles } from './vehicleComparison'
import { exceedsCapacity } from './assignmentConstraints'
import { carrierCost, type CarrierCostResult } from './carrierCost'
import { maxDayHoursOf } from '@/entities/pricing'
import type { ActiveCostItems, CompanySettings, CostBreakdown, FuelPrice } from '@/entities/pricing'
import type { CarrierRateCard } from '@/entities/carrier'
import type { IsoDate, Vehicle } from '@/entities/types'

/**
 * «Conviene darla a un vettore o farla con un mezzo nostro» — [Step 19](../../docs/work-plan/19-confronto-vettore.md).
 *
 * Funzione pura (S3): le tre righe del confronto a partire da ciò che le schermate hanno già.
 *
 * - **Il mezzo proprio non ha una formula qui.** Il conto lo dà `compareVehicles`, cioè
 *   `computeCost`, ed è la regola per cui `costPerKm` fu tolto da `optimizer.ts` (D34): due
 *   schermate che sullo stesso viaggio dicono due numeri. La riga «senza autista» è il totale meno
 *   `CostBreakdown.driverCost`, già separato; quella «con autista» è il totale.
 * - **Il confronto è sull'imponibile**: il costo del mezzo proprio è senza IVA, e confrontare un
 *   lordo con un netto darebbe ragione al mezzo proprio in silenzio. Il vettore si mostra escluso e
 *   incluso IVA, ma `cost` — il numero che si confronta — è l'imponibile.
 * - **Una riga senza un numero onesto non partecipa.** Tariffa, zona o regione mancanti sono
 *   `unavailable`, non zero. Un mezzo che non porta il peso ha il costo ma è escluso dal più
 *   economico (`overCapacity`), con il vincolo condiviso di `assignmentConstraints.ts`.
 * - **Il pedaggio inserito** sostituisce la stima senza toccare `computeCost`: la firma resta
 *   quella, qui si rimpiazza la voce e si rifà la somma, dichiarando quale dei due si è usato.
 */

export type ComparisonLineKey = 'carrier' | 'own' | 'ownWithDriver'

/** Perché una riga non ha un costo da mostrare. Gli stati del vettore sono quelli di `carrierCost`. */
export type UnavailableReason =
  | Exclude<CarrierCostResult['status'], 'ok'>
  /** Nessun mezzo scelto: il mezzo proprio non ha di che calcolare. */
  | 'no_vehicle'

export type TollSource = 'estimated' | 'entered'

export interface ComparisonLine {
  key: ComparisonLineKey
  /** L'**imponibile** in euro, al centesimo. `null` quando `unavailable` dice perché. */
  cost: number | null
  /** Euro al chilo sullo stesso imponibile. `null` quando non c'è `cost`. */
  costPerKg: number | null
  unavailable: UnavailableReason | null
  /** Il mezzo non porta il peso: il costo c'è, ma la riga non entra nel più economico. */
  overCapacity: boolean
  /**
   * Il costo è un **minimo**: il vettore ha voci accessorie non note, che l'imponibile esclude.
   * Una riga parziale può comunque vincere, e chi legge deve saperlo.
   */
  partial: boolean
  /** È fra le più economiche fra le righe che partecipano. Più di una = pari merito. */
  cheapest: boolean
  /** Quanto costa **in più** della più economica, in euro. `null` se la riga non partecipa. */
  extraCost: number | null
  /** La stessa differenza come **frazione** della più economica (0,12 = 12 %). */
  extraRatio: number | null
}

export interface CarrierComparisonInput {
  /** Tutti i listini del vettore: quello in vigore lo sceglie `rateCardAt` alla data. */
  rateCards: readonly CarrierRateCard[]
  /** La regione della destinazione, anche non canonica. */
  region: string | undefined
  weightKg: number
  cashOnDelivery: boolean
  /** Il giorno del viaggio, mai «oggi» — D33. */
  date: IsoDate
  /** Il mezzo proprio da confrontare. Assente = la sua riga dice «nessun mezzo». */
  vehicle: Vehicle | undefined
  rates: CompanySettings
  fuelPrices: readonly FuelPrice[]
  activeItems?: ActiveCostItems
  distanceM: number
  durationS: number
  serviceMinutes?: number
  /** L'importo noto del pedaggio, in euro. Assente = vale la stima di `computeCost`. */
  tollEntered?: number
}

export interface CarrierComparison {
  /** Sempre tre, in quest'ordine: vettore, mezzo proprio, mezzo proprio con autista. */
  lines: [ComparisonLine, ComparisonLine, ComparisonLine]
  /** Il risultato intero del vettore: voci, IVA, avvisi di soglia e di voci non note. */
  carrier: CarrierCostResult
  /** L'IVA del vettore e il totale che si fattura, per mostrarlo escluso **e** incluso. */
  carrierVat: number | null
  carrierGross: number | null
  /** Il conto intero del mezzo proprio, con il pedaggio effettivamente usato. */
  own: CostBreakdown | null
  tollSource: TollSource
  /** Ore di guida più sosta, e il limite dell'azienda. */
  workedHours: number
  maxDayHours: number
  /** `true` = «servono pernottamento o secondo autista, costi non inclusi». */
  overDayLimit: boolean
  /** Il vincitore: la chiave se è uno solo, `null` se nessuna riga partecipa o se c'è parità. */
  winner: ComparisonLineKey | null
}

/** L'avviso quando la giornata supera il limite: il testo è uno solo, lo mostra la schermata. */
export const OVER_DAY_LIMIT_MESSAGE =
  'Servono pernottamento o secondo autista: i costi non sono inclusi.'

function emptyLine(key: ComparisonLineKey): ComparisonLine {
  return {
    key,
    cost: null,
    costPerKg: null,
    unavailable: null,
    overCapacity: false,
    partial: false,
    cheapest: false,
    extraCost: null,
    extraRatio: null,
  }
}

function pricedLine(
  key: ComparisonLineKey,
  cost: number,
  weightKg: number,
  extra: Partial<ComparisonLine> = {},
): ComparisonLine {
  return { ...emptyLine(key), cost, costPerKg: weightKg > 0 ? cost / weightKg : null, ...extra }
}

/** Il conto del mezzo proprio con l'eventuale pedaggio inserito al posto della stima. */
function withEnteredToll(cost: CostBreakdown, tollEntered: number | undefined): CostBreakdown {
  if (tollEntered === undefined) return cost
  const tollCost = Math.max(0, tollEntered)
  return {
    ...cost,
    tollCost,
    total: cost.fuelCost + cost.kmCost + cost.fixedCost + cost.driverCost + tollCost,
  }
}

export function compareCarrierWithOwn(input: CarrierComparisonInput): CarrierComparison {
  const { weightKg } = input
  const tollSource: TollSource = input.tollEntered === undefined ? 'estimated' : 'entered'
  const workedHours = input.durationS / 3600 + (input.serviceMinutes ?? 0) / 60
  const maxDayHours = maxDayHoursOf(input.rates)

  // --- Vettore
  const carrier = carrierCost({
    rateCards: input.rateCards,
    date: input.date,
    region: input.region,
    weightKg,
    cashOnDelivery: input.cashOnDelivery,
  })
  const carrierLine =
    carrier.status === 'ok'
      ? pricedLine('carrier', carrier.breakdown.taxable, weightKg, {
          partial: !carrier.breakdown.complete,
        })
      : { ...emptyLine('carrier'), unavailable: carrier.status }

  // --- Mezzo proprio: la formula è quella di `compareVehicles`, e nessuna copia.
  let own: CostBreakdown | null = null
  let ownLine = emptyLine('own')
  let ownWithDriverLine = emptyLine('ownWithDriver')
  if (input.vehicle === undefined) {
    ownLine = { ...ownLine, unavailable: 'no_vehicle' }
    ownWithDriverLine = { ...ownWithDriverLine, unavailable: 'no_vehicle' }
  } else {
    const [row] = compareVehicles({
      vehicles: [input.vehicle],
      rates: input.rates,
      fuelPrices: input.fuelPrices,
      activeItems: input.activeItems ?? { fixedCost: true, driverCost: true },
      date: input.date,
      distanceM: input.distanceM,
      durationS: input.durationS,
      serviceMinutes: input.serviceMinutes,
    })
    own = withEnteredToll(row.cost, input.tollEntered)
    const overCapacity = exceedsCapacity(input.vehicle, weightKg)
    ownLine = pricedLine('own', roundCents(own.total - own.driverCost), weightKg, { overCapacity })
    ownWithDriverLine = pricedLine('ownWithDriver', roundCents(own.total), weightKg, {
      overCapacity,
    })
  }

  // --- Chi conviene, e di quanto: solo fra le righe che partecipano.
  const lines: [ComparisonLine, ComparisonLine, ComparisonLine] = [
    carrierLine,
    ownLine,
    ownWithDriverLine,
  ]
  const eligible = lines.filter((line) => line.cost !== null && !line.overCapacity)
  const best = eligible.reduce<number | null>(
    (min, line) => (min === null || (line.cost ?? 0) < min ? (line.cost ?? 0) : min),
    null,
  )
  for (const line of lines) {
    if (best === null || line.cost === null || line.overCapacity) continue
    line.cheapest = line.cost === best
    line.extraCost = roundCents(line.cost - best)
    line.extraRatio = best > 0 ? (line.cost - best) / best : null
  }
  const winners = lines.filter((line) => line.cheapest)

  return {
    lines,
    carrier,
    carrierVat: carrier.status === 'ok' ? carrier.breakdown.vat : null,
    carrierGross: carrier.status === 'ok' ? carrier.breakdown.total : null,
    own,
    tollSource,
    workedHours,
    maxDayHours,
    overDayLimit: workedHours > maxDayHours,
    // Con l'autista a zero le due righe del mezzo proprio coincidono: sono un candidato solo.
    winner:
      winners.length === 1
        ? winners[0].key
        : winners.length === 2 && winners.every((line) => line.key !== 'carrier')
          ? 'own'
          : null,
  }
}
