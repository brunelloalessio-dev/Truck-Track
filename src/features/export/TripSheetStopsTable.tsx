import { weight } from '@/lib/format'
import { windowLabel } from '@/services/export/schedule'
import type { StopView } from '@/services/export/stopLabels'

export interface TripSheetStopsTableProps {
  views: StopView[]
  /** Un garage non ha carico né finestre orarie: le colonne non compaiono. */
  business: boolean
}

const CELL = 'border border-black px-2 py-1 align-top text-left'

/** Le tappe di un giro, con l'orario previsto se il percorso lo permette («—» altrimenti). */
export function TripSheetStopsTable({ views, business }: TripSheetStopsTableProps) {
  return (
    <table className="w-full border-collapse text-[13px]">
      <thead>
        <tr>
          <th className={CELL}>N.</th>
          <th className={CELL}>Tappa</th>
          <th className={CELL}>Arrivo</th>
          <th className={CELL}>Sosta</th>
          {business && <th className={CELL}>Finestra</th>}
          {business && <th className={CELL}>Carico</th>}
          <th className={CELL}>Note</th>
          <th className={`${CELL} w-16`}>Fatto</th>
        </tr>
      </thead>
      <tbody>
        {views.map((view) => (
          <tr key={view.stop.id}>
            <td className={`${CELL} tnum`}>{view.position}</td>
            <td className={CELL}>
              <span className="font-medium">{view.stop.label}</span>
              {view.stop.address !== view.stop.label && <div>{view.stop.address}</div>}
            </td>
            <td className={`${CELL} tnum`}>{view.arrival ?? '—'}</td>
            <td className={`${CELL} tnum`}>{view.stop.serviceMinutes} min</td>
            {business && <td className={`${CELL} tnum`}>{windowLabel(view.stop) ?? '—'}</td>}
            {business && (
              <td className={`${CELL} tnum`}>
                {view.stop.demandKg > 0 ? weight(view.stop.demandKg) : '—'}
              </td>
            )}
            <td className={CELL}>{view.stop.notes ?? ''}</td>
            <td className={CELL} />
          </tr>
        ))}
      </tbody>
    </table>
  )
}
