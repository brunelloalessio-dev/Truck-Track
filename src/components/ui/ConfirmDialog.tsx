import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { cn } from '@/lib/cn'
import { Button } from './Button'
import type { ConfirmOptions } from './confirmContext'

export interface ConfirmDialogProps {
  open: boolean
  options: ConfirmOptions
  onResolve: (confirmed: boolean) => void
}

/**
 * Finestra di conferma su Radix AlertDialog.
 *
 * Non è un `Dialog` con due pulsanti: un avviso ha ruoli propri, non si chiude cliccando fuori né
 * per distrazione, e il focus parte dall'annullamento invece che dall'azione — perché la cosa più
 * probabile che si vuole fare, quando compare, è non procedere.
 */
export function ConfirmDialog({ open, options, onResolve }: ConfirmDialogProps) {
  const { title, description, confirmLabel = 'Conferma', cancelLabel = 'Annulla', tone } = options

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onResolve(false)
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-[1100] bg-black/60 backdrop-blur-[3px]" />
        <AlertDialog.Content
          className={cn(
            'fixed z-[1100] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
            'w-[calc(100vw-2rem)] max-w-md flex flex-col',
            // Una conferma resta una scheda anche su telefono: è corta, e occupare la schermata
            // intera per due righe farebbe sembrare irreversibile anche un annullamento. La
            // descrizione però può essere lunga — l'elenco di ciò che verrà cancellato — e allora
            // è il corpo a scorrere, invece della finestra a uscire dallo schermo.
            'max-h-[calc(100dvh-2rem)]',
            'bg-surface border border-border rounded-2xl shadow-[var(--shadow-lg)]',
            'data-[state=open]:animate-in',
          )}
        >
          <div className="px-5 pt-5 pb-4 overflow-y-auto min-h-0">
            <AlertDialog.Title className="text-[17px] font-semibold tracking-tight">
              {title}
            </AlertDialog.Title>
            {description && (
              <AlertDialog.Description className="text-[15px] text-muted mt-2 whitespace-pre-line">
                {description}
              </AlertDialog.Description>
            )}
          </div>

          <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-border bg-surface-2/50 rounded-b-2xl shrink-0">
            <AlertDialog.Cancel asChild>
              <Button onClick={() => onResolve(false)}>{cancelLabel}</Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button
                variant={tone === 'danger' ? 'danger' : 'primary'}
                onClick={() => onResolve(true)}
              >
                {confirmLabel}
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
