import { exportWarnings } from '@/services/export/exportWarnings'
import type { TripExportInput } from '@/services/export/types'
import { PrintHeader } from './PrintHeader'
import { TripSheetPart } from './TripSheetPart'

export interface TripSheetPrintProps {
  input: TripExportInput
}

/**
 * Il foglio di viaggio da stampare: un foglio per mezzo con le sue tappe, più — se ce ne sono —
 * le tappe che nessun mezzo porta, e le avvertenze dei generatori (percorso da ricalcolare, orari
 * non disponibili): chi riceve la carta non vede i banner del pianificatore.
 */
export function TripSheetPrint({ input }: TripSheetPrintProps) {
  const warnings = exportWarnings(input)
  const parts = input.parts.filter((part) => part.stops.length > 0)

  return (
    <article>
      <PrintHeader input={input} title="Foglio di viaggio" />

      {warnings.length > 0 && (
        <ul className="print-avoid-break mb-4 border border-black p-2 text-[13px]">
          {warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      )}

      {parts.map((part, index) => (
        <TripSheetPart key={part.vehicle.id} input={input} part={part} breakBefore={index > 0} />
      ))}

      {input.unassignedStops.length > 0 && (
        <section className={parts.length > 0 ? 'print-break' : undefined}>
          <h2 className="text-[17px] font-semibold mb-1">Tappe senza un mezzo</h2>
          <ul className="text-[15px] list-disc ps-5">
            {input.unassignedStops.map((stop) => (
              <li key={stop.id}>
                {stop.label}
                {stop.address !== stop.label && ` — ${stop.address}`}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}
