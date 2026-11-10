import { useState } from 'react'
import { Dialog, Switch } from '@/components/ui'
import {
  GOOGLE_MAPS_WAYPOINT_LIMITS,
  googleMapsLinks,
  partPath,
  wazeLink,
} from '@/services/export/shareLinks'
import { vehicleLabel } from '@/services/export/stopLabels'
import type { ExportBase } from '@/services/export/buildExportInput'
import { ShareLinkRow } from './ShareLinkRow'

export type ShareKind = 'googleMaps' | 'waze'

export interface ShareLinksDialogProps {
  open: boolean
  onClose: () => void
  kind: ShareKind
  base: ExportBase
}

function GoogleMapsLists({ base, desktop }: { base: ExportBase; desktop: boolean }) {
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

function WazeList({ base }: { base: ExportBase }) {
  const stops = [...base.parts.flatMap((part) => part.stops), ...base.unassignedStops]
  return (
    <ul className="space-y-1">
      {stops.map((stop, index) => (
        <ShareLinkRow key={stop.id} href={wazeLink(stop)} label={`${index + 1}. ${stop.label}`} />
      ))}
    </ul>
  )
}

/**
 * I collegamenti di condivisione come **elenco**: Google Maps può darne più d'uno per giro, e Waze
 * ne dà uno per tappa. Aprirli da soli sarebbe una finestra bloccata dal browser; un elenco si
 * segue o si copia.
 */
export function ShareLinksDialog({ open, onClose, kind, base }: ShareLinksDialogProps) {
  const [desktop, setDesktop] = useState(false)
  const isMaps = kind === 'googleMaps'

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isMaps ? 'Collegamenti Google Maps' : 'Collegamenti Waze'}
      description={
        isMaps
          ? 'Le tappe sono passate come coordinate, nell’ordine del giro.'
          : 'Waze naviga verso una tappa alla volta: scegli quella da raggiungere.'
      }
    >
      <div className="space-y-4">
        {isMaps && (
          <Switch
            checked={desktop}
            onChange={setDesktop}
            label="Da computer (fino a 9 tappe per collegamento invece di 3)"
          />
        )}
        {open &&
          (isMaps ? <GoogleMapsLists base={base} desktop={desktop} /> : <WazeList base={base} />)}
      </div>
    </Dialog>
  )
}
