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
export function Dialog({ open, onClose, title, description, children, footer, wide }: DialogProps) {
  const lastFocusedOutside = useRef<HTMLElement | null>(null)
  const wasOpen = useRef(open)

  /*
   * Alla chiusura Radix impedisce il ripristino automatico del focus e lo sposta sul proprio
   * `Dialog.Trigger`. Qui un trigger non c'è — la finestra si apre da una prop `open`, non da un
   * elemento — quindi il focus finirebbe sul corpo del documento, e chi naviga da tastiera
   * ripartirebbe dall'inizio della pagina ogni volta che chiude un dialogo.
   *
   * L'elemento a cui tornare si cattura durante il render in cui la finestra si apre: React
   * renderizza il genitore prima di montare i figli, quindi in questo istante il focus è ancora
   * dove l'ha lasciato l'utente. Un effetto non servirebbe, perché gli effetti dei figli girano
   * prima di quelli del genitore e a quel punto Radix ha già spostato il focus dentro. Gli eventi
   * di focus nemmeno: non arrivano quando la finestra del browser non è in primo piano.
   *
   * Scrivere su un riferimento durante il render regge finché questo sottoalbero resta sincrono.
   * Se un domani finisse sotto `Suspense` o dentro una transizione, un render scartato potrebbe
   * comunque aver scritto: in quel caso va rivisto.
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
            // Il ripristino avviene qui e subito, senza rinviarlo ancora: `FocusScope` di Radix
            // rimanda già di un tick la chiamata a questo gestore, e aggiungerne un secondo
            // allargherebbe soltanto la finestra in cui l'elemento può sparire. Succede davvero:
            // creando un viaggio si chiude il dialogo e si cambia pagina nello stesso istante, e
            // un focus rimandato arriverebbe su un nodo ormai staccato — dove non fa nulla, in
            // silenzio.
            event.preventDefault()
            const target = lastFocusedOutside.current
            if (target?.isConnected) target.focus()
          }}
          // Con una descrizione è Radix a collegarla da sé. Senza, va detto esplicitamente che non
          // c'è: la chiave presente e vuota è il modo con cui Radix distingue "nessuna descrizione"
          // da "descrizione non ancora montata", ed è ciò che evita l'avviso a ogni apertura.
          {...(description ? {} : { 'aria-describedby': undefined })}
          className={cn(
            // Su telefono la finestra è la schermata: una scheda centrata con i margini attorno
            // sprecherebbe da entrambi i lati lo spazio che serve al modulo che contiene.
            'fixed z-[1000] inset-0 flex flex-col',
            'bg-surface border-border shadow-[var(--shadow-lg)]',
            'tablet:inset-auto tablet:left-1/2 tablet:top-1/2 tablet:-translate-x-1/2 tablet:-translate-y-1/2',
            'tablet:w-[calc(100vw-3rem)] tablet:max-h-[calc(100dvh-3rem)]',
            'tablet:border tablet:rounded-2xl',
            'data-[state=open]:animate-in',
            wide ? 'tablet:max-w-3xl' : 'tablet:max-w-lg',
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
            <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-border bg-surface-2/50 tablet:rounded-b-2xl shrink-0">
              {footer}
            </div>
          )}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  )
}
