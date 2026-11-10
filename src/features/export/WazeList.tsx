import { wazeLink } from '@/services/export/shareLinks'
import type { ExportBase } from '@/services/export/buildExportInput'
import { ShareLinkRow } from './ShareLinkRow'

/** Un collegamento Waze per tappa: Waze non accetta tappe intermedie. */
export function WazeList({ base }: { base: ExportBase }) {
  const stops = [...base.parts.flatMap((part) => part.stops), ...base.unassignedStops]
  return (
    <ul className="space-y-1">
      {stops.map((stop, index) => (
        <ShareLinkRow key={stop.id} href={wazeLink(stop)} label={`${index + 1}. ${stop.label}`} />
      ))}
    </ul>
  )
}
