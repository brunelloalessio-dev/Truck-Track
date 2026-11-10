import { Copy } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui'
import { showError } from '@/app/errors'
import { copyText } from '@/lib/copyText'

export interface ShareLinkRowProps {
  label: string
  href: string
}

/**
 * Un collegamento esterno: si apre in un'altra scheda e si può copiare. **Si copia anche**, perché
 * il caso d'uso è mandarlo al telefono dell'autista, non seguirlo da questo schermo.
 */
export function ShareLinkRow({ label, href }: ShareLinkRowProps) {
  return (
    <li className="flex items-center gap-2">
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
    </li>
  )
}
