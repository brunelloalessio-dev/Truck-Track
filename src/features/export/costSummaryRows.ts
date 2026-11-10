import { currentRoute } from '@/services/export/schedule'
import { sumCosts } from '@/services/costs'
import type { CostBreakdown } from '@/entities/pricing'
import type { TripExportInput, TripExportPart } from '@/services/export/types'

/** Una riga del riepilogo: un mezzo, oppure il totale. `cost` assente = «non disponibile». */
export interface CostSummaryRow {
  key: string
  label: string
  cost: CostBreakdown | null
  /** Che cosa dire se i numeri non sono quelli di un percorso valido. */
  note: string | null
}

function partNote(part: TripExportPart): string | null {
  if (part.stops.length === 0) return 'Nessuna tappa.'
  if (part.route === undefined) return 'Percorso non calcolato: costi non disponibili.'
  if (currentRoute(part) === undefined) {
    return "Percorso non aggiornato rispetto alle tappe: costi dell'ultimo calcolo."
  }
  return null
}

/**
 * Le righe del riepilogo costi: **gli stessi numeri del pianificatore**, mai ricalcolati qui.
 * Un mezzo senza percorso ha `cost: null` — in tabella «—», non zero: uno zero si leggerebbe «non
 * è costato niente». Il totale somma i mezzi con un percorso, e **dice quanti ne ha lasciati
 * fuori** (`note`), perché un totale parziale che sembra completo è il difetto da evitare.
 */
export function costSummaryRows(input: TripExportInput): CostSummaryRow[] {
  const rows: CostSummaryRow[] = input.parts.map((part) => ({
    key: part.vehicle.id,
    label: `${part.vehicle.name} (${part.vehicle.plate})`,
    cost: part.route === undefined ? null : part.cost,
    note: partNote(part),
  }))

  const counted = input.parts.filter((part) => part.route !== undefined)
  const missing = input.parts.length - counted.length
  rows.push({
    key: 'total',
    label: input.parts.length > 1 ? 'Totale' : 'Totale del viaggio',
    cost: counted.length === 0 ? null : sumCosts(counted.map((part) => part.cost)),
    note: missing > 0 ? `Esclusi ${missing} mezzi senza percorso calcolato.` : null,
  })
  return rows
}
