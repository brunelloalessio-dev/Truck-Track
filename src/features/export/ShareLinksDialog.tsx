import { useState } from 'react'
import { Dialog, Switch } from '@/components/ui'
import type { ExportBase } from '@/services/export/buildExportInput'
import { GoogleMapsLists } from './GoogleMapsLists'
import { WazeList } from './WazeList'

export type ShareKind = 'googleMaps' | 'waze'

export interface ShareLinksDialogProps {
  open: boolean
  onClose: () => void
  kind: ShareKind
  base: ExportBase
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
