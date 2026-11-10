import { useState } from 'react'
import { Copy, QrCode as QrIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui'
import { showError } from '@/app/errors'
import { copyText } from '@/lib/copyText'
import { qrDrawing, type QrDrawing } from '@/services/export/qr'
import { QrCode } from './QrCode'

export interface ShareLinkRowProps {
  label: string
  href: string
}

/**
 * Un collegamento esterno: si apre in un'altra scheda, si può copiare e si può **inquadrare**. Si
 * copia e si inquadra, perché il caso d'uso è mandarlo al telefono dell'autista, non seguirlo da
 * questo schermo. Il QR si apre a richiesta: con un collegamento Waze per tappa, uno per riga
 * riempirebbe la finestra.
 */
export function ShareLinkRow({ label, href }: ShareLinkRowProps) {
  const [drawing, setDrawing] = useState<QrDrawing | null>(null)

  function toggleQr() {
    if (drawing !== null) {
      setDrawing(null)
      return
    }
    try {
      setDrawing(qrDrawing(href))
    } catch (error) {
      showError(error)
    }
  }

  return (
    <li className="space-y-2">
      <div className="flex items-center gap-2">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="min-w-0 flex-1 inline-flex items-center min-h-6 touch:min-h-11 text-[15px] text-primary hover:underline truncate"
        >
          {label}
        </a>
        <Button
          size="icon-sm"
          aria-label={`Mostra il codice QR: ${label}`}
          aria-pressed={drawing !== null}
          title="Mostra il codice QR da inquadrare"
          className={drawing !== null ? 'bg-surface-2' : undefined}
          onClick={toggleQr}
        >
          <QrIcon size={15} />
        </Button>
        <Button
          size="icon-sm"
          aria-label={`Copia il collegamento: ${label}`}
          title="Copia il collegamento"
          onClick={() =>
            void copyText(href)
              .then(() => toast.success('Collegamento copiato.'))
              .catch((error: unknown) => showError(error))
          }
        >
          <Copy size={15} />
        </Button>
      </div>
      {drawing !== null && (
        <figure className="flex flex-col items-start gap-1">
          <QrCode drawing={drawing} label={label} />
          <figcaption className="text-[13px] text-subtle">{label}</figcaption>
        </figure>
      )}
    </li>
  )
}
