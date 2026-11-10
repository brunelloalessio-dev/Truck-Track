import { dateShort, duration, euro, km, num } from '@/lib/format'
import { PrintHeader } from './PrintHeader'
import { costSummaryRows } from './costSummaryRows'
import type { CostBreakdown } from '@/entities/pricing'
import type { TripExportInput } from '@/services/export/types'

export interface CostSummaryPrintProps {
  input: TripExportInput
}

interface Column {
  header: string
  cell: (cost: CostBreakdown) => string
}

const CELL = 'border border-black px-2 py-1 align-top'

/**
 * Il riepilogo costi da stampare. **Le colonne sono le voci che il titolare paga**
 * (`activeItems`, [D39]): un garage non mostra autista né costo fisso, perché due colonne a zero
 * direbbero «hai un autista che costa niente». I prezzi sono quelli **alla data del viaggio**
 * ([D33]), e la carta lo dice: il carburante di un viaggio di marzo non si rilegge a quello di oggi.
 */
export function CostSummaryPrint({ input }: CostSummaryPrintProps) {
  const { activeItems, trip, company } = input
  const rows = costSummaryRows(input)
  const perPerson = company.kind === 'personal' && (trip.people ?? 0) > 1

  const columns: Column[] = [
    { header: 'Distanza', cell: (c) => km(c.distanceM) },
    { header: 'Guida', cell: (c) => duration(c.durationS) },
    { header: 'Carburante ed energia', cell: (c) => euro(c.fuelCost) },
    { header: 'Usura e manutenzione', cell: (c) => euro(c.kmCost) },
    { header: 'Pedaggi stimati', cell: (c) => euro(c.tollCost) },
    ...(activeItems.driverCost
      ? [{ header: 'Autista', cell: (c: CostBreakdown) => euro(c.driverCost) }]
      : []),
    ...(activeItems.fixedCost
      ? [{ header: 'Costo fisso', cell: (c: CostBreakdown) => euro(c.fixedCost) }]
      : []),
    { header: 'Totale', cell: (c) => euro(c.total) },
    { header: 'CO₂', cell: (c) => `${num(c.co2Kg)} kg` },
  ]
  const notes = rows.filter((row) => row.note !== null)
  const total = rows.at(-1)

  return (
    <article>
      <PrintHeader input={input} title="Riepilogo costi" />

      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr>
            <th className={`${CELL} text-left`}>Mezzo</th>
            {columns.map((column) => (
              <th key={column.header} className={`${CELL} text-right`}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className={row.key === 'total' ? 'font-semibold' : undefined}>
              <td className={`${CELL} text-left`}>{row.label}</td>
              {columns.map((column) => (
                <td key={column.header} className={`${CELL} text-right tnum`}>
                  {row.cost === null ? '—' : column.cell(row.cost)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {perPerson && total?.cost && (
        <p className="mt-3 text-[15px]">
          A testa, in {trip.people}: <strong>{euro(total.cost.total / (trip.people ?? 1))}</strong>
        </p>
      )}

      {notes.length > 0 && (
        <ul className="mt-3 text-[13px] list-disc ps-5">
          {notes.map((row) => (
            <li key={row.key}>{row.key === 'total' ? row.note : `${row.label}: ${row.note}`}</li>
          ))}
        </ul>
      )}

      <p className="mt-4 text-[13px]">
        Costi valorizzati ai prezzi del carburante in vigore il {dateShort(trip.date)}, data del
        viaggio. Pedaggi e consumi sono stime.
      </p>
    </article>
  )
}
