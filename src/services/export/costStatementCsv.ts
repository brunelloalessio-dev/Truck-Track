import { csvNum, toCsv, type CsvCell } from './csv'
import { currentRoute } from './schedule'
import { isoDay } from '@/lib/day'
import { sumCosts } from '@/services/costs'
import type { CostBreakdown } from '@/entities/pricing'
import type { TripExportInput, TripExportPart } from './types'

/**
 * CSV del rendiconto dei costi: una riga per mezzo e una di totale.
 *
 * **Non ricalcola niente.** Ogni numero è un campo del `CostBreakdown` che il chiamante ha già in
 * mano — quello che `computeCost` ha prodotto con la **data del viaggio** e le **voci attive** del
 * titolare ([D33](../../../docs/work-plan/00-decisioni-tecniche.md), [D39](../../../docs/work-plan/00-decisioni-tecniche.md)) —
 * e la riga di totale è `sumCosts` di quelle stesse righe, come il totale a video del pianificatore.
 * Un rendiconto che si calcolasse da sé, o che dimenticasse `date` e `activeItems`, mostrerebbe
 * cifre diverse da quelle della schermata da cui è uscito: ed è il genere di divergenza che nessuno
 * va a cercare, perché entrambe le cifre sembrano giuste.
 *
 * **Le voci spente non compaiono.** Su un garage personale costo fisso e autista non si pagano, e
 * la schermata non le disegna: due colonne a zero direbbero «questo viaggio ha un autista che costa
 * niente», che è falso in un modo difficile da smentire. Il costo a testa compare solo su un
 * viaggio personale con almeno due persone, come a video.
 *
 * **Un mezzo senza percorso ha celle vuote, non zeri**: `emptyCost()` è zero su ogni campo, e uno
 * zero in un rendiconto si legge «non è costato niente». Con un percorso **non più valido** i numeri
 * sono quelli dell'ultimo calcolo — come a video, dove il pianificatore lo segnala — e la colonna
 * «Avvertenze» lo dice nella riga: chi riceve il file non vede il banner.
 *
 * Unità: i chilometri e i minuti si convertono da metri e secondi qui — `format.ts` rende stringhe
 * con l'unità attaccata («12,4 km»), non numeri per un foglio di calcolo. È una conversione a mano
 * dichiarata, e l'unità è nell'intestazione di colonna.
 */

const METERS_PER_KILOMETER = 1000
const SECONDS_PER_MINUTE = 60

interface Column {
  header: string
  /** Il valore della colonna per un costo, già con la sua precisione. */
  cell: (cost: CostBreakdown) => CsvCell
}

/** Le colonne numeriche, nell'ordine in cui il rendiconto a video le dà. */
function numericColumns(input: TripExportInput): Column[] {
  const { activeItems } = input
  return [
    { header: 'Distanza (km)', cell: (c) => csvNum(c.distanceM / METERS_PER_KILOMETER, 1) },
    { header: 'Durata guida (min)', cell: (c) => csvNum(c.durationS / SECONDS_PER_MINUTE, 0) },
    { header: 'Carburante (L)', cell: (c) => csvNum(c.fuelLiters, 1) },
    { header: 'Energia (kWh)', cell: (c) => csvNum(c.energyKwh, 1) },
    { header: 'Carburante ed energia (€)', cell: (c) => csvNum(c.fuelCost, 2) },
    { header: 'Usura e manutenzione (€)', cell: (c) => csvNum(c.kmCost, 2) },
    { header: 'Pedaggi stimati (€)', cell: (c) => csvNum(c.tollCost, 2) },
    ...(activeItems.driverCost
      ? [{ header: 'Autista (€)', cell: (c: CostBreakdown) => csvNum(c.driverCost, 2) }]
      : []),
    ...(activeItems.fixedCost
      ? [{ header: 'Costo fisso (€)', cell: (c: CostBreakdown) => csvNum(c.fixedCost, 2) }]
      : []),
    { header: 'Totale (€)', cell: (c) => csvNum(c.total, 2) },
    { header: 'CO₂ (kg)', cell: (c) => csvNum(c.co2Kg, 0) },
  ]
}

/** Che cosa dire di un giro il cui costo non è quello di un percorso valido. */
function partNote(part: TripExportPart): string | null {
  if (part.stops.length === 0) return null
  if (part.route === undefined) return 'Percorso non calcolato: costi non disponibili.'
  if (currentRoute(part) === undefined) {
    return "Percorso non aggiornato rispetto alle tappe: costi dell'ultimo calcolo."
  }
  return null
}

export function buildCostStatementCsv(input: TripExportInput): string {
  const { trip, parts } = input
  const columns = numericColumns(input)
  const perPerson = input.company.kind === 'personal' && (trip.people ?? 0) > 1

  // Viaggio e data, come nel CSV delle tappe: **il costo dipende dalla data** (il prezzo del
  // carburante ha una data — D33), e un rendiconto senza non dice a quale giorno si riferisce.
  const header = [
    'Viaggio',
    'Data',
    'Mezzo',
    'Targa',
    ...columns.map((column) => column.header),
    ...(perPerson ? [`A testa, in ${trip.people} (€)`] : []),
    'Avvertenze',
  ]

  const day = isoDay(trip.date)
  const rows: CsvCell[][] = parts.map((part) => {
    const noRoute = part.route === undefined
    return [
      trip.name,
      day,
      part.vehicle.name,
      part.vehicle.plate,
      ...columns.map((column) => (noRoute ? null : column.cell(part.cost))),
      ...(perPerson ? [noRoute ? null : csvNum(part.cost.total / (trip.people ?? 1), 2)] : []),
      partNote(part),
    ]
  })

  // Il totale è la somma dei mezzi con un costo vero: quelli senza percorso valgono zero in
  // `sumCosts`, ma la riga dice che non sono compresi — altrimenti il totale parrebbe completo.
  // **Se nessun mezzo ha un percorso la riga di totale è vuota, non di zeri**: la regola è la stessa
  // delle righe dei mezzi, e una somma di zeri si leggerebbe «il viaggio non è costato niente».
  const total = sumCosts(parts.map((part) => part.cost))
  const costed = parts.some((part) => part.route !== undefined)
  const uncovered = parts.some((part) => part.stops.length > 0 && part.route === undefined)
  rows.push([
    trip.name,
    day,
    'Totale',
    null,
    ...columns.map((column) => (costed ? column.cell(total) : null)),
    ...(perPerson ? [costed ? csvNum(total.total / (trip.people ?? 1), 2) : null] : []),
    uncovered ? 'Il totale non comprende i mezzi senza percorso calcolato.' : null,
  ])

  return toCsv(header, rows)
}
