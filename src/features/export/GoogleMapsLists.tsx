import {
  GOOGLE_MAPS_WAYPOINT_LIMITS,
  googleMapsLinks,
  partPath,
} from '@/services/export/shareLinks'
import { vehicleLabel } from '@/services/export/stopLabels'
import type { ExportBase } from '@/services/export/buildExportInput'
import { ShareLinkRow } from './ShareLinkRow'

export interface GoogleMapsListsProps {
  base: ExportBase
  /** Con `true` il tetto di tappe per collegamento è quello da scrivania. */
  desktop: boolean
}

/** I collegamenti Google Maps di ogni giro, divisi quando un solo collegamento non basta. */
export function GoogleMapsLists({ base, desktop }: GoogleMapsListsProps) {
  const limit = desktop ? GOOGLE_MAPS_WAYPOINT_LIMITS.desktop : GOOGLE_MAPS_WAYPOINT_LIMITS.mobile
  const groups = base.parts
    .map((part) => ({ part, links: googleMapsLinks(partPath(base, part), limit) }))
    .filter((group) => group.links.length > 0)
  const multiple = base.parts.length > 1

  return (
    <div className="space-y-4">
      {groups.map(({ part, links }) => (
        <section key={part.vehicle.id}>
          {multiple && (
            <h3 className="text-[15px] font-medium mb-1">{vehicleLabel(part.vehicle)}</h3>
          )}
          {links.length > 1 && (
            <p className="text-[13px] text-subtle mb-1">
              Il giro è lungo: è diviso in {links.length} collegamenti, da aprire nell&apos;ordine.
              Ciascuno riparte da dove finisce il precedente.
            </p>
          )}
          <ul className="space-y-1">
            {links.map((href, index) => (
              <ShareLinkRow
                key={href}
                href={href}
                label={
                  links.length > 1
                    ? `Collegamento ${index + 1} di ${links.length}`
                    : 'Apri il percorso'
                }
              />
            ))}
          </ul>
        </section>
      ))}
      {base.unassignedStops.length > 0 && (
        <p className="text-[13px] text-subtle">
          {base.unassignedStops.length === 1
            ? 'Una tappa senza mezzo non è in nessun collegamento.'
            : `${base.unassignedStops.length} tappe senza mezzo non sono in nessun collegamento.`}
        </p>
      )}
    </div>
  )
}
