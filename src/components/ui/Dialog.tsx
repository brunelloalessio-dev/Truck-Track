import { useRef, type ReactNode } from 'react'
import * as RadixDialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from './Button'

export interface DialogProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}

/**
 * Finestra modale costruita su Radix.
 *
 * La firma è rimasta quella di prima, ma il comportamento no. Radix porta le cose che una modale
 * scritta a mano quasi sempre non ha: il focus resta intrappolato dentro la finestra invece di
 * proseguire sugli elementi della pagina sotto, alla chiusura torna sull'elemento che l'aveva
 * aperta invece di finire sul corpo del documento, e lo sfondo viene reso inerte. Il titolo e la
 * descrizione sono collegati da soli, quindi chi usa un lettore di schermo sente *quale* finestra
 * si è aperta, non solo che se n'è aperta una.
 *
 * Escape e il blocco dello scorrimento erano gestiti a mano qui dentro: ora li gestisce Radix, e
 * tenerli entrambi significherebbe applicarli due volte.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  wide,
}: DialogProps) {
  const lastFocusedOutside = useRef<HTMLElement | null>(null)
  const wasOpen = useRef(open)

  /*
   * Alla chiusura Radix impedisce il ripristino automatico del focus e lo sposta sul proprio
   * `Dialog.Trigger`. Qui un trigger non c'è — la finestra si apre da una prop `open`, non da un
   * elemento — quindi il focus finirebbe sul corpo del documento, e chi naviga da tastiera
   * ripartirebbe dall'inizio della pagina ogni volta che chiude un dialogo.
   *
   * L'elemento a cui tornare si cattura qui, durante il render in cui la finestra si apre: React
   * renderizza il genitore prima di montare i figli, quindi in questo istante il focus è ancora
   * dove l'ha lasciato l'utente. Non si usano gli eventi di focus perché non arrivano quando la
   * finestra del browser non è in primo piano.
   */
  if (open && !wasOpen.current) {
    lastFocusedOutside.current = document.activeElement as HTMLElement | null
  }
  wasOpen.current = open

  return (
    <RadixDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-[3px]" />

        <RadixDialog.Content
          onCloseAutoFocus={(event) => {
            // Il ripristino va rimandato: Radix smonta il proprio strato subito dopo questo
            // gestore, e un focus dato prima verrebbe perso nello smontaggio. Il rinvio passa da
            // `setTimeout` e non da `requestAnimationFrame`, che non viene eseguito quando la
            // scheda è considerata nascosta — vedi D10 e D13 in 00-decisioni-tecniche.md.
            event.preventDefault()
            const target = lastFocusedOutside.current
            setTimeout(() => target?.focus(), 0)
          }}
          // Con una descrizione è Radix a collegarla da sé. Senza, va detto esplicitamente che non
          // c'è: la chiave presente e vuota è il modo con cui Radix distingue "nessuna descrizione"
          // da "descrizione non ancora montata", ed è ciò che evita l'avviso a ogni apertura.
          {...(description ? {} : { 'aria-describedby': undefined })}
          className={cn(
            'fixed z-[1000] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
            'w-[calc(100vw-2rem)] sm:w-[calc(100vw-3rem)] flex flex-col',
            'max-h-[calc(100dvh-3rem)]',
            'bg-surface border border-border rounded-2xl shadow-[var(--shadow-lg)]',
            'data-[state=open]:animate-in',
            wide ? 'max-w-3xl' : 'max-w-lg',
          )}
        >
          <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3 border-b border-border shrink-0">
            <div>
              <RadixDialog.Title className="text-[17px] font-semibold tracking-tight">
                {title}
              </RadixDialog.Title>
              {description && (
                <RadixDialog.Description className="text-[15px] text-muted mt-0.5">
                  {description}
                </RadixDialog.Description>
              )}
            </div>
            <RadixDialog.Close asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Chiudi">
                <X size={16} />
              </Button>
            </RadixDialog.Close>
          </div>

          {/* Il corpo scorre da solo: la finestra non esce mai dallo schermo. */}
          <div className="px-5 py-4 overflow-y-auto flex-1 min-h-0">{children}</div>

          {footer && (
            <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-border bg-surface-2/50 rounded-b-2xl shrink-0">
              {footer}
            </div>
          )}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  )
}
